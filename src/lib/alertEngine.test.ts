import test from 'node:test';
import assert from 'node:assert/strict';
import { AlertEngine, ALERT_BANNER, ALERT_CONFIG } from './alertEngine';
import { destinationPoint } from './geo';
import type { FamilyOptIn, HazardZone, PositionSample } from '../types';

const ZONE_CENTER = { lat: 21.95, lng: 106.62 };
const ZONE: Extract<HazardZone, { kind: 'circle' }> = {
  id: 'SIM-LS-01',
  name: 'Vùng sườn dốc nhạy cảm A (MÔ PHỎNG)',
  kind: 'circle',
  center: ZONE_CENTER,
  radiusM: 1200,
  uncertaintyM: 800,
  isSimulation: true,
};

const OPT_IN_BOTH: FamilyOptIn = { familyOptInStudent: true, familyOptInFamily: true, familyAcknowledged: false };
const OPT_IN_NO_FAMILY: FamilyOptIn = { familyOptInStudent: true, familyOptInFamily: false };

function sampleAtEdgeDist(
  edgeDistM: number,
  headingDeg: number | null,
  speedMps: number | null,
  tMs: number,
  accuracyM = 5
): PositionSample {
  // Position due south of zone center → bearing to edge is 0° (North)
  const pt = destinationPoint(ZONE_CENTER, 180, ZONE.radiusM + edgeDistM);
  return {
    lat: pt.lat,
    lng: pt.lng,
    accuracyM,
    speedMps,
    headingDeg,
    timestampMs: tMs,
    source: 'simulation',
  };
}

test('Monitor → WARN (after 3 toward samples) → STRONG → DANGER_STOP + no family repeat + away hysteresis', () => {
  const engine = new AlertEngine([ZONE]);
  let t = 1_000_000;

  // Outside 2 km approaching north
  const r0 = engine.processSample(sampleAtEdgeDist(2400, 0, 10, t), OPT_IN_BOTH, t);
  assert.equal(r0.level, 'MONITOR');
  assert.equal(r0.banner, ALERT_BANNER);
  assert.equal(r0.familyEvent, null);

  t += 5000;
  const r1 = engine.processSample(sampleAtEdgeDist(2350, 0, 10, t), OPT_IN_BOTH, t);
  assert.equal(r1.level, 'MONITOR');
  assert.equal(r1.towardStreak, 1);

  t += 5000;
  const r2 = engine.processSample(sampleAtEdgeDist(2300, 0, 10, t), OPT_IN_BOTH, t);
  assert.equal(r2.level, 'MONITOR');
  assert.equal(r2.towardStreak, 2);

  // Cross into 1-2 km with 3rd consecutive toward sample → WARN + 1 family event (500m / 20s = 25 m/s)
  t += 20000;
  const r3 = engine.processSample(sampleAtEdgeDist(1800, 0, 10, t), OPT_IN_BOTH, t);
  assert.equal(r3.level, 'WARN');
  assert.equal(r3.towardConfirmed, true);
  assert.ok(r3.familyEvent);
  assert.equal(r3.familyEvent?.eventKind, 'ENTER_WARN');
  assert.equal(r3.familyEvent?.distanceBand, '1–2 km');
  assert.equal(r3.familyEvent?.containsLiveLocation, false);
  assert.equal('lat' in (r3.familyEvent as unknown as Record<string, unknown>), false);

  // Staying in WARN → no duplicate card
  t += 5000;
  const r4 = engine.processSample(sampleAtEdgeDist(1750, 0, 10, t), OPT_IN_BOTH, t);
  assert.equal(r4.level, 'WARN');
  assert.equal(r4.familyEvent, null);

  // Oscillating gently around 2 km boundary (1990 ↔ 2010) stays WARN without flapping or repeat card
  t += 15000;
  const rOsc1 = engine.processSample(sampleAtEdgeDist(2010, 0, 2, t), OPT_IN_BOTH, t);
  assert.equal(rOsc1.level, 'WARN');
  assert.equal(rOsc1.familyEvent, null);

  t += 10000;
  const rOsc2 = engine.processSample(sampleAtEdgeDist(1990, 0, 2, t), OPT_IN_BOTH, t);
  assert.equal(rOsc2.level, 'WARN');
  assert.equal(rOsc2.familyEvent, null);

  // Sustained inward toward samples into STRONG (<= 1000 m) → bypasses WARN cooldown
  t += 30000;
  engine.processSample(sampleAtEdgeDist(1400, 0, 10, t), OPT_IN_BOTH, t);
  t += 15000;
  engine.processSample(sampleAtEdgeDist(1150, 0, 10, t), OPT_IN_BOTH, t);
  t += 15000;
  const rStrong = engine.processSample(sampleAtEdgeDist(900, 0, 10, t), OPT_IN_BOTH, t);
  assert.equal(rStrong.level, 'STRONG');
  assert.equal(rStrong.familyEvent?.eventKind, 'ESCALATE_STRONG');
  assert.equal(rStrong.familyEvent?.distanceBand, '500 m–1 km');

  // Escalate to DANGER_STOP (<500 m) immediately (480m / 20s = 24 m/s)
  t += 20000;
  const rDanger = engine.processSample(sampleAtEdgeDist(420, 0, 10, t), OPT_IN_BOTH, t);
  assert.equal(rDanger.level, 'DANGER_STOP');
  assert.equal(rDanger.familyEvent?.eventKind, 'ENTER_DANGER');
  assert.equal(rDanger.familyEvent?.distanceBand, 'dưới 500 m');

  // Turn away inside danger hysteresis buffer (500 m) → holds DANGER_STOP and updates action text
  t += 10000;
  const rAway1 = engine.processSample(sampleAtEdgeDist(500, 180, 10, t), OPT_IN_BOTH, t);
  assert.equal(rAway1.level, 'DANGER_STOP');
  assert.ok(rAway1.nextAction.includes('Tiếp tục đi ra xa'));
  assert.equal(rAway1.familyEvent, null);

  // Move beyond 650 m away for 3 samples → steps down 1 rank (DANGER_STOP → STRONG)
  t += 15000;
  assert.equal(engine.processSample(sampleAtEdgeDist(700, 180, 10, t), OPT_IN_BOTH, t).level, 'DANGER_STOP');
  t += 5000;
  assert.equal(engine.processSample(sampleAtEdgeDist(750, 180, 10, t), OPT_IN_BOTH, t).level, 'DANGER_STOP');
  t += 5000;
  const rStep = engine.processSample(sampleAtEdgeDist(800, 180, 10, t), OPT_IN_BOTH, t);
  assert.equal(rStep.level, 'STRONG');
  assert.equal(rStep.familyEvent, null);
});

test('Lateral and stationary near zone yield CAUTION_CLOSE with no family card', () => {
  const engine = new AlertEngine([ZONE]);
  let t = 2_000_000;
  for (let i = 0; i < 4; i++) {
    const r = engine.processSample(sampleAtEdgeDist(1500, 90, 4, t), OPT_IN_BOTH, t);
    assert.equal(r.level, 'CAUTION_CLOSE');
    assert.equal(r.familyEvent, null);
    t += 5000;
  }

  // Stationary with random heading ignored
  const stat = engine.processSample(sampleAtEdgeDist(1490, 0, 0.2, t), OPT_IN_BOTH, t);
  assert.equal(stat.level, 'CAUTION_CLOSE');
  assert.equal(stat.directionStatus, 'stationary');
  assert.equal(stat.familyEvent, null);
});

test('Opt-in missing blocks family event then sends delayed once enabled', () => {
  const engine = new AlertEngine([ZONE]);
  let t = 3_000_000;
  engine.processSample(sampleAtEdgeDist(1900, 0, 5, t), OPT_IN_NO_FAMILY, t);
  t += 5000;
  engine.processSample(sampleAtEdgeDist(1850, 0, 5, t), OPT_IN_NO_FAMILY, t);
  t += 5000;
  engine.processSample(sampleAtEdgeDist(1800, 0, 5, t), OPT_IN_NO_FAMILY, t);
  t += 5000;
  const blocked = engine.processSample(sampleAtEdgeDist(1750, 0, 5, t), OPT_IN_NO_FAMILY, t);
  assert.equal(blocked.level, 'WARN');
  assert.equal(blocked.familyEvent, null);
  assert.equal(blocked.pendingFamilyBlockedReason, 'OPT_IN');

  // Enable family opt-in while still WARN → pending card fires with delayed: true
  t += 5000;
  const delayed = engine.processSample(sampleAtEdgeDist(1700, 0, 5, t), OPT_IN_BOTH, t);
  assert.equal(delayed.level, 'WARN');
  assert.ok(delayed.familyEvent);
  assert.equal(delayed.familyEvent?.delayed, true);
});

test('Fail-closed gray on poor accuracy, stale fix, and single GPS_LOST_AFTER_DANGER event', () => {
  const engine = new AlertEngine([ZONE]);
  let t = 4_000_000;

  // High accuracy error (>200 m) at 3 km → UNKNOWN_GRAY (never MONITOR/safe)
  const badAcc = engine.processSample(sampleAtEdgeDist(3000, 0, 5, t, 250), OPT_IN_BOTH, t);
  assert.equal(badAcc.level, 'UNKNOWN_GRAY');
  assert.equal(badAcc.familyEvent, null);

  // Enter DANGER_STOP cleanly
  const danger = engine.processSample(sampleAtEdgeDist(300, 0, 0, t, 5), OPT_IN_BOTH, t);
  assert.equal(danger.level, 'DANGER_STOP');

  // Stale fix > 60 s retains DANGER_STOP and after 60 s gray fires exactly 1 GPS_LOST_AFTER_DANGER card
  const stale1 = engine.checkStale(t + ALERT_CONFIG.gpsStaleMs + 1000, OPT_IN_BOTH);
  assert.ok(stale1);
  assert.equal(stale1?.level, 'UNKNOWN_GRAY');
  assert.equal(stale1?.retainedLevel, 'DANGER_STOP');
  assert.equal(stale1?.familyEvent, null);

  const stale2 = engine.checkStale(t + ALERT_CONFIG.gpsStaleMs + ALERT_CONFIG.gpsLostAfterDangerMs + 2000, OPT_IN_BOTH);
  assert.equal(stale2?.familyEvent?.eventKind, 'GPS_LOST_AFTER_DANGER');

  const stale3 = engine.checkStale(t + ALERT_CONFIG.gpsStaleMs + ALERT_CONFIG.gpsLostAfterDangerMs + 10000, OPT_IN_BOTH);
  assert.equal(stale3?.familyEvent, null);
});

test('Inside zone triggers DANGER_STOP immediately even at speed 0', () => {
  const engine = new AlertEngine([ZONE]);
  const t = 5_000_000;
  const r = engine.processSample(
    { lat: ZONE_CENTER.lat, lng: ZONE_CENTER.lng, accuracyM: 10, speedMps: 0, headingDeg: null, timestampMs: t, source: 'simulation' },
    OPT_IN_BOTH,
    t
  );
  assert.equal(r.level, 'DANGER_STOP');
  assert.equal(r.inside, true);
  assert.equal(r.distanceM, 0);
  assert.equal(r.familyEvent?.eventKind, 'ENTER_DANGER');
});
