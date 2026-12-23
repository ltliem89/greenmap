import type {
  AlertLevel,
  AlertResult,
  DirectionStatus,
  FamilyEvent,
  FamilyOptIn,
  HazardZone,
  LatLng,
  PositionSample,
} from '../types';
import {
  angleDiffDeg,
  bearingDeg,
  destinationPoint,
  distanceToZoneEdge,
  haversineM,
  isFiniteNum,
  isValidLatLng,
  norm360,
} from './geo';

import { COMPACT_BANNER_TEXT, LEVEL_CHIP_COPY } from './copyAndBudget';

export const ALERT_BANNER = COMPACT_BANNER_TEXT;

/**
 * Ngưỡng duy nhất — ĐỀ XUẤT THỬ NGHIỆM, CHƯA ĐO.
 * Không phải chuẩn an toàn chính thức. Khóa trước khi pilot.
 */
export const ALERT_CONFIG = {
  warnMaxM: 2000,
  strongMaxM: 1000,
  dangerMaxM: 500,
  warnExitM: 2200,
  strongExitM: 1150,
  dangerExitM: 650,
  towardAngleDeg: 45,
  towardHoldAngleDeg: 60,
  awayAngleDeg: 120,
  towardClosingMps: 0.3,
  towardHoldClosingMps: 0.1,
  awayClosingMps: -0.5,
  minSpeedForHeadingMps: 0.5,
  headingAnchorMinM: 25,
  headingAnchorAccuracyFactor: 2,
  towardConfirmSamples: 3,
  downgradeConfirmSamples: 3,
  // Burst samples closer than this never advance a confirm streak: three
  // fixes inside 1.5 s are one observation, not three independent ones.
  minStreakSampleIntervalMs: 500,
  // Silence longer than this breaks streak/vClose continuity: the next fix
  // starts a fresh confirmation instead of inheriting pre-gap evidence.
  sampleGapResetMs: 60_000,
  gpsGoodAccuracyM: 100,
  gpsFreshMs: 15_000,
  gpsMaxAccuracyM: 200,
  gpsStaleMs: 60_000,
  gpsFutureSkewMs: 5_000,
  teleportSpeedMps: 35,
  familyCooldownMs: {
    WARN: 15 * 60_000,
    STRONG: 10 * 60_000,
    DANGER_STOP: 5 * 60_000,
  },
  familyReenterCloserM: 300,
  gpsLostAfterDangerMs: 60_000,
} as const;

export const LEVEL_RANK: Record<AlertLevel, number> = {
  OFF: 0,
  UNKNOWN_GRAY: 0,
  MONITOR: 1,
  CAUTION_CLOSE: 2,
  WARN: 3,
  STRONG: 4,
  DANGER_STOP: 5,
};

const BY_RANK: AlertLevel[] = ['OFF', 'MONITOR', 'CAUTION_CLOSE', 'WARN', 'STRONG', 'DANGER_STOP'];

// "Sau đó:" only when an after-action exists — UNKNOWN_GRAY/OFF/MONITOR have
// none, so their nextAction must never render "Sau đó: .".
function nextActionCopy(level: AlertLevel): string {
  const c = LEVEL_CHIP_COPY[level];
  return c.afterAction ? `${c.primaryAction}. Sau đó: ${c.afterAction}.` : `${c.primaryAction}.`;
}

export const LEVEL_COPY: Record<AlertLevel, { shortLabel: string; icon: string; title: string; nextAction: string }> = {
  OFF: {
    shortLabel: LEVEL_CHIP_COPY.OFF.chip,
    icon: '○',
    title: 'Chưa bật mô phỏng',
    nextAction: LEVEL_CHIP_COPY.OFF.primaryAction,
  },
  MONITOR: {
    shortLabel: LEVEL_CHIP_COPY.MONITOR.chip,
    icon: '◐',
    title: 'Chưa đi về phía vùng mô phỏng',
    nextAction: `${LEVEL_CHIP_COPY.MONITOR.primaryAction} — chưa phải kết luận an toàn.`,
  },
  CAUTION_CLOSE: {
    shortLabel: LEVEL_CHIP_COPY.CAUTION_CLOSE.chip,
    icon: '◒',
    title: 'Ở gần, chưa rõ hướng đi',
    nextAction: nextActionCopy('CAUTION_CLOSE'),
  },
  WARN: {
    shortLabel: LEVEL_CHIP_COPY.WARN.chip,
    icon: '◆',
    title: '1–2 km, đang hướng tới vùng',
    nextAction: nextActionCopy('WARN'),
  },
  STRONG: {
    shortLabel: LEVEL_CHIP_COPY.STRONG.chip,
    icon: '▲',
    title: '500 m–1 km, đang tiến gần',
    nextAction: nextActionCopy('STRONG'),
  },
  DANGER_STOP: {
    shortLabel: LEVEL_CHIP_COPY.DANGER_STOP.chip,
    icon: '■',
    title: 'Rất gần hoặc trong vùng',
    nextAction: nextActionCopy('DANGER_STOP'),
  },
  UNKNOWN_GRAY: {
    shortLabel: LEVEL_CHIP_COPY.UNKNOWN_GRAY.chip,
    icon: '?',
    title: 'Thiếu dữ liệu — chưa rõ không có nghĩa là an toàn',
    nextAction: nextActionCopy('UNKNOWN_GRAY'),
  },
};

export function createOffResult(): AlertResult {
  return {
    banner: ALERT_BANNER,
    level: 'OFF',
    retainedLevel: 'OFF',
    title: LEVEL_COPY.OFF.title,
    nextAction: LEVEL_COPY.OFF.nextAction,
    distanceM: null,
    inside: false,
    zone: null,
    nearestEdgePoint: null,
    headingDeg: null,
    bearingToEdgeDeg: null,
    angleDiffDeg: null,
    speedMps: null,
    vCloseMps: null,
    etaSec: null,
    towardConfirmed: false,
    towardStreak: 0,
    directionStatus: 'unknown',
    quality: 'gray',
    accuracyM: null,
    fixAgeMs: null,
    pendingDowngrade: false,
    pendingFamilyBlockedReason: null,
    familyEvent: null,
    reasonCodes: ['OFF'],
    dataTimestampMs: null,
  };
}

/**
 * Whether a sample may move the student marker (currentFix). Gray results
 * (bad/zero accuracy, stale, NaN coords, unconfirmed teleport), and samples
 * the engine discarded as out-of-order, must never relocate the marker:
 * it stays at the last usable fix and is flagged stale instead.
 */
export function shouldUpdateCurrentFix(sample: PositionSample, result: AlertResult): boolean {
  return (
    result.level !== 'UNKNOWN_GRAY' &&
    result.quality !== 'gray' &&
    isValidLatLng({ lat: sample.lat, lng: sample.lng }) &&
    isFiniteNum(sample.accuracyM) &&
    sample.accuracyM > 0 &&
    result.dataTimestampMs === sample.timestampMs
  );
}

export function getDistanceBand(level: AlertLevel): FamilyEvent['distanceBand'] {
  if (level === 'DANGER_STOP') return 'dưới 500 m';
  if (level === 'STRONG') return '500 m–1 km';
  return '1–2 km';
}

export class AlertEngine {
  private zones: HazardZone[];
  private current: AlertLevel = 'OFF';
  private prev: PositionSample | null = null;
  private anchor: LatLng | null = null;
  private headingDeg: number | null = null;
  private prevDist: { zoneId: string; distanceM: number; atMs: number } | null = null;
  private vCloseSmooth: number | null = null;
  private towardStreak = 0;
  private exitStreak = 0;
  private suspect: PositionSample | null = null;
  private lastUsableFixAtMs: number | null = null;
  private lastUsableSource: PositionSample['source'] | null = null;
  private lastResult: AlertResult | null = null;
  private graySinceMs: number | null = null;
  private grayFamilySent = false;
  private lastZone: HazardZone | null = null;
  private pendingFamilyRank = 0;
  private lastFamilyAtMs: number | null = null;
  private lastFamilyRank = 0;
  private lastFamilyDistanceM: number | null = null;

  constructor(zones: HazardZone[]) {
    this.zones = zones;
  }

  setZones(zones: HazardZone[]): void {
    this.zones = zones;
    this.prevDist = null;
    this.vCloseSmooth = null;
    this.towardStreak = 0;
    this.exitStreak = 0;
    this.lastZone = null;
  }

  reset(): void {
    this.current = 'OFF';
    this.prev = null;
    this.anchor = null;
    this.headingDeg = null;
    this.prevDist = null;
    this.vCloseSmooth = null;
    this.towardStreak = 0;
    this.exitStreak = 0;
    this.suspect = null;
    this.lastUsableFixAtMs = null;
    this.lastUsableSource = null;
    this.lastResult = null;
    this.graySinceMs = null;
    this.grayFamilySent = false;
    this.lastZone = null;
    this.pendingFamilyRank = 0;
    this.lastFamilyAtMs = null;
    this.lastFamilyRank = 0;
    this.lastFamilyDistanceM = null;
  }

  private buildFamilyCard(
    kind: FamilyEvent['eventKind'],
    level: AlertLevel,
    zone: HazardZone,
    nowMs: number,
    delayed: boolean
  ): FamilyEvent {
    const band = getDistanceBand(level);
    const isLostAfterDanger = kind === 'GPS_LOST_AFTER_DANGER';
    return {
      type: 'SIMULATED_FAMILY_EVENT',
      simulation: true,
      containsLiveLocation: false,
      eventKind: kind,
      level,
      zoneId: zone.id,
      zoneName: zone.name,
      distanceBand: band,
      occurredAt: new Date(nowMs).toISOString(),
      delayed,
      message: isLostAfterDanger
        ? `${ALERT_BANNER}. Mất tín hiệu GPS kéo dài sau khi học sinh ở gần ${zone.name} (${band}).`
        : `${ALERT_BANNER}. Học sinh đang tiến về phía ${zone.name} (dải khoảng cách: ${band}).`,
      nextActionForFamily:
        'Liên hệ học sinh, nhắc dừng tiến về phía vùng và báo giáo viên. Đây là thẻ mô phỏng — CHƯA GỬI THẬT, không kèm vị trí trực tiếp.',
    };
  }

  private grayResult(
    nowMs: number,
    optIn: FamilyOptIn,
    reason: string,
    accuracyM: number | null,
    fixAgeMs: number | null
  ): AlertResult {
    // A gray interval breaks confirmation continuity: streaks and the
    // closing-speed estimate must be rebuilt from fresh usable fixes,
    // never carried across missing/bad data.
    this.towardStreak = 0;
    this.exitStreak = 0;
    this.vCloseSmooth = null;
    this.prevDist = null;
    if (this.graySinceMs === null) {
      this.graySinceMs = nowMs;
      this.grayFamilySent = false;
    }
    const retained: AlertLevel = this.current === 'OFF' ? 'MONITOR' : this.current;
    let familyEvent: FamilyEvent | null = null;
    const targetZone = this.lastZone ?? this.zones[0] ?? null;

    if (
      !this.grayFamilySent &&
      retained === 'DANGER_STOP' &&
      optIn.familyOptInStudent &&
      optIn.familyOptInFamily &&
      nowMs - this.graySinceMs >= ALERT_CONFIG.gpsLostAfterDangerMs &&
      targetZone
    ) {
      familyEvent = this.buildFamilyCard('GPS_LOST_AFTER_DANGER', 'DANGER_STOP', targetZone, nowMs, false);
      this.grayFamilySent = true;
    }

    const held = LEVEL_RANK[retained] >= LEVEL_RANK.WARN && this.current !== 'OFF';
    const result: AlertResult = {
      banner: ALERT_BANNER,
      level: 'UNKNOWN_GRAY',
      retainedLevel: retained,
      title: held ? 'Chưa đủ dữ liệu mới — giữ mức gần nhất' : LEVEL_COPY.UNKNOWN_GRAY.title,
      nextAction: held
        ? LEVEL_COPY[retained].nextAction
        : LEVEL_COPY.UNKNOWN_GRAY.nextAction,
      distanceM: null,
      inside: false,
      zone: this.lastZone,
      nearestEdgePoint: null,
      headingDeg: null,
      bearingToEdgeDeg: null,
      angleDiffDeg: null,
      speedMps: null,
      vCloseMps: null,
      etaSec: null,
      towardConfirmed: false,
      towardStreak: 0,
      directionStatus: 'unknown',
      quality: 'gray',
      accuracyM,
      fixAgeMs,
      pendingDowngrade: false,
      pendingFamilyBlockedReason: null,
      familyEvent,
      reasonCodes: [reason],
      dataTimestampMs: this.lastUsableFixAtMs,
    };
    this.lastResult = result;
    return result;
  }

  checkStale(nowMs: number, optIn: FamilyOptIn): AlertResult | null {
    if (this.current === 'OFF' || this.lastUsableFixAtMs === null) return null;
    // Watchdog is for real GPS silence only. A paused simulation emits no
    // samples by design; it must keep its paused level, not decay to gray.
    if (this.lastUsableSource !== 'gps') return null;
    if (nowMs - this.lastUsableFixAtMs <= ALERT_CONFIG.gpsStaleMs) return null;
    return this.grayResult(nowMs, optIn, 'GPS_STALE_WATCHDOG', null, nowMs - this.lastUsableFixAtMs);
  }

  processSample(s: PositionSample, optIn: FamilyOptIn, nowMs: number = Date.now()): AlertResult {
    const cfg = ALERT_CONFIG;
    const reasonCodes: string[] = [];

    if (!isValidLatLng({ lat: s.lat, lng: s.lng })) {
      return this.grayResult(nowMs, optIn, 'INVALID_COORDS', s.accuracyM, null);
    }
    if (!isFiniteNum(s.timestampMs)) {
      return this.grayResult(nowMs, optIn, 'INVALID_TIMESTAMP', s.accuracyM, null);
    }

    // Out-of-order sample (timestamp behind the last usable fix): discard it
    // entirely — no level change, no streak change, no marker move, and no
    // re-emitted family card. The previous result stands.
    if (this.prev && s.timestampMs < this.prev.timestampMs && this.lastResult) {
      return {
        ...this.lastResult,
        familyEvent: null,
        reasonCodes: [...this.lastResult.reasonCodes, 'OUT_OF_ORDER_SAMPLE_DISCARDED'],
      };
    }

    const fixAgeMs = nowMs - s.timestampMs;
    if (fixAgeMs < -cfg.gpsFutureSkewMs) {
      return this.grayResult(nowMs, optIn, 'GPS_TIMESTAMP_FUTURE', s.accuracyM, fixAgeMs);
    }
    if (this.zones.length === 0) {
      return this.grayResult(nowMs, optIn, 'NO_ZONE_DATA', s.accuracyM, fixAgeMs);
    }
    // accuracyM <= 0 is not a perfect fix; it is missing/invalid data.
    if (
      !isFiniteNum(s.accuracyM) ||
      s.accuracyM <= 0 ||
      s.accuracyM > cfg.gpsMaxAccuracyM ||
      fixAgeMs > cfg.gpsStaleMs
    ) {
      return this.grayResult(nowMs, optIn, 'GPS_STALE_OR_INACCURATE', s.accuracyM, fixAgeMs);
    }

    const dtPrevMs = this.prev ? s.timestampMs - this.prev.timestampMs : null;
    const isBurstSample = dtPrevMs !== null && dtPrevMs < cfg.minStreakSampleIntervalMs;
    if (dtPrevMs !== null && dtPrevMs > cfg.sampleGapResetMs) {
      // Long silence: pre-gap streak/vClose/heading evidence is stale.
      this.towardStreak = 0;
      this.exitStreak = 0;
      this.vCloseSmooth = null;
      this.prevDist = null;
      this.anchor = null;
      this.headingDeg = null;
      reasonCodes.push('SAMPLE_GAP_RESET');
    }

    const accuracyM = s.accuracyM;
    const quality: 'good' | 'degraded' =
      accuracyM <= cfg.gpsGoodAccuracyM && fixAgeMs <= cfg.gpsFreshMs ? 'good' : 'degraded';
    if (quality === 'degraded') reasonCodes.push('GPS_DEGRADED');

    // Teleport guard
    if (this.prev) {
      const jumpM = haversineM(this.prev, s);
      const dtJump = Math.max(0.001, (s.timestampMs - this.prev.timestampMs) / 1000);
      if (jumpM !== null && jumpM / dtJump > cfg.teleportSpeedMps && jumpM > accuracyM + 50) {
        if (this.suspect) {
          const suspectDist = haversineM(this.suspect, s);
          if (suspectDist !== null && suspectDist <= accuracyM + 50) {
            this.suspect = null;
            this.anchor = null;
            this.headingDeg = null;
            this.prevDist = null;
            this.vCloseSmooth = null;
            this.towardStreak = 0;
            this.exitStreak = 0;
            reasonCodes.push('GPS_JUMP_CONFIRMED_NEW_POSITION');
          } else {
            this.suspect = s;
            return this.grayResult(nowMs, optIn, 'GPS_JUMP_SUSPECT', accuracyM, fixAgeMs);
          }
        } else {
          this.suspect = s;
          return this.grayResult(nowMs, optIn, 'GPS_JUMP_SUSPECT', accuracyM, fixAgeMs);
        }
      } else {
        this.suspect = null;
      }
    }

    // Speed: device speed first, else derived from consecutive fixes
    let speedMps: number | null = isFiniteNum(s.speedMps) && s.speedMps >= 0 ? s.speedMps : null;
    if (speedMps === null && this.prev) {
      const dtS = (s.timestampMs - this.prev.timestampMs) / 1000;
      const movedPrev = haversineM(this.prev, s);
      if (dtS > 0.2 && movedPrev !== null) speedMps = movedPrev / dtS;
    }

    // Heading: device course (when speed >= 0.5) else anchor displacement >= max(25m, 2*acc).
    // Whenever the device reports a heading, the anchor moves to this fix:
    // otherwise a later heading-less fix derives its course from an ancient
    // anchor and reports the long-path direction, not the current one.
    if (isFiniteNum(s.headingDeg)) {
      this.anchor = { lat: s.lat, lng: s.lng };
      if (speedMps !== null && speedMps >= cfg.minSpeedForHeadingMps) {
        this.headingDeg = norm360(s.headingDeg);
      }
    } else if (this.anchor && speedMps !== null && speedMps >= cfg.minSpeedForHeadingMps) {
      const movedM = haversineM(this.anchor, s);
      if (movedM !== null && movedM >= Math.max(cfg.headingAnchorMinM, cfg.headingAnchorAccuracyFactor * accuracyM)) {
        const derived = bearingDeg(this.anchor, s);
        if (derived !== null) {
          this.headingDeg = derived;
          this.anchor = { lat: s.lat, lng: s.lng };
        }
      }
    }
    if (!this.anchor) this.anchor = { lat: s.lat, lng: s.lng };

    const headingForDecision =
      speedMps !== null && speedMps >= cfg.minSpeedForHeadingMps ? this.headingDeg : null;
    if (headingForDecision === null) reasonCodes.push('HEADING_UNKNOWN_OR_LOW_SPEED');

    // Distance to nearest EDGE across all valid active zones
    const assessed = this.zones
      .map((z) => distanceToZoneEdge(s, z))
      .sort((a, b) => a.distanceM - b.distanceM);
    const near = assessed[0];
    const distanceM = near.distanceM;
    this.lastZone = near.zone;

    // vClose smoothed EMA (reset smoothly when motion clearly flips direction).
    // Burst samples (<0.5 s) neither recompute vClose nor move the prevDist
    // anchor, so the next spaced sample measures over a real interval.
    // A gap past sampleGapResetMs drops vClose instead of reusing a stale EMA.
    let rawVClose: number | null = null;
    if (this.prevDist && this.prevDist.zoneId === near.zone.id) {
      const dtC = (s.timestampMs - this.prevDist.atMs) / 1000;
      if (dtC * 1000 > cfg.sampleGapResetMs) {
        this.vCloseSmooth = null;
        this.prevDist = { zoneId: near.zone.id, distanceM, atMs: s.timestampMs };
      } else if (dtC * 1000 >= cfg.minStreakSampleIntervalMs) {
        const raw = Math.max(-30, Math.min(30, (this.prevDist.distanceM - distanceM) / dtC));
        rawVClose = raw;
        if (this.vCloseSmooth === null || (this.vCloseSmooth > 0.5 && raw < -0.5) || (this.vCloseSmooth < -0.5 && raw > 0.5)) {
          this.vCloseSmooth = raw;
        } else {
          this.vCloseSmooth = 0.4 * raw + 0.6 * this.vCloseSmooth;
        }
        this.prevDist = { zoneId: near.zone.id, distanceM, atMs: s.timestampMs };
      }
      // else burst: keep vCloseSmooth and prevDist anchor unchanged
    } else {
      this.vCloseSmooth = null;
      this.prevDist = { zoneId: near.zone.id, distanceM, atMs: s.timestampMs };
    }
    const vCloseMps = this.vCloseSmooth;

    // Angle diff + toward confirmation (>= 3 consecutive samples)
    const angleDiff =
      headingForDecision !== null && near.bearingToEdgeDeg !== null
        ? angleDiffDeg(headingForDecision, near.bearingToEdgeDeg)
        : null;

    const rawToward =
      angleDiff !== null &&
      vCloseMps !== null &&
      speedMps !== null &&
      angleDiff <= cfg.towardAngleDeg &&
      vCloseMps >= cfg.towardClosingMps &&
      speedMps >= cfg.minSpeedForHeadingMps;

    // Burst samples never advance the streak (they are not independent
    // confirmations); a non-toward sample still breaks consecutiveness.
    this.towardStreak = rawToward ? (isBurstSample ? this.towardStreak : this.towardStreak + 1) : 0;
    const towardConfirmed = this.towardStreak >= cfg.towardConfirmSamples;
    const towardHold =
      angleDiff !== null &&
      vCloseMps !== null &&
      angleDiff <= cfg.towardHoldAngleDeg &&
      vCloseMps >= cfg.towardHoldClosingMps;
    const away =
      speedMps !== null &&
      speedMps >= cfg.minSpeedForHeadingMps &&
      vCloseMps !== null &&
      ((angleDiff !== null &&
        angleDiff >= cfg.awayAngleDeg &&
        (vCloseMps <= cfg.towardHoldClosingMps || (rawVClose !== null && rawVClose <= 0))) ||
        vCloseMps <= cfg.awayClosingMps);

    if (towardConfirmed) reasonCodes.push('TOWARD_CONFIRMED');
    if (away) reasonCodes.push('MOVING_AWAY');
    if (near.inside) reasonCodes.push('INSIDE_ZONE');

    const lateral =
      speedMps !== null &&
      speedMps >= cfg.minSpeedForHeadingMps &&
      angleDiff !== null &&
      angleDiff > cfg.towardAngleDeg &&
      angleDiff < cfg.awayAngleDeg;

    // Friendly direction status
    let directionStatus: DirectionStatus = 'unknown';
    if (speedMps !== null && speedMps < cfg.minSpeedForHeadingMps) {
      directionStatus = 'stationary';
    } else if (towardConfirmed || rawToward) {
      directionStatus = 'toward';
    } else if (lateral) {
      directionStatus = 'lateral';
    } else if (away) {
      directionStatus = 'away';
    }

    // Raw desired level + hysteresis hold. Moving laterally inside 2 km
    // keeps CAUTION_CLOSE even when the edge distance is currently growing
    // (vClose < 0): a sideways path can turn back in, so it never drops
    // straight to MONITOR while still close.
    let desired: AlertLevel;
    if (near.inside || distanceM < cfg.dangerMaxM) desired = 'DANGER_STOP';
    else if (distanceM <= cfg.strongMaxM && towardConfirmed) desired = 'STRONG';
    else if (distanceM <= cfg.warnMaxM && towardConfirmed) desired = 'WARN';
    else if (away && !(lateral && distanceM <= cfg.warnMaxM)) desired = 'MONITOR';
    else if (distanceM <= cfg.warnMaxM) desired = 'CAUTION_CLOSE';
    else desired = 'MONITOR';

    const prevLevel: AlertLevel = this.current === 'OFF' ? 'MONITOR' : this.current;
    // Stationary (or unknown speed) and not closing, outside the danger
    // entry band: the danger hysteresis buffer must not pin the level
    // forever. A moving student inside the buffer still holds DANGER_STOP
    // until beyond dangerExitM (existing away-exit behaviour).
    const stationaryNotClosing =
      (speedMps === null || speedMps < cfg.minSpeedForHeadingMps) &&
      (vCloseMps === null || vCloseMps < cfg.towardHoldClosingMps);
    if (
      prevLevel === 'DANGER_STOP' &&
      !near.inside &&
      distanceM <= cfg.dangerExitM &&
      !(stationaryNotClosing && distanceM >= cfg.dangerMaxM)
    ) {
      desired = 'DANGER_STOP';
    } else if (prevLevel === 'STRONG' && distanceM <= cfg.strongExitM && towardHold && LEVEL_RANK[desired] < LEVEL_RANK.STRONG) {
      desired = 'STRONG';
    } else if (prevLevel === 'WARN' && distanceM <= cfg.warnExitM && towardHold && LEVEL_RANK[desired] < LEVEL_RANK.WARN) {
      desired = 'WARN';
    }

    // Fast escalate, slow single-step downgrade
    let pendingDowngrade = false;
    if (LEVEL_RANK[desired] > LEVEL_RANK[prevLevel]) {
      this.current = desired;
      this.exitStreak = 0;
      reasonCodes.push(`LEVEL_${prevLevel}_TO_${desired}`);
    } else if (LEVEL_RANK[desired] < LEVEL_RANK[prevLevel]) {
      const bandExitReady =
        prevLevel === 'DANGER_STOP'
          ? !near.inside && distanceM > cfg.dangerExitM && !towardHold
          : prevLevel === 'STRONG'
            ? distanceM > cfg.strongExitM || away
            : distanceM > cfg.warnExitM || away;
      // Outside the entry band and no longer closing toward the zone, the
      // exit buffer must not pin the level forever (e.g. standing still at
      // 2.1 km stuck in WARN, or walking parallel outside 2 km). The
      // 3-sample confirm + single-step downgrade still guards flapping,
      // and towardHold re-entry above still protects boundary oscillation
      // while actually approaching. DANGER_STOP keeps its stricter rule:
      // only a stationary, non-closing student may leave via this path.
      const outsideEntryBand =
        prevLevel === 'DANGER_STOP'
          ? !near.inside && distanceM >= cfg.dangerMaxM
          : prevLevel === 'STRONG'
            ? distanceM > cfg.strongMaxM
            : distanceM > cfg.warnMaxM;
      const notClosing = vCloseMps === null || vCloseMps < cfg.towardHoldClosingMps;
      const settledExitReady =
        outsideEntryBand &&
        !towardHold &&
        notClosing &&
        (prevLevel !== 'DANGER_STOP' || stationaryNotClosing);
      const exitReady = bandExitReady || settledExitReady;
      // Burst samples do not advance the downgrade confirm either.
      this.exitStreak = exitReady ? (isBurstSample ? this.exitStreak : this.exitStreak + 1) : 0;
      if (this.exitStreak >= cfg.downgradeConfirmSamples) {
        this.current = BY_RANK[Math.max(LEVEL_RANK[desired], LEVEL_RANK[prevLevel] - 1)];
        this.exitStreak = 0;
        reasonCodes.push(`LEVEL_${prevLevel}_TO_${this.current}`);
      } else {
        this.current = prevLevel;
        pendingDowngrade = true;
        reasonCodes.push('HYSTERESIS_HOLD');
      }
    } else {
      this.current = desired;
      this.exitStreak = 0;
    }

    const level = this.current;

    // Family simulated event logic
    let familyEvent: FamilyEvent | null = null;
    let pendingFamilyBlockedReason: AlertResult['pendingFamilyBlockedReason'] = null;
    const bothOptIn = optIn.familyOptInStudent && optIn.familyOptInFamily;
    if (LEVEL_RANK[level] < LEVEL_RANK.WARN) this.pendingFamilyRank = 0;

    const enteredOrEscalated = LEVEL_RANK[level] >= LEVEL_RANK.WARN && LEVEL_RANK[level] > LEVEL_RANK[prevLevel];
    if (enteredOrEscalated) {
      this.pendingFamilyRank = Math.max(this.pendingFamilyRank, LEVEL_RANK[level]);
    }

    if (LEVEL_RANK[level] >= LEVEL_RANK.WARN && this.pendingFamilyRank >= LEVEL_RANK.WARN) {
      const sendLevel = BY_RANK[Math.min(this.pendingFamilyRank, LEVEL_RANK[level])];
      const cooldownMs =
        cfg.familyCooldownMs[sendLevel as keyof typeof cfg.familyCooldownMs] ?? 0;
      const inCooldown = this.lastFamilyAtMs !== null && nowMs - this.lastFamilyAtMs < cooldownMs;
      const suppressed =
        inCooldown &&
        LEVEL_RANK[sendLevel] <= this.lastFamilyRank &&
        !(
          this.lastFamilyDistanceM !== null &&
          distanceM <= this.lastFamilyDistanceM - cfg.familyReenterCloserM
        );

      if (!bothOptIn) {
        pendingFamilyBlockedReason = 'OPT_IN';
        reasonCodes.push('FAMILY_BLOCKED_OPT_IN');
      } else if (quality === 'degraded' && sendLevel === 'WARN') {
        pendingFamilyBlockedReason = 'GPS_QUALITY';
        reasonCodes.push('FAMILY_PENDING_GPS_QUALITY');
      } else if (suppressed) {
        this.pendingFamilyRank = 0;
        reasonCodes.push('FAMILY_SUPPRESSED_COOLDOWN');
      } else {
        const kind: FamilyEvent['eventKind'] =
          sendLevel === 'DANGER_STOP'
            ? 'ENTER_DANGER'
            : sendLevel === 'STRONG'
              ? 'ESCALATE_STRONG'
              : 'ENTER_WARN';
        familyEvent = this.buildFamilyCard(kind, sendLevel, near.zone, nowMs, !enteredOrEscalated);
        this.lastFamilyAtMs = nowMs;
        this.lastFamilyRank = LEVEL_RANK[sendLevel];
        this.lastFamilyDistanceM = distanceM;
        this.pendingFamilyRank = 0;
        reasonCodes.push(`FAMILY_EVENT_${kind}`);
      }
    } else if (
      LEVEL_RANK[level] >= LEVEL_RANK.STRONG &&
      bothOptIn &&
      optIn.familyAcknowledged !== true &&
      this.lastFamilyAtMs !== null &&
      this.lastFamilyRank >= LEVEL_RANK[level] &&
      nowMs - this.lastFamilyAtMs >=
        (cfg.familyCooldownMs[level as keyof typeof cfg.familyCooldownMs] ?? Infinity)
    ) {
      familyEvent = this.buildFamilyCard(
        level === 'DANGER_STOP' ? 'REMINDER_DANGER' : 'REMINDER_STRONG',
        level,
        near.zone,
        nowMs,
        false
      );
      this.lastFamilyAtMs = nowMs;
      this.lastFamilyDistanceM = distanceM;
      reasonCodes.push('FAMILY_EVENT_REMINDER');
    }

    this.prev = s;
    this.lastUsableFixAtMs = s.timestampMs;
    this.lastUsableSource = s.source;
    this.graySinceMs = null;
    this.grayFamilySent = false;

    const copy = LEVEL_COPY[level];
    const nextAction =
      away && !lateral && LEVEL_RANK[level] >= LEVEL_RANK.WARN
        ? 'Tiếp tục đi ra xa vùng mô phỏng theo đường đã biết, xa vùng, rồi báo người lớn.'
        : copy.nextAction;

    const result: AlertResult = {
      banner: ALERT_BANNER,
      level,
      retainedLevel: level,
      title: copy.title,
      nextAction,
      distanceM,
      inside: near.inside,
      zone: near.zone,
      nearestEdgePoint: near.nearestEdgePoint,
      headingDeg: headingForDecision,
      bearingToEdgeDeg: near.bearingToEdgeDeg,
      angleDiffDeg: angleDiff,
      speedMps,
      vCloseMps,
      etaSec:
        vCloseMps !== null && vCloseMps > cfg.towardClosingMps && !near.inside
          ? distanceM / vCloseMps
          : null,
      towardConfirmed,
      towardStreak: this.towardStreak,
      directionStatus,
      quality,
      accuracyM,
      fixAgeMs,
      pendingDowngrade,
      pendingFamilyBlockedReason,
      familyEvent,
      reasonCodes,
      dataTimestampMs: s.timestampMs,
    };
    this.lastResult = result;
    return result;
  }
}

export interface SimOptions {
  start: LatLng;
  headingDeg?: number;
  speedMps?: number;
  accuracyM?: number;
  tickMs?: number;
}

export class SimMover {
  private pos: LatLng;
  headingDeg: number;
  speedMps: number;
  accuracyM: number;
  private tickMs: number;
  private emit: (s: PositionSample) => void;
  private timer: ReturnType<typeof setInterval> | null = null;
  private lastAtMs = 0;
  paused = false;

  constructor(opts: SimOptions, emit: (s: PositionSample) => void) {
    this.pos = { ...opts.start };
    this.headingDeg = norm360(opts.headingDeg ?? 0);
    this.speedMps = opts.speedMps ?? 20;
    this.accuracyM = opts.accuracyM ?? 5;
    this.tickMs = opts.tickMs ?? 500;
    this.emit = emit;
  }

  start(): void {
    this.stop();
    this.paused = false;
    this.lastAtMs = Date.now();
    this.push();
    this.timer = setInterval(() => this.step(), this.tickMs);
  }

  resume(): void {
    if (this.timer) return;
    this.paused = false;
    this.lastAtMs = Date.now();
    this.push();
    this.timer = setInterval(() => this.step(), this.tickMs);
  }

  pause(): void {
    this.paused = true;
    this.stop();
    this.push(0);
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  private step(): void {
    const now = Date.now();
    const dtS = Math.min(2, Math.max(0.1, (now - this.lastAtMs) / 1000));
    this.lastAtMs = now;
    if (!this.paused && this.speedMps > 0) {
      this.pos = destinationPoint(this.pos, this.headingDeg, this.speedMps * dtS);
    }
    this.push();
  }

  private push(overrideSpeed?: number): void {
    const spd = overrideSpeed !== undefined ? overrideSpeed : this.paused ? 0 : this.speedMps;
    this.emit({
      lat: this.pos.lat,
      lng: this.pos.lng,
      accuracyM: this.accuracyM,
      speedMps: spd,
      headingDeg: spd >= ALERT_CONFIG.minSpeedForHeadingMps ? this.headingDeg : null,
      timestampMs: Date.now(),
      source: 'simulation',
    });
  }

  setHeading(d: number): void {
    this.headingDeg = norm360(d);
    this.push();
  }

  turn(deltaDeg: number): void {
    this.setHeading(this.headingDeg + deltaDeg);
  }

  setSpeed(mps: number): void {
    this.speedMps = Math.max(0, mps);
  }

  setAccuracy(m: number): void {
    this.accuracyM = m;
    this.push();
  }

  headToward(target: LatLng): void {
    const b = bearingDeg(this.pos, target);
    if (b !== null) this.setHeading(b);
  }

  headAwayFrom(target: LatLng): void {
    const b = bearingDeg(target, this.pos);
    if (b !== null) this.setHeading(b);
  }

  headTangential(target: LatLng): void {
    const b = bearingDeg(this.pos, target);
    if (b !== null) this.setHeading(b + 90);
  }

  setPosition(pos: LatLng): void {
    this.pos = { ...pos };
    this.push();
  }

  get position(): LatLng {
    return { ...this.pos };
  }
}
