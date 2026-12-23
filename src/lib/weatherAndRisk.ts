import type {
  AssignmentQuestion,
  EducationalAssignment,
  LatLng,
  RainAlertState,
  RainLevel,
  RainMode,
  SafeLandmark,
  SlipRiskAssessment,
  SlipRiskLevel,
  WeatherPointReading,
} from '../types';
import { bearingDeg, destinationPoint, haversineM } from './geo';

const DIRECTION_VI: Array<{ label: string; bearing: number }> = [
  { label: 'Bắc', bearing: 0 },
  { label: 'Đông', bearing: 90 },
  { label: 'Nam', bearing: 180 },
  { label: 'Tây', bearing: 270 },
];

export const RAIN_GRID_STEP_DEG = 0.05;
export const RAIN_STALE_MS = 30 * 60 * 1000;
export const RAIN_REFRESH_INTERVAL_MS = 10 * 60 * 1000;

export const RAIN_LEVEL_COPY: Record<RainLevel, { shortLabel: string; icon: string }> = {
  UNKNOWN: { shortLabel: 'Chưa biết mưa', icon: '○' },
  CLEAR: { shortLabel: 'Chưa ghi nhận mưa', icon: '☀' },
  NEARBY_RAIN: { shortLabel: 'Mưa ở khu vực lân cận', icon: '🌦' },
  LOCAL_RAIN: { shortLabel: 'Có mưa theo mô hình', icon: '🌧' },
  HEAVY_LOCAL_RAIN: { shortLabel: 'Mưa lớn theo mô hình', icon: '⛈' },
};

/**
 * Single privacy gate for all outgoing weather coordinates.
 * Snaps lat/lng to a coarse 0.05° grid (~5.2–5.6 km cell) and formats to 2 decimal places.
 */
export function snapToRainGrid(lat: number, lng: number): { lat: number; lng: number; latStr: string; lngStr: string } {
  const snap = (v: number) => Math.round(v / RAIN_GRID_STEP_DEG) * RAIN_GRID_STEP_DEG;
  const sLat = Number(snap(lat).toFixed(2));
  const sLng = Number(snap(lng).toFixed(2));
  return {
    lat: sLat,
    lng: sLng,
    latStr: sLat.toFixed(2),
    lngStr: sLng.toFixed(2),
  };
}

export function formatHourMinVi(tsMs: number | null): string {
  if (!tsMs || !Number.isFinite(tsMs)) return '--:--';
  return new Date(tsMs).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
}

export function createLoadingRainState(scopeLabel: string): RainAlertState {
  return {
    level: 'UNKNOWN',
    source: 'unavailable',
    loading: true,
    error: null,
    localRainMmH: null,
    nearbyMaxMmH: null,
    nearbyDirection: null,
    nearbyPoints: [],
    temperatureC: null,
    headline: 'Đang tải ước tính mưa từ mô hình thời tiết…',
    advice: 'Chưa có dữ liệu mưa mới — không kết luận là trời tạnh hay đang mưa.',
    updatedAtMs: null,
    scopeLabel,
  };
}

export function createUnknownRainState(scopeLabel: string, reason?: string): RainAlertState {
  return {
    level: 'UNKNOWN',
    source: 'unavailable',
    loading: false,
    error: reason ?? null,
    localRainMmH: null,
    nearbyMaxMmH: null,
    nearbyDirection: null,
    nearbyPoints: [],
    temperatureC: null,
    headline: 'CHƯA BIẾT MƯA — không tải được dữ liệu thời tiết.',
    advice: 'Không kết luận là trời tạnh hay đang mưa. Xem bản tin chính quyền/nhà trường.',
    updatedAtMs: null,
    scopeLabel,
  };
}

export function createStaleRainState(scopeLabel: string, updatedAtMs: number): RainAlertState {
  const hhmm = formatHourMinVi(updatedAtMs);
  return {
    level: 'UNKNOWN',
    source: 'unavailable',
    loading: false,
    error: null,
    localRainMmH: null,
    nearbyMaxMmH: null,
    nearbyDirection: null,
    nearbyPoints: [],
    temperatureC: null,
    headline: `Dữ liệu mưa đã cũ (cập nhật lúc ${hhmm}) — CHƯA BIẾT mưa hiện tại.`,
    advice: 'Bấm Làm mới hoặc xem bản tin chính quyền/nhà trường.',
    updatedAtMs,
    scopeLabel,
  };
}

export function evaluateRainAlert(
  localRainMmH: number | null,
  nearbyPoints: WeatherPointReading[],
  source: RainAlertState['source'],
  temperatureC: number | null = null,
  updatedAtMs: number | null = Date.now(),
  scopeLabel = 'tâm tỉnh'
): RainAlertState {
  if (source === 'unavailable' || localRainMmH === null || !Number.isFinite(localRainMmH)) {
    return createUnknownRainState(scopeLabel);
  }

  if (source === 'live' && updatedAtMs !== null && Date.now() - updatedAtMs > RAIN_STALE_MS) {
    return createStaleRainState(scopeLabel, updatedAtMs);
  }

  const safeLocal = Math.max(0, localRainMmH);
  let maxNearby: WeatherPointReading | null = null;
  for (const pt of nearbyPoints) {
    if (!Number.isFinite(pt.rainMmH)) continue;
    if (!maxNearby || pt.rainMmH > maxNearby.rainMmH) {
      maxNearby = pt;
    }
  }
  const nearbyMaxMmH = maxNearby ? Math.max(0, maxNearby.rainMmH) : 0;
  const hhmm = formatHourMinVi(updatedAtMs);

  let level: RainLevel = 'CLEAR';
  let headline = `Mô hình thời tiết chưa ghi nhận mưa quanh ${scopeLabel} lúc ${hhmm}.`;
  let advice = 'Đây không phải kết luận an toàn — vẫn tránh chân taluy, mép bờ sông và theo dõi bản tin chính thức.';

  if (source === 'simulated') {
    if (safeLocal >= 7.5) {
      level = 'HEAVY_LOCAL_RAIN';
      headline = `Kịch bản mẫu mưa lớn (~${safeLocal.toFixed(1).replace('.', ',')} mm/giờ, số minh họa)`;
      advice = 'Mưa lớn theo mô hình có thể làm dốc/bờ sông nguy hiểm hơn — dừng qua dốc/bờ sông, báo người lớn, theo bản tin chính quyền.';
    } else if (safeLocal >= 0.2) {
      level = 'LOCAL_RAIN';
      headline = `Kịch bản mẫu mưa tại khu vực (~${safeLocal.toFixed(1).replace('.', ',')} mm/giờ, số minh họa)`;
      advice = 'Tránh dốc, chân taluy, bờ sông; báo người lớn và làm theo bản tin chính quyền/nhà trường.';
    } else if (nearbyMaxMmH >= 0.2 && maxNearby) {
      level = 'NEARBY_RAIN';
      headline = `Kịch bản mẫu mưa lân cận phía ${maxNearby.directionLabel} (~${nearbyMaxMmH.toFixed(1).replace('.', ',')} mm/giờ, số minh họa)`;
      advice = 'Mưa có thể lan tới hoặc gây nước dâng — chuẩn bị phương án dự phòng và theo bản tin chính quyền/nhà trường.';
    } else {
      headline = `Kịch bản mẫu trời chưa mưa (số minh họa).`;
    }
  } else {
    if (safeLocal >= 7.5) {
      level = 'HEAVY_LOCAL_RAIN';
      headline = `Mô hình thời tiết ghi nhận mưa lớn tại khu vực (~${safeLocal.toFixed(1).replace('.', ',')} mm/giờ, cập nhật lúc ${hhmm})`;
      advice = 'Tránh dốc, chân taluy, bờ sông; báo người lớn và làm theo bản tin chính quyền/nhà trường.';
    } else if (safeLocal >= 0.2) {
      level = 'LOCAL_RAIN';
      headline = `Mô hình thời tiết ghi nhận mưa tại khu vực (~${safeLocal.toFixed(1).replace('.', ',')} mm/giờ, cập nhật lúc ${hhmm})`;
      advice = 'Tránh dốc, chân taluy, bờ sông; báo người lớn và làm theo bản tin chính quyền/nhà trường.';
    } else if (nearbyMaxMmH >= 0.2 && maxNearby) {
      level = 'NEARBY_RAIN';
      headline = `Mô hình thời tiết ghi nhận mưa ở khu vực lân cận phía ${maxNearby.directionLabel} (~${nearbyMaxMmH.toFixed(1).replace('.', ',')} mm/giờ, cập nhật lúc ${hhmm})`;
      advice = 'Mưa có thể lan tới hoặc gây nước dâng — chuẩn bị phương án dự phòng và theo bản tin chính quyền/nhà trường.';
    }
  }

  return {
    level,
    source,
    loading: false,
    error: null,
    localRainMmH: safeLocal,
    nearbyMaxMmH,
    nearbyDirection: maxNearby && nearbyMaxMmH >= 0.2 ? maxNearby.directionLabel : null,
    nearbyPoints,
    temperatureC,
    headline,
    advice,
    updatedAtMs,
    scopeLabel,
  };
}

export function buildSimulatedRainState(mode: Exclude<RainMode, 'live'>, center: LatLng): RainAlertState {
  const snapped = snapToRainGrid(center.lat, center.lng);
  const mkPt = (dir: { label: string; bearing: number }, rainMmH: number): WeatherPointReading => {
    const distKm = 14;
    const raw = destinationPoint({ lat: snapped.lat, lng: snapped.lng }, dir.bearing, distKm * 1000);
    const p = snapToRainGrid(raw.lat, raw.lng);
    return {
      label: `Lân cận phía ${dir.label}`,
      directionLabel: dir.label,
      lat: p.lat,
      lng: p.lng,
      rainMmH,
      weatherCode: rainMmH > 0 ? 61 : 0,
      distanceKm: distKm,
    };
  };

  if (mode === 'sim-heavy-rain') {
    const nearby = DIRECTION_VI.map((d, i) => mkPt(d, i === 0 ? 10.2 : 6.4));
    return evaluateRainAlert(12.5, nearby, 'simulated', 24, Date.now(), 'kịch bản mẫu');
  }
  if (mode === 'sim-local-rain') {
    const nearby = DIRECTION_VI.map((d, i) => mkPt(d, i === 1 ? 3.2 : 1.0));
    return evaluateRainAlert(3.8, nearby, 'simulated', 26, Date.now(), 'kịch bản mẫu');
  }
  if (mode === 'sim-nearby-rain') {
    const nearby = DIRECTION_VI.map((d, i) => mkPt(d, i === 0 ? 5.6 : i === 1 ? 1.8 : 0));
    return evaluateRainAlert(0, nearby, 'simulated', 28, Date.now(), 'kịch bản mẫu');
  }
  const nearby = DIRECTION_VI.map((d) => mkPt(d, 0));
  return evaluateRainAlert(0, nearby, 'simulated', 30, Date.now(), 'kịch bản mẫu');
}

/**
 * Fetch weather model precipitation for a strictly 0.05°-snapped grid center + 4 surrounding snapped points.
 * Fail-closed: throws on HTTP error or invalid JSON so callers switch to UNKNOWN gray (never fabricates rain).
 */
export async function fetchLiveRainStatus(
  center: LatLng,
  signal?: AbortSignal,
  scopeLabel = 'tâm tỉnh'
): Promise<RainAlertState> {
  const snappedCenter = snapToRainGrid(center.lat, center.lng);

  const sampleCoords = [
    {
      label: scopeLabel,
      directionLabel: 'Tại khu vực',
      lat: snappedCenter.lat,
      lng: snappedCenter.lng,
      latStr: snappedCenter.latStr,
      lngStr: snappedCenter.lngStr,
      distKm: 0,
    },
    ...DIRECTION_VI.map((d) => {
      const raw = destinationPoint({ lat: snappedCenter.lat, lng: snappedCenter.lng }, d.bearing, 14_000);
      const sp = snapToRainGrid(raw.lat, raw.lng);
      return {
        label: `Lân cận phía ${d.label}`,
        directionLabel: d.label,
        lat: sp.lat,
        lng: sp.lng,
        latStr: sp.latStr,
        lngStr: sp.lngStr,
        distKm: 14,
      };
    }),
  ];

  const lats = sampleCoords.map((c) => c.latStr).join(',');
  const lngs = sampleCoords.map((c) => c.lngStr).join(',');
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}&current=precipitation,rain,temperature_2m,weather_code&timezone=Asia%2FHo_Chi_Minh`;

  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const raw = await res.json();
  const list = Array.isArray(raw) ? raw : [raw];
  if (list.length < sampleCoords.length) {
    throw new Error('Dữ liệu thời tiết thiếu điểm lân cận');
  }

  const getRain = (item: any): number => {
    const cur = item?.current;
    if (!cur || (typeof cur.rain !== 'number' && typeof cur.precipitation !== 'number')) {
      throw new Error('Dữ liệu thời tiết thiếu trường mưa');
    }
    const r = typeof cur.rain === 'number' ? cur.rain : cur.precipitation;
    if (!Number.isFinite(r)) throw new Error('Số lượng mưa không hợp lệ');
    return Math.max(0, r);
  };

  const localItem = list[0];
  const localRainMmH = getRain(localItem);
  const temperatureC =
    typeof localItem?.current?.temperature_2m === 'number' && Number.isFinite(localItem.current.temperature_2m)
      ? localItem.current.temperature_2m
      : null;

  const nearbyPoints: WeatherPointReading[] = sampleCoords.slice(1).map((coord, idx) => {
    const item = list[idx + 1];
    return {
      label: coord.label,
      directionLabel: coord.directionLabel,
      lat: coord.lat,
      lng: coord.lng,
      rainMmH: getRain(item),
      weatherCode: typeof item?.current?.weather_code === 'number' ? item.current.weather_code : null,
      distanceKm: coord.distKm,
    };
  });

  return evaluateRainAlert(localRainMmH, nearbyPoints, 'live', temperatureC, Date.now(), scopeLabel);
}

export interface SlipRiskInput {
  baseRisk: number; // 0..1 illustrative factor
  rainLevel: RainLevel;
  slopeDeg: number; // PHONE tilt magnitude (NOT terrain slope!)
  accelerationPeak: number;
  distanceToZoneM: number | null;
  insideZone: boolean;
}

export function computeSlipRisk(input: SlipRiskInput): SlipRiskAssessment {
  const reasons: string[] = [];
  let score = Math.round(Math.max(0, Math.min(1, input.baseRisk)) * 28);

  if (input.rainLevel === 'UNKNOWN') {
    reasons.push('Chưa đủ dữ liệu mưa để ước tính phần mưa');
  } else if (input.rainLevel === 'HEAVY_LOCAL_RAIN') {
    score += 36;
    reasons.push('Mô hình mưa lớn có thể làm đường & đất trơn hơn');
  } else if (input.rainLevel === 'LOCAL_RAIN') {
    score += 24;
    reasons.push('Mô hình có mưa tại khu vực làm đất ẩm hơn');
  } else if (input.rainLevel === 'NEARBY_RAIN') {
    score += 12;
    reasons.push('Mô hình ghi nhận mưa ở khu vực lân cận');
  }

  if (input.slopeDeg >= 25) {
    score += 22;
    reasons.push(`Độ nghiêng máy ~${Math.round(input.slopeDeg)}° (không phải độ dốc mặt đường)`);
  } else if (input.slopeDeg >= 12) {
    score += 12;
    reasons.push(`Độ nghiêng máy ~${Math.round(input.slopeDeg)}° (không phải độ dốc mặt đường)`);
  }

  if (input.accelerationPeak >= 4.5) {
    score += 12;
    reasons.push('Cảm biến ghi nhận rung lắc thiết bị bất thường');
  }

  if (input.insideZone) {
    score += 22;
    reasons.push('Đang nằm trong vùng mô phỏng sạt lở/trơn trượt');
  } else if (input.distanceToZoneM !== null && input.distanceToZoneM <= 500) {
    score += 16;
    reasons.push('Ở sát mép vùng mô phỏng (< 500 m)');
  } else if (input.distanceToZoneM !== null && input.distanceToZoneM <= 1200) {
    score += 8;
    reasons.push('Đang tiến gần vùng mô phỏng trơn trượt');
  }

  const clamped = Math.max(0, Math.min(100, score));
  let level: SlipRiskLevel = 'LOW';
  let label = 'Chưa thấy dấu hiệu cao (không kết luận an toàn)';
  let advice = 'Điểm minh họa do đội tự đặt — CHƯA ĐO, không phải xác suất trơn trượt. Luôn quan sát mặt đường.';

  if (clamped >= 75) {
    level = 'CRITICAL';
    label = 'Rất cao (minh họa) — Dừng lại';
    advice = 'Điểm minh họa rất cao: luyện tập dừng qua đoạn dốc hoặc mép bờ, tìm nơi chờ cao ráo và báo người lớn.';
  } else if (clamped >= 52) {
    level = 'HIGH';
    label = 'Cao (minh họa) — Cảnh giác';
    advice = 'Điểm minh họa cao: giảm tốc độ, tránh mép bờ sông/kênh và ưu tiên tuyến đường bằng phẳng.';
  } else if (clamped >= 30) {
    level = 'MEDIUM';
    label = 'Trung bình (minh họa) — Cẩn trọng';
    advice = 'Chú ý vũng nước, bùn non hoặc rêu bám mặt đường; cầm chắc tay lái và bước chậm.';
  }

  return { level, score: clamped, label, reasons, advice };
}

export interface RankedLandmark {
  landmark: SafeLandmark;
  distanceM: number;
  bearingDeg: number | null;
  compassText: string;
}

export function bearingToCompassVi(deg: number | null): string {
  if (deg === null || !Number.isFinite(deg)) return '—';
  const dirs = ['Bắc', 'Đông Bắc', 'Đông', 'Đông Nam', 'Nam', 'Tây Nam', 'Tây', 'Tây Bắc'];
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return dirs[idx];
}

export function findNearestSafeLandmarks(pos: LatLng, landmarks: SafeLandmark[]): RankedLandmark[] {
  return landmarks
    .map((lm) => {
      const target = { lat: lm.coords[0], lng: lm.coords[1] };
      const dist = haversineM(pos, target) ?? Infinity;
      const br = bearingDeg(pos, target);
      return {
        landmark: lm,
        distanceM: dist,
        bearingDeg: br,
        compassText: bearingToCompassVi(br),
      };
    })
    .sort((a, b) => a.distanceM - b.distanceM);
}

export function scoreAssignment(
  questions: AssignmentQuestion[],
  selectedAnswers: Array<number | null>,
  selectedWhyAnswers?: Array<number | null>
): {
  score: number;
  total: number;
  points: number;
  maxPoints: number;
  stars: number;
  passed: boolean;
  allAnswered: boolean;
  whyCorrectCount: number;
} {
  const total = questions.length;
  let score = 0;
  let answered = 0;
  let points = 0;
  let whyCorrectCount = 0;

  questions.forEach((q, idx) => {
    const choice = selectedAnswers[idx];
    const whyChoice = selectedWhyAnswers ? selectedWhyAnswers[idx] : q.correctWhyIndex;
    if (choice !== null && choice !== undefined && choice >= 0) {
      answered += 1;
      const actionOk = choice === q.correctIndex;
      const whyOk = whyChoice === q.correctWhyIndex;
      if (actionOk) {
        score += 1;
        points += whyOk ? 100 : 50; // Two-tier: right action + wrong reason = half points
        if (whyOk) whyCorrectCount += 1;
      }
    }
  });

  const maxPoints = total * 100;
  const ratio = maxPoints > 0 ? points / maxPoints : 0;
  const stars = ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : ratio >= 0.3 ? 1 : 0;

  return {
    score,
    total,
    points,
    maxPoints,
    stars,
    allAnswered: answered === total && total > 0,
    passed: total > 0 && score >= Math.ceil(total * 0.75),
    whyCorrectCount,
  };
}

/** Deterministic option shuffle order for a given attempt seed (so retries don't memorize positions). */
export function buildShuffledOrder(length: number, seed: number): number[] {
  const arr = Array.from({ length }, (_, i) => i);
  let s = Math.abs(seed * 9301 + 49297) % 233280;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Pure honesty validator for educational assignments & illustrative landmarks (LỆNH 03 & LỆNH 15).
 * Ensures no unsourced digits/dates slip into illustrative notes and no forbidden safety claims exist.
 */
export function validateContentHonesty(
  assignments: EducationalAssignment[],
  landmarks: SafeLandmark[]
): string[] {
  const errors: string[] = [];
  const requiredPacketFields = [
    'claim',
    'sourceOrg',
    'sourceTitle',
    'publishedAt',
    'accessedAt',
    'scope',
    'urlOrDocNo',
    'reviewer',
    'reviewedAt',
  ] as const;

  for (const a of assignments) {
    const hasDigitOrDate = /\d/.test(a.realEventNote) || /\d{1,2}\/\d{1,2}\/\d{4}/.test(a.realEventNote);
    if (hasDigitOrDate) {
      if (!a.sourcePacket) {
        errors.push(`[${a.id}] realEventNote có số/ngày nhưng thiếu gói nguồn sourcePacket`);
      } else {
        for (const f of requiredPacketFields) {
          if (!a.sourcePacket[f]?.trim()) {
            errors.push(`[${a.id}] sourcePacket thiếu trường ${f}`);
          }
        }
      }
    }

    if (a.questions.length < 4) {
      errors.push(`[${a.id}] Cần ít nhất 4 câu hỏi đánh đổi hai tầng`);
    }

    for (const q of a.questions) {
      if (q.visualOptions.length !== 4) {
        errors.push(`[${q.id}] Phải có đúng 4 phương án hình ảnh`);
      } else {
        const lens = q.visualOptions.map((o) => o.label.trim().length);
        const minL = Math.min(...lens);
        const maxL = Math.max(...lens);
        if (minL > 0 && (maxL - minL) / minL > 0.35) {
          errors.push(`[${q.id}] Độ dài nhãn phương án chênh lệch quá lớn (${minL}..${maxL})`);
        }
      }
      if (q.whyOptions.length !== 4) {
        errors.push(`[${q.id}] Phải có đúng 4 phương án vì-sao`);
      }
    }
  }

  for (const lm of landmarks) {
    const lower = lm.roleNote.toLowerCase();
    if (lower.includes('cao hơn báo động') || lower.includes('điểm tập kết an toàn')) {
      errors.push(`[${lm.id}] roleNote chứa khẳng định chưa kiểm chứng`);
    }
    if (!lm.source.toLowerCase().includes('minh họa')) {
      errors.push(`[${lm.id}] source của điểm dự phòng phải ghi rõ MINH HỌA`);
    }
  }

  return errors;
}
