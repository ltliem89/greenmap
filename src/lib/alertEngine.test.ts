import test from 'node:test';
import assert from 'node:assert/strict';
import { AlertEngine, ALERT_BANNER, ALERT_CONFIG, shouldUpdateCurrentFix } from './alertEngine';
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
  accuracyM = 5,
  source: PositionSample['source'] = 'simulation'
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
    source,
  };
}

/** Drive an engine to a confirmed WARN at 1800 m; returns the last timestamp. */
function confirmWarn(engine: AlertEngine, t0: number): number {
  engine.processSample(sampleAtEdgeDist(2400, 0, 10, t0), OPT_IN_BOTH, t0);
  engine.processSample(sampleAtEdgeDist(2350, 0, 10, t0 + 5000), OPT_IN_BOTH, t0 + 5000);
  engine.processSample(sampleAtEdgeDist(2300, 0, 10, t0 + 10000), OPT_IN_BOTH, t0 + 10000);
  const r = engine.processSample(sampleAtEdgeDist(1800, 0, 10, t0 + 30000), OPT_IN_BOTH, t0 + 30000);
  assert.equal(r.level, 'WARN');
  return t0 + 30000;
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

  // Enter DANGER_STOP cleanly on real GPS (watchdog applies to GPS only)
  const danger = engine.processSample(sampleAtEdgeDist(300, 0, 0, t, 5, 'gps'), OPT_IN_BOTH, t);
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

test('Stationary outside the entry band is not pinned by hysteresis (WARN 2.1 km → CAUTION → MONITOR)', () => {
  const engine = new AlertEngine([ZONE]);
  let t = confirmWarn(engine, 10_000_000);

  // Stop at 2100 m (outside WARN entry 2000 m, inside exit buffer 2200 m).
  // Previously exitReady stayed false forever and WARN never cleared.
  t += 30000;
  assert.equal(engine.processSample(sampleAtEdgeDist(2100, null, 0, t), OPT_IN_BOTH, t).level, 'WARN');
  t += 5000;
  assert.equal(engine.processSample(sampleAtEdgeDist(2100, null, 0, t), OPT_IN_BOTH, t).level, 'WARN');
  t += 5000;
  assert.equal(engine.processSample(sampleAtEdgeDist(2100, null, 0, t), OPT_IN_BOTH, t).level, 'CAUTION_CLOSE');
  // Still stationary outside 2 km: CAUTION also clears, single-stepped.
  t += 5000;
  assert.equal(engine.processSample(sampleAtEdgeDist(2100, null, 0, t), OPT_IN_BOTH, t).level, 'CAUTION_CLOSE');
  t += 5000;
  assert.equal(engine.processSample(sampleAtEdgeDist(2100, null, 0, t), OPT_IN_BOTH, t).level, 'CAUTION_CLOSE');
  t += 5000;
  assert.equal(engine.processSample(sampleAtEdgeDist(2100, null, 0, t), OPT_IN_BOTH, t).level, 'MONITOR');
});

test('Stationary in danger buffer steps down to STRONG; stationary at 1100 m steps STRONG → WARN', () => {
  const danger = new AlertEngine([ZONE]);
  let t = 11_000_000;
  assert.equal(danger.processSample(sampleAtEdgeDist(420, 0, 10, t), OPT_IN_BOTH, t).level, 'DANGER_STOP');
  // Stand still at 600 m (outside danger entry <500 m, inside exit 650 m)
  t += 10000;
  assert.equal(danger.processSample(sampleAtEdgeDist(600, null, 0, t), OPT_IN_BOTH, t).level, 'DANGER_STOP');
  t += 5000;
  assert.equal(danger.processSample(sampleAtEdgeDist(600, null, 0, t), OPT_IN_BOTH, t).level, 'DANGER_STOP');
  t += 5000;
  assert.equal(danger.processSample(sampleAtEdgeDist(600, null, 0, t), OPT_IN_BOTH, t).level, 'STRONG');
  // 600 m is inside the STRONG entry band, so STRONG holds while stationary there.
  t += 5000;
  assert.equal(danger.processSample(sampleAtEdgeDist(600, null, 0, t), OPT_IN_BOTH, t).level, 'STRONG');

  const strong = new AlertEngine([ZONE]);
  let ts = confirmWarn(strong, 12_000_000);
  ts += 30000;
  strong.processSample(sampleAtEdgeDist(1400, 0, 10, ts), OPT_IN_BOTH, ts);
  ts += 15000;
  strong.processSample(sampleAtEdgeDist(1150, 0, 10, ts), OPT_IN_BOTH, ts);
  ts += 15000;
  assert.equal(strong.processSample(sampleAtEdgeDist(900, 0, 10, ts), OPT_IN_BOTH, ts).level, 'STRONG');
  // Stand still at 1100 m (outside STRONG entry 1000 m, inside exit 1150 m)
  ts += 10000;
  assert.equal(strong.processSample(sampleAtEdgeDist(1100, null, 0, ts), OPT_IN_BOTH, ts).level, 'STRONG');
  ts += 5000;
  assert.equal(strong.processSample(sampleAtEdgeDist(1100, null, 0, ts), OPT_IN_BOTH, ts).level, 'STRONG');
  ts += 5000;
  assert.equal(strong.processSample(sampleAtEdgeDist(1100, null, 0, ts), OPT_IN_BOTH, ts).level, 'WARN');
});

test('Streak/vClose reset across gray and across a >60 s gap; burst samples do not advance streak', () => {
  // Gray interval
  const gray = new AlertEngine([ZONE]);
  let t = 13_000_000;
  gray.processSample(sampleAtEdgeDist(2400, 0, 10, t), OPT_IN_BOTH, t);
  t += 5000;
  assert.equal(gray.processSample(sampleAtEdgeDist(2350, 0, 10, t), OPT_IN_BOTH, t).towardStreak, 1);
  t += 5000;
  assert.equal(gray.processSample(sampleAtEdgeDist(2300, 0, 10, t), OPT_IN_BOTH, t).towardStreak, 2);
  t += 5000;
  const grayR = gray.processSample(sampleAtEdgeDist(2250, 0, 10, t, 250), OPT_IN_BOTH, t);
  assert.equal(grayR.level, 'UNKNOWN_GRAY');
  t += 5000;
  const afterGray = gray.processSample(sampleAtEdgeDist(2200, 0, 10, t), OPT_IN_BOTH, t);
  assert.equal(afterGray.vCloseMps, null);
  assert.equal(afterGray.towardStreak, 0);
  t += 5000;
  assert.equal(gray.processSample(sampleAtEdgeDist(2150, 0, 10, t), OPT_IN_BOTH, t).towardStreak, 1);

  // Long gap
  const gap = new AlertEngine([ZONE]);
  t = 14_000_000;
  gap.processSample(sampleAtEdgeDist(2400, 0, 10, t), OPT_IN_BOTH, t);
  t += 5000;
  gap.processSample(sampleAtEdgeDist(2350, 0, 10, t), OPT_IN_BOTH, t);
  t += 5000;
  assert.equal(gap.processSample(sampleAtEdgeDist(2300, 0, 10, t), OPT_IN_BOTH, t).towardStreak, 2);
  t += 61000;
  const afterGap = gap.processSample(sampleAtEdgeDist(2250, 0, 10, t), OPT_IN_BOTH, t);
  assert.ok(afterGap.reasonCodes.includes('SAMPLE_GAP_RESET'));
  assert.equal(afterGap.vCloseMps, null);
  assert.equal(afterGap.towardStreak, 0);
  t += 5000;
  assert.equal(gap.processSample(sampleAtEdgeDist(2200, 0, 10, t), OPT_IN_BOTH, t).towardStreak, 1);

  // Burst (<0.5 s apart) samples must not inflate the streak
  const burst = new AlertEngine([ZONE]);
  t = 15_000_000;
  burst.processSample(sampleAtEdgeDist(2400, 0, 10, t), OPT_IN_BOTH, t);
  t += 5000;
  assert.equal(burst.processSample(sampleAtEdgeDist(2350, 0, 10, t), OPT_IN_BOTH, t).towardStreak, 1);
  for (const d of [2349, 2348, 2347]) {
    t += 100;
    assert.equal(burst.processSample(sampleAtEdgeDist(d, 0, 10, t), OPT_IN_BOTH, t).towardStreak, 1);
  }
  t += 700;
  assert.equal(burst.processSample(sampleAtEdgeDist(2300, 0, 10, t), OPT_IN_BOTH, t).towardStreak, 2);
});

test('Out-of-order timestamp sample is discarded: level, streak and marker unchanged', () => {
  const engine = new AlertEngine([ZONE]);
  const t = 16_000_000;
  engine.processSample(sampleAtEdgeDist(2400, 0, 10, t), OPT_IN_BOTH, t);
  engine.processSample(sampleAtEdgeDist(2350, 0, 10, t + 5000), OPT_IN_BOTH, t + 5000);
  const before = engine.processSample(sampleAtEdgeDist(2300, 0, 10, t + 10000), OPT_IN_BOTH, t + 10000);
  assert.equal(before.towardStreak, 2);

  // A backwards-timestamped sample inside the zone must not escalate anything.
  const backwards = sampleAtEdgeDist(300, 0, 10, t + 9000);
  const r = engine.processSample(backwards, OPT_IN_BOTH, t + 10000);
  assert.equal(r.level, before.level);
  assert.equal(r.towardStreak, 2);
  assert.equal(r.familyEvent, null);
  assert.ok(r.reasonCodes.includes('OUT_OF_ORDER_SAMPLE_DISCARDED'));
  assert.equal(shouldUpdateCurrentFix(backwards, r), false);

  const next = engine.processSample(sampleAtEdgeDist(2250, 0, 10, t + 15000), OPT_IN_BOTH, t + 15000);
  assert.equal(next.towardStreak, 3);
});

test('Anchor follows device heading: heading-less fix derives current course, not long-path course', () => {
  const engine = new AlertEngine([ZONE]);
  const t = 17_000_000;
  engine.processSample(sampleAtEdgeDist(2400, 0, 10, t), OPT_IN_BOTH, t);
  engine.processSample(sampleAtEdgeDist(2300, 0, 10, t + 10000), OPT_IN_BOTH, t + 10000);
  const last = sampleAtEdgeDist(2200, 0, 10, t + 20000);
  engine.processSample(last, OPT_IN_BOTH, t + 20000);

  // Turn east 40 m with no device heading: derived course must be ~90° (east).
  // With a stale anchor at the start point it would read ~11° (mostly north).
  const eastPt = destinationPoint({ lat: last.lat, lng: last.lng }, 90, 40);
  const r = engine.processSample(
    { lat: eastPt.lat, lng: eastPt.lng, accuracyM: 5, speedMps: 5, headingDeg: null, timestampMs: t + 30000, source: 'gps' },
    OPT_IN_BOTH,
    t + 30000
  );
  assert.ok(r.headingDeg !== null && Math.abs(r.headingDeg - 90) < 2, `headingDeg=${r.headingDeg}`);
});

test('accuracyM <= 0 / NaN is gray and never moves the marker; teleport suspect neither', () => {
  const engine = new AlertEngine([ZONE]);
  const t = 18_000_000;
  const good = sampleAtEdgeDist(2400, 0, 10, t);
  const goodR = engine.processSample(good, OPT_IN_BOTH, t);
  assert.equal(shouldUpdateCurrentFix(good, goodR), true);

  for (const acc of [0, -3, Number.NaN]) {
    const s = sampleAtEdgeDist(2300, 0, 10, t + 5000, acc);
    const r = engine.processSample(s, OPT_IN_BOTH, t + 5000);
    assert.equal(r.level, 'UNKNOWN_GRAY', `accuracyM=${acc}`);
    assert.equal(shouldUpdateCurrentFix(s, r), false);
  }

  const nanSample: PositionSample = {
    lat: Number.NaN, lng: Number.NaN, accuracyM: 5, speedMps: null,
    headingDeg: null, timestampMs: t + 10000, source: 'gps',
  };
  const nanR = engine.processSample(nanSample, OPT_IN_BOTH, t + 10000);
  assert.equal(nanR.level, 'UNKNOWN_GRAY');
  assert.equal(shouldUpdateCurrentFix(nanSample, nanR), false);

  // Unconfirmed teleport: gray, marker stays; confirmed jump: marker moves.
  const jumpEngine = new AlertEngine([ZONE]);
  jumpEngine.processSample(sampleAtEdgeDist(2400, 0, 10, t), OPT_IN_BOTH, t);
  const jump: PositionSample = {
    lat: ZONE_CENTER.lat, lng: ZONE_CENTER.lng, accuracyM: 5, speedMps: 0,
    headingDeg: null, timestampMs: t + 1000, source: 'gps',
  };
  const jumpR = jumpEngine.processSample(jump, OPT_IN_BOTH, t + 1000);
  assert.equal(jumpR.level, 'UNKNOWN_GRAY');
  assert.ok(jumpR.reasonCodes.includes('GPS_JUMP_SUSPECT'));
  assert.equal(shouldUpdateCurrentFix(jump, jumpR), false);

  const confirm: PositionSample = { ...jump, timestampMs: t + 2000 };
  const confirmR = jumpEngine.processSample(confirm, OPT_IN_BOTH, t + 2000);
  assert.equal(confirmR.level, 'DANGER_STOP');
  assert.equal(shouldUpdateCurrentFix(confirm, confirmR), true);
});

test('Lateral movement within 2 km keeps CAUTION_CLOSE, never drops to MONITOR', () => {
  const engine = new AlertEngine([ZONE]);
  let t = 19_000_000;
  // Heading east (90°) while the edge distance grows: vClose < 0 used to
  // classify this as "away" → MONITOR despite being 1.5 km from the edge.
  for (const d of [1500, 1520, 1540, 1560]) {
    const r = engine.processSample(sampleAtEdgeDist(d, 90, 4, t), OPT_IN_BOTH, t);
    assert.equal(r.level, 'CAUTION_CLOSE', `d=${d}`);
    assert.equal(r.familyEvent, null);
    t += 5000;
  }
  const lateralR = engine.processSample(sampleAtEdgeDist(1580, 90, 4, t), OPT_IN_BOTH, t);
  assert.equal(lateralR.directionStatus, 'lateral');
  assert.equal(lateralR.level, 'CAUTION_CLOSE');

  // From WARN, turning lateral inside 2 km steps down to CAUTION_CLOSE and floors there.
  const warnEngine = new AlertEngine([ZONE]);
  let tw = confirmWarn(warnEngine, 20_000_000);
  const levels: string[] = [];
  for (const d of [1820, 1840, 1860, 1880, 1900]) {
    tw += 5000;
    levels.push(warnEngine.processSample(sampleAtEdgeDist(d, 90, 4, tw), OPT_IN_BOTH, tw).level);
  }
  assert.deepEqual(levels, ['WARN', 'WARN', 'CAUTION_CLOSE', 'CAUTION_CLOSE', 'CAUTION_CLOSE']);
});

test('Stale watchdog applies to real GPS only, never to a paused simulation', () => {
  const sim = new AlertEngine([ZONE]);
  const t = 21_000_000;
  const simDanger = sim.processSample(sampleAtEdgeDist(300, 0, 0, t, 5, 'simulation'), OPT_IN_BOTH, t);
  assert.equal(simDanger.level, 'DANGER_STOP');
  // Paused simulation emits nothing: even minutes later, no gray decay.
  assert.equal(sim.checkStale(t + 300_000, OPT_IN_BOTH), null);

  const gps = new AlertEngine([ZONE]);
  const gpsDanger = gps.processSample(sampleAtEdgeDist(300, 0, 0, t, 5, 'gps'), OPT_IN_BOTH, t);
  assert.equal(gpsDanger.level, 'DANGER_STOP');
  const stale = gps.checkStale(t + ALERT_CONFIG.gpsStaleMs + 1000, OPT_IN_BOTH);
  assert.ok(stale);
  assert.equal(stale?.level, 'UNKNOWN_GRAY');
  assert.equal(stale?.retainedLevel, 'DANGER_STOP');
});
