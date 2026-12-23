import type {
  AssignmentQuestion,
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

export const RAIN_LEVEL_COPY: Record<RainLevel, { shortLabel: string; icon: string }> = {
  CLEAR: { shortLabel: 'Tạnh ráo', icon: '☀' },
  NEARBY_RAIN: { shortLabel: 'Mưa ở khu vực lân cận', icon: '🌦' },
  LOCAL_RAIN: { shortLabel: 'Đang có mưa tại khu vực', icon: '🌧' },
  HEAVY_LOCAL_RAIN: { shortLabel: 'Mưa lớn tại khu vực', icon: '⛈' },
};

export function evaluateRainAlert(
  localRainMmH: number,
  nearbyPoints: WeatherPointReading[],
  source: RainAlertState['source'],
  temperatureC: number | null = null,
  updatedAtMs: number | null = Date.now()
): RainAlertState {
  const safeLocal = Number.isFinite(localRainMmH) ? Math.max(0, localRainMmH) : 0;
  let maxNearby: WeatherPointReading | null = null;
  for (const pt of nearbyPoints) {
    if (!maxNearby || pt.rainMmH > maxNearby.rainMmH) {
      maxNearby = pt;
    }
  }
  const nearbyMaxMmH = maxNearby ? Math.max(0, maxNearby.rainMmH) : 0;

  let level: RainLevel = 'CLEAR';
  let headline = 'Khu vực hiện tại và vùng lân cận chưa ghi nhận mưa.';
  let advice = 'Vẫn giữ khoảng cách an toàn gần bờ sông, chân dốc và theo dõi khi thời tiết thay đổi.';

  if (safeLocal >= 7.5) {
    level = 'HEAVY_LOCAL_RAIN';
    headline = `Cảnh báo mưa lớn tại khu vực (~${safeLocal.toFixed(1).replace('.', ',')} mm/giờ)`;
    advice = 'Nguy cơ sạt lở đất đá và trơn trượt tăng rất cao! Dừng di chuyển qua dốc/bờ sông, vào điểm trú an toàn và báo người lớn.';
  } else if (safeLocal >= 0.2) {
    level = 'LOCAL_RAIN';
    headline = `Cảnh báo đang có mưa tại khu vực (~${safeLocal.toFixed(1).replace('.', ',')} mm/giờ)`;
    advice = 'Mặt đường ướt và đất bắt đầu mềm. Đi chậm, tránh mép bờ sông/kênh và chân taluy dễ trơn trượt.';
  } else if (nearbyMaxMmH >= 0.2 && maxNearby) {
    level = 'NEARBY_RAIN';
    headline = `Cảnh báo có mưa ở khu vực lân cận (${maxNearby.directionLabel}, cách ~${Math.round(maxNearby.distanceKm)} km)`;
    advice = `Mưa ở phía ${maxNearby.directionLabel} (~${nearbyMaxMmH.toFixed(1).replace('.', ',')} mm/giờ) có thể tràn về hoặc gây nước dâng/dốc trơn. Chuẩn bị lộ trình dự phòng ngay.`;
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
  };
}

export function buildSimulatedRainState(mode: Exclude<RainMode, 'live'>, center: LatLng): RainAlertState {
  const mkPt = (dir: { label: string; bearing: number }, rainMmH: number): WeatherPointReading => {
    const distKm = 14;
    const p = destinationPoint(center, dir.bearing, distKm * 1000);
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
    return evaluateRainAlert(12.5, nearby, 'simulated', 24);
  }
  if (mode === 'sim-local-rain') {
    const nearby = DIRECTION_VI.map((d, i) => mkPt(d, i === 1 ? 3.2 : 1.0));
    return evaluateRainAlert(3.8, nearby, 'simulated', 26);
  }
  if (mode === 'sim-nearby-rain') {
    const nearby = DIRECTION_VI.map((d, i) => mkPt(d, i === 0 ? 5.6 : i === 1 ? 1.8 : 0));
    return evaluateRainAlert(0, nearby, 'simulated', 28);
  }
  const nearby = DIRECTION_VI.map((d) => mkPt(d, 0));
  return evaluateRainAlert(0, nearby, 'simulated', 30);
}

/**
 * Fetch real-time precipitation for the student's current location + 4 surrounding points (~14 km away)
 * using Open-Meteo (no API key required). Falls back gracefully when offline or rate-limited.
 */
export async function fetchLiveRainStatus(center: LatLng, signal?: AbortSignal): Promise<RainAlertState> {
  const sampleCoords: Array<{ label: string; directionLabel: string; lat: number; lng: number; distKm: number }> = [
    { label: 'Vị trí hiện tại', directionLabel: 'Tại chỗ', lat: center.lat, lng: center.lng, distKm: 0 },
    ...DIRECTION_VI.map((d) => {
      const p = destinationPoint(center, d.bearing, 14_000);
      return { label: `Lân cận phía ${d.label}`, directionLabel: d.label, lat: p.lat, lng: p.lng, distKm: 14 };
    }),
  ];

  const lats = sampleCoords.map((c) => c.lat.toFixed(4)).join(',');
  const lngs = sampleCoords.map((c) => c.lng.toFixed(4)).join(',');
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}&current=precipitation,rain,temperature_2m,weather_code&timezone=Asia%2FHo_Chi_Minh`;

  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const raw = await res.json();
  const list = Array.isArray(raw) ? raw : [raw];

  const getRain = (item: any): number => {
    const r = item?.current?.rain ?? item?.current?.precipitation ?? 0;
    return typeof r === 'number' && Number.isFinite(r) ? Math.max(0, r) : 0;
  };

  const localItem = list[0];
  const localRainMmH = getRain(localItem);
  const temperatureC =
    typeof localItem?.current?.temperature_2m === 'number' ? localItem.current.temperature_2m : null;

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

  return evaluateRainAlert(localRainMmH, nearbyPoints, 'live', temperatureC, Date.now());
}

export interface SlipRiskInput {
  baseRisk: number; // 0..1 from zone
  rainLevel: RainLevel;
  slopeDeg: number; // from device tilt sensor or simulated slope
  accelerationPeak: number; // m/s^2 shake / stumble
  distanceToZoneM: number | null;
  insideZone: boolean;
}

export function computeSlipRisk(input: SlipRiskInput): SlipRiskAssessment {
  const reasons: string[] = [];
  let score = Math.round(Math.max(0, Math.min(1, input.baseRisk)) * 28);

  if (input.rainLevel === 'HEAVY_LOCAL_RAIN') {
    score += 36;
    reasons.push('Mưa lớn tại khu vực làm mặt đường & đất rất trơn');
  } else if (input.rainLevel === 'LOCAL_RAIN') {
    score += 24;
    reasons.push('Đang có mưa tại khu vực làm đất ẩm, tăng ma sát kém');
  } else if (input.rainLevel === 'NEARBY_RAIN') {
    score += 12;
    reasons.push('Mưa ở khu vực lân cận có thể tràn tới');
  }

  if (input.slopeDeg >= 25) {
    score += 22;
    reasons.push(`Cảm biến đo độ nghiêng/dốc cao (~${Math.round(input.slopeDeg)}°)`);
  } else if (input.slopeDeg >= 12) {
    score += 12;
    reasons.push(`Cảm biến phát hiện mặt phẳng nghiêng (~${Math.round(input.slopeDeg)}°)`);
  }

  if (input.accelerationPeak >= 4.5) {
    score += 12;
    reasons.push('Cảm biến ghi nhận rung lắc/di chuyển nhanh bất thường');
  }

  if (input.insideZone) {
    score += 22;
    reasons.push('Đang nằm trong vùng có nguy cơ sạt lở/trơn trượt');
  } else if (input.distanceToZoneM !== null && input.distanceToZoneM <= 500) {
    score += 16;
    reasons.push('Ở sát mép vùng nguy cơ (< 500 m)');
  } else if (input.distanceToZoneM !== null && input.distanceToZoneM <= 1200) {
    score += 8;
    reasons.push('Đang tiến gần vùng có nguy cơ trơn trượt');
  }

  const clamped = Math.max(0, Math.min(100, score));
  let level: SlipRiskLevel = 'LOW';
  let label = 'Thấp';
  let advice = 'Giữ bước đi vững vàng và quan sát mặt đường phía trước.';

  if (clamped >= 75) {
    level = 'CRITICAL';
    label = 'Rất cao — Dừng lại';
    advice = 'Nguy cơ trượt ngã/sạt lở rất cao! Dừng di chuyển qua đoạn dốc hoặc mép bờ ngay, rẽ vào nơi an toàn.';
  } else if (clamped >= 52) {
    level = 'HIGH';
    label = 'Cao — Cảnh giác';
    advice = 'Giảm tốc độ, tránh bám mép bờ sông/kênh và ưu tiên tuyến đường bằng phẳng, cao ráo.';
  } else if (clamped >= 30) {
    level = 'MEDIUM';
    label = 'Trung bình — Cẩn trọng';
    advice = 'Chú ý vũng nước, bùn non hoặc rêu bám mặt đường; cầm chắc tay lái/bước chậm.';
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
  selectedAnswers: Array<number | null>
): { score: number; total: number; passed: boolean; allAnswered: boolean } {
  const total = questions.length;
  let score = 0;
  let answered = 0;
  questions.forEach((q, idx) => {
    const choice = selectedAnswers[idx];
    if (choice !== null && choice !== undefined) {
      answered += 1;
      if (choice === q.correctIndex) score += 1;
    }
  });
  return {
    score,
    total,
    allAnswered: answered === total && total > 0,
    passed: total > 0 && score >= Math.ceil(total * 0.67),
  };
}
