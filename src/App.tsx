import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  ExternalLink,
  Gamepad2,
  Leaf,
  Send,
  Smartphone,
  Volume2,
  VolumeX,
  WifiOff,
} from 'lucide-react';
import {
  AlertPanel,
  CollapsedAlertSummary,
  MobileBottomSheet,
  VibrationToggle,
  type SheetDetent,
} from './components/AlertPanel';
import { FamilyCard } from './components/FamilyCard';
import { GpsConsentModal } from './components/GpsConsentModal';
import { GreenMapLogo } from './components/GreenMapLogo';
import { MapErrorBoundary } from './components/MapErrorBoundary';
import {
  PredictionGate,
  type LockedPrediction,
  type PredictionOutcomeSnapshot,
} from './components/PredictionGate';
import { LessonStepStrip, type LessonStep } from './components/LessonStepStrip';
import { ProvinceMap, type TileStatus } from './components/ProvinceMap';
import { ProvincePicker } from './components/ProvincePicker';
import { RainAlertBanner } from './components/RainAlertBanner';
import { RiskLayer } from './components/RiskLayer';
import { RiskZoneList } from './components/RiskZoneList';
import { SafeLandmarksLayer } from './components/SafeLandmarksLayer';
import { SafetyBanner } from './components/SafetyBanner';
import { SimulationControls } from './components/SimulationControls';
import { SlipSensorCard } from './components/SlipSensorCard';
import { StudentMarker } from './components/StudentMarker';
import { lessonById, lessonsByProvince } from './game/gameData';
import { loadProgress, recordResult, saveProgress, type GameProgress } from './game/progress';
import type { GameResult } from './game/gameTypes';
import {
  getProvinceAssignments,
  getProvinceSafeLandmarks,
  getProvinceZones,
  PROVINCE_BY_ID,
} from './data/greenmapData';
import { useAlertEngine } from './hooks/useAlertEngine';
import { useDeviceSensors, useVibrationPreference } from './hooks/useDeviceSensors';
import { useGeolocation } from './hooks/useGeolocation';
import { useRainMonitor } from './hooks/useRainMonitor';
import { useSimulation } from './hooks/useSimulation';
import { LEVEL_RANK } from './lib/alertEngine';
import {
  DIRECTION_CHIPS,
  getDistanceBandChip,
  LEVEL_CHIP_COPY,
} from './lib/copyAndBudget';
import {
  playWarningChime,
  stopVibration,
  triggerAlertVibration,
} from './lib/audioAlert';
import { computeSlipRisk } from './lib/weatherAndRisk';
import type {
  AssignmentProgress,
  EducationalAssignment,
  OpenProvinceId,
  PositionMode,
  RainAlertState,
} from './types';

const PROGRESS_STORAGE_KEY = 'greenmap_assignment_progress_v1';

// Phiên bản hiển thị cho người dùng — giữ khớp "version" trong package.json.
const APP_VERSION = '0.3.1';

// Tải lười (lazy) các phần nặng/ít mở để gói đầu nhẹ hơn, nhất là máy yếu:
// game tình huống, Góc giáo viên và demo 3D chỉ tải khi thật sự mở.
const AssignmentModal = lazy(() =>
  import('./components/AssignmentModal').then((m) => ({ default: m.AssignmentModal }))
);
const TeacherGuideModal = lazy(() =>
  import('./components/TeacherGuideModal').then((m) => ({ default: m.TeacherGuideModal }))
);
const ThreeGhostDemo = lazy(() =>
  import('./components/ThreeGhostDemo').then((m) => ({ default: m.ThreeGhostDemo }))
);
// Game hóa 10 bài học tải lười: chỉ tải khi bấm tỉnh vào hub, gói đầu nhẹ.
const LessonHub = lazy(() =>
  import('./game/components/LessonHub').then((m) => ({ default: m.LessonHub }))
);
const GameShell = lazy(() =>
  import('./game/components/GameShell').then((m) => ({ default: m.GameShell }))
);

function LazyLoadingNote({ label }: { label: string }) {
  return (
    <div
      role="status"
      className="rounded-2xl border border-slate-300 bg-slate-100 p-4 text-sm font-semibold text-slate-800"
    >
      Đang tải {label}…
    </div>
  );
}

function loadAssignmentProgress(): Record<string, AssignmentProgress> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, AssignmentProgress>;
    // One-time migration: sentAtMs -> markedAtMs
    const migrated: Record<string, AssignmentProgress> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (!v || typeof v !== 'object') continue;
      migrated[k] = {
        ...v,
        markedAtMs: v.markedAtMs ?? v.sentAtMs,
        sentAtMs: undefined,
      };
    }
    return migrated;
  } catch {
    return {};
  }
}

/**
 * Cổng máy yếu/mạng yếu (VIỆC 7.1): saveData, mạng 2G, CPU/RAM rất thấp.
 * Chỉ tắt hiệu ứng nặng (demo 3D, animation, blur, font CDN) — logic
 * cảnh báo/GPS/mô phỏng giữ nguyên. Người dùng ghi đè bằng nút Tiết kiệm.
 */
function detectLowPower(): boolean {
  if (typeof navigator === 'undefined') return false;
  const conn = (navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
    deviceMemory?: number;
  }).connection;
  if (conn?.saveData) return true;
  if (conn?.effectiveType === '2g' || conn?.effectiveType === 'slow-2g') return true;
  const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (typeof deviceMemory === 'number' && deviceMemory <= 2) return true;
  if (typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2) {
    return true;
  }
  return false;
}

// Liên kết sâu cho giáo viên/chụp kiểm định: ?hub=lang-son mở hub bài học,
// ?game=ls-mua-lu mở thẳng một bài. Không chứa dữ liệu học sinh.
function initialGameView(): { provinceId: OpenProvinceId | null; lessonId: string | null } {
  if (typeof window === 'undefined') return { provinceId: null, lessonId: null };
  try {
    const params = new URLSearchParams(window.location.search);
    const game = params.get('game');
    if (game) {
      const lesson = lessonById(game);
      if (lesson) return { provinceId: lesson.provinceId, lessonId: lesson.id };
    }
    const hub = params.get('hub');
    if (hub === 'lang-son' || hub === 'can-tho' || hub === 'an-giang') {
      return { provinceId: hub, lessonId: null };
    }
  } catch { /* bỏ qua tham số hỏng */ }
  return { provinceId: null, lessonId: null };
}

export default function App() {
  const [selectedProvinceId, setSelectedProvinceId] = useState<OpenProvinceId | null>(null);
  // Game hóa 10 bài học: bấm tỉnh -> hub bài học trước; trong hub có nút
  // sang bản đồ mô phỏng hiện tại (selectedProvinceId) và quay lại chọn tỉnh.
  const [gameView, setGameView] = useState(initialGameView);
  const [gameProgress, setGameProgress] = useState<GameProgress>(() => loadProgress());
  const [positionMode, setPositionMode] = useState<PositionMode>('none');
  const [studentOptIn, setStudentOptIn] = useState(false);
  const [familyOptIn, setFamilyOptIn] = useState(false);
  const [gpsConsentOpen, setGpsConsentOpen] = useState(false);
  const [activeAssignment, setActiveAssignment] = useState<EducationalAssignment | null>(null);
  const [assignmentProgress, setAssignmentProgress] = useState<Record<string, AssignmentProgress>>(
    () => loadAssignmentProgress()
  );
  // Audio OFF by default (LỆNH 10); vibration ON where supported
  const [muted, setMuted] = useState(true);
  // Rung: một nguồn sự thật dùng chung với VibrationToggle trong
  // AlertPanel/SimulationControls (useVibrationPreference), không state riêng.
  const { vibrationEnabled, vibrationSupported, toggleVibration } = useVibrationPreference();
  // Privacy gate: weather near-me opt-in is OFF by default and locked during real GPS
  const [rainNearMeOptIn, setRainNearMeOptIn] = useState(false);
  const [sentToast, setSentToast] = useState<string | null>(null);
  const [teacherGuideOpen, setTeacherGuideOpen] = useState(false);
  const [lockedPrediction, setLockedPrediction] = useState<LockedPrediction | null>(null);
  // Tăng mỗi lượt mới để PredictionGate remount: xóa bản nháp lựa chọn/lý do
  // của lượt trước, lượt mới không chọn sẵn đáp án cũ.
  const [roundId, setRoundId] = useState(0);
  // Ảnh chụp kết quả đã chốt của lượt này (PredictionGate chốt, App giữ):
  // có snapshot thì mở đóng băng tham số kịch bản, kết quả đối chiếu vẫn
  // đóng băng trong snapshot. Lượt mới/đổi tỉnh xóa snapshot cùng dự đoán.
  const [outcomeSnapshot, setOutcomeSnapshot] =
    useState<PredictionOutcomeSnapshot | null>(null);
  const predictionLocked = lockedPrediction !== null;
  // Đóng băng tham số kịch bản từ lúc khóa dự đoán tới khi chốt kết quả.
  const scenarioFrozen = predictionLocked && !outcomeSnapshot;
  const [sheetDetent, setSheetDetent] = useState<SheetDetent>('collapsed');
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true
  );
  // VIỆC 6: dải bước 1-5 trong shell; VIỆC 7: offline + máy yếu/saveData
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [tileDegraded, setTileDegraded] = useState(false);
  const [autoLowPower, setAutoLowPower] = useState<boolean>(() => detectLowPower());
  const [lowPowerOverride, setLowPowerOverride] = useState<boolean | null>(null);
  const lowPower = lowPowerOverride ?? autoLowPower;
  const [zoneViewed, setZoneViewed] = useState(false);
  const [activeStep, setActiveStep] = useState<LessonStep | null>(null);
  const [pickerStepHint, setPickerStepHint] = useState<string | null>(null);
  const shellRef = useRef<HTMLElement | null>(null);
  // Tỉnh mở gần nhất: quay về picker rồi chọn LẠI cùng tỉnh thì giữ dự đoán
  // đã khóa (selectedProvinceId lúc đó là null nên không so với nó được).
  const lastProvinceIdRef = useRef<OpenProvinceId | null>(null);
  // Sheet mới (MobileBottomSheet) tự giữ DOM cuộn bên trong; App chỉ nhớ
  // vị trí cuộn để khôi phục khi xoay qua breakpoint desktop/mobile.
  const sheetScrollTopRef = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const conn = (navigator as Navigator & {
      connection?: EventTarget & { saveData?: boolean; effectiveType?: string };
    }).connection;
    if (!conn?.addEventListener) return;
    const onChange = () => setAutoLowPower(detectLowPower());
    conn.addEventListener('change', onChange);
    return () => conn.removeEventListener('change', onChange);
  }, []);

  const selectedProvince = selectedProvinceId ? PROVINCE_BY_ID[selectedProvinceId] : null;
  const accent = selectedProvince?.theme?.accent ?? '#0f766e';

  const zoneBundle = useMemo(() => {
    if (!selectedProvinceId) {
      return { all: [], validActive: [], invalidOrExpired: [], hazardZones: [] };
    }
    return getProvinceZones(selectedProvinceId);
  }, [selectedProvinceId]);

  const safeLandmarks = useMemo(
    () => (selectedProvinceId ? getProvinceSafeLandmarks(selectedProvinceId) : []),
    [selectedProvinceId]
  );

  const provinceAssignments = useMemo(
    () => (selectedProvinceId ? getProvinceAssignments(selectedProvinceId) : []),
    [selectedProvinceId]
  );

  const [latestAcknowledged, setLatestAcknowledged] = useState(false);
  const optInState = useMemo(
    () => ({
      familyOptInStudent: studentOptIn,
      familyOptInFamily: familyOptIn,
      familyAcknowledged: latestAcknowledged,
    }),
    [studentOptIn, familyOptIn, latestAcknowledged]
  );

  const {
    alert,
    currentFix,
    familyEvents,
    handleSample,
    resetAll,
    clearFamilyEvents,
    acknowledgeEvent,
  } = useAlertEngine({
    zones: zoneBundle.hazardZones,
    optIn: optInState,
    isTracking: positionMode !== 'none',
  });

  useEffect(() => {
    setLatestAcknowledged(familyEvents[0]?.acknowledged === true);
  }, [familyEvents]);

  const gps = useGeolocation({ onSample: handleSample });
  const sim = useSimulation({ provinceId: selectedProvinceId, onSample: handleSample });
  const sensors = useDeviceSensors();

  const isRealGpsActive = positionMode === 'gps';

  // Fixed province center by default; coarse snapped student pos only when opt-in ON and NOT real GPS
  const rainCenter = useMemo(() => {
    if (rainNearMeOptIn && !isRealGpsActive && currentFix?.pos) {
      return currentFix.pos;
    }
    if (selectedProvince?.center) {
      return { lat: selectedProvince.center[0], lng: selectedProvince.center[1] };
    }
    return null;
  }, [rainNearMeOptIn, isRealGpsActive, currentFix?.pos?.lat, currentFix?.pos?.lng, selectedProvince?.center]);

  const rainScopeLabel =
    rainNearMeOptIn && !isRealGpsActive && currentFix?.pos
      ? 'lưới ~5 km quanh điểm mô phỏng'
      : selectedProvince
        ? `tâm tỉnh ${selectedProvince.name} (lưới ~5 km)`
        : 'tâm tỉnh';

  const { rainMode, setRainMode, rainState, refresh: refreshRain } = useRainMonitor(rainCenter, rainScopeLabel);

  // Mất mạng: mưa "live" cũ chuyển xám Thiếu dữ liệu, xóa mọi số mưa —
  // không bịa mưa, không hiện như an toàn (VIỆC 7.2). Mưa MÔ PHỎNG do
  // giáo viên chủ động chọn vẫn giữ, vì đã ghi rõ là mô phỏng.
  const displayRainState: RainAlertState = useMemo(() => {
    if (isOnline || rainState.source !== 'live') return rainState;
    return {
      ...rainState,
      level: 'UNKNOWN',
      source: 'unavailable',
      loading: false,
      error: 'Mất mạng — chưa lấy được dữ liệu mưa.',
      localRainMmH: null,
      nearbyMaxMmH: null,
      nearbyDirection: null,
      nearbyPoints: [],
      temperatureC: null,
      headline: 'Thiếu dữ liệu mưa (mất mạng)',
      advice:
        'Chưa rõ không có nghĩa là an toàn. Đang xem sơ đồ và danh sách vùng mô phỏng; nghe bản tin chính thức.',
      updatedAtMs: null,
    };
  }, [isOnline, rainState]);

  // Online/offline toàn cục: mạng trở lại tự làm mới mưa, giữ nguyên
  // tỉnh/dự đoán/mức cảnh báo đang giữ (không tải lại trang).
  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      refreshRain();
    };
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    setIsOnline(navigator.onLine);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [refreshRain]);

  const nearestRiskMeta = useMemo(() => {
    if (alert.zone) {
      return zoneBundle.all.find((z) => z.id === alert.zone!.id) ?? null;
    }
    return zoneBundle.all.find((z) => z.isRecurring) ?? zoneBundle.all[0] ?? null;
  }, [alert.zone, zoneBundle.all]);

  const slipRisk = useMemo(
    () =>
      computeSlipRisk({
        baseRisk: nearestRiskMeta?.slipRiskBase ?? 0.55,
        rainLevel: displayRainState.level,
        slopeDeg: sensors.sensor.slopeDeg,
        accelerationPeak: sensors.sensor.accelerationPeak,
        distanceToZoneM: alert.distanceM,
        insideZone: alert.inside,
      }),
    [
      nearestRiskMeta?.slipRiskBase,
      displayRainState.level,
      sensors.sensor.slopeDeg,
      sensors.sensor.accelerationPeak,
      alert.distanceM,
      alert.inside,
    ]
  );

  // Persist ONLY educational assignment progress (never GPS location)
  useEffect(() => {
    try {
      window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(assignmentProgress));
    } catch {
      // Ignore quota issues
    }
  }, [assignmentProgress]);

  // Procedural Web Audio + Vibration on hazard escalation (with cooldowns)
  const prevAlertRef = useRef(alert.level);
  const lastStrongVibRef = useRef(0);
  const lastDangerVibRef = useRef(0);

  useEffect(() => {
    const prev = prevAlertRef.current;
    const cur = alert.level;
    prevAlertRef.current = cur;

    if (cur === prev) return;

    const escalated = LEVEL_RANK[cur] > LEVEL_RANK[prev];
    if (!escalated) {
      stopVibration();
      return;
    }

    const now = Date.now();
    if (!muted) {
      if (cur === 'DANGER_STOP' || cur === 'STRONG') {
        playWarningChime('danger');
      } else if (cur === 'WARN') {
        playWarningChime('caution');
      }
    }

    if (vibrationEnabled && vibrationSupported) {
      if (cur === 'DANGER_STOP' && now - lastDangerVibRef.current >= 30_000) {
        lastDangerVibRef.current = now;
        triggerAlertVibration(cur, true);
      } else if (cur === 'STRONG' && now - lastStrongVibRef.current >= 60_000) {
        lastStrongVibRef.current = now;
        triggerAlertVibration(cur, true);
      } else if (cur === 'WARN') {
        triggerAlertVibration(cur, true);
      }
    }
  }, [alert.level, muted, vibrationEnabled, vibrationSupported]);

  // Only chime rain on LIVE escalation (never on simulated or unavailable)
  const prevRainRef = useRef(rainState.level);
  useEffect(() => {
    if (
      !muted &&
      rainState.source === 'live' &&
      rainState.level !== prevRainRef.current &&
      rainState.level !== 'CLEAR' &&
      rainState.level !== 'UNKNOWN'
    ) {
      playWarningChime('rain');
    }
    prevRainRef.current = rainState.level;
  }, [rainState.level, rainState.source, muted]);

  // Pause automated 2-min demo once it reaches STRONG
  useEffect(() => {
    if (sim.demoAutoActive && alert.level === 'STRONG') {
      sim.pauseForDemoTarget();
    }
  }, [sim, alert.level]);

  const stopAll = useCallback(() => {
    gps.stop();
    sim.stop();
    sensors.stop();
    stopVibration();
    resetAll();
    setPositionMode('none');
  }, [gps, sim, sensors, resetAll]);

  // Ẩn tab/khóa màn hình: dừng rung và TẠM DỪNG mô phỏng để điểm mô phỏng
  // không tự chạy tiếp khi học sinh không nhìn thấy. SimMover nằm trong
  // useSimulation (ngoài phạm vi sửa lần này) nên App tạm dừng qua
  // sim.togglePause(); quay lại học sinh tự bấm "Tiếp tục", không tự chạy.
  useEffect(() => {
    const pauseWhenHidden = () => {
      stopVibration();
      if (sim.active && !sim.paused) sim.togglePause();
    };
    const onHidden = () => {
      if (document.visibilityState === 'hidden') pauseWhenHidden();
    };
    document.addEventListener('visibilitychange', onHidden);
    window.addEventListener('pagehide', pauseWhenHidden);
    return () => {
      document.removeEventListener('visibilitychange', onHidden);
      window.removeEventListener('pagehide', pauseWhenHidden);
      stopVibration();
    };
  }, [sim.active, sim.paused, sim.togglePause]);

  // Open province directly in OFF mode (NO auto-opening GPS consent modal!)
  const handleOpenProvince = useCallback(
    (id: OpenProvinceId) => {
      const isSameProvinceAsBefore = id === (selectedProvinceId ?? lastProvinceIdRef.current);
      if (!isSameProvinceAsBefore) {
        stopAll();
        clearFamilyEvents();
        setRainNearMeOptIn(false);
        setLockedPrediction(null);
        setOutcomeSnapshot(null);
        setSheetDetent('collapsed');
        setZoneViewed(false);
      }
      lastProvinceIdRef.current = id;
      setActiveStep(null);
      setPickerStepHint(null);
      setSelectedProvinceId(id);
      setGpsConsentOpen(false);
      if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
    },
    [selectedProvinceId, stopAll, clearFamilyEvents]
  );

  const handleBackToPicker = useCallback(() => {
    setGameView({ provinceId: null, lessonId: null });
    stopAll();
    // Dự đoán đã khóa GIỮ NGUYÊN: chọn lại cùng tỉnh là xem tiếp được.
    setActiveStep(1);
    setSelectedProvinceId(null);
    setGpsConsentOpen(false);
    setActiveAssignment(null);
    setSheetDetent('collapsed');
    if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
  }, [stopAll]);

  const handleOpenLessonHub = useCallback((id: OpenProvinceId) => {
    setGameView({ provinceId: id, lessonId: null });
    if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
  }, []);

  const handleGameComplete = useCallback((result: GameResult) => {
    setGameProgress((prev) => {
      const next = recordResult(prev, result, new Date().toISOString());
      saveProgress(next);
      return next;
    });
  }, []);

  // Cổng dự đoán: chưa khóa thì không chạy mô phỏng/demo bằng bất kỳ
  // đường nào (nút trong SimulationControls, CTA sheet thu gọn, modal GPS).
  const guardPredictionLocked = useCallback((): boolean => {
    if (lockedPrediction) return true;
    setActiveStep(3);
    setSheetDetent('half');
    setSentToast('Khóa dự đoán trước khi chạy mô phỏng/demo.');
    window.setTimeout(() => setSentToast(null), 5000);
    return false;
  }, [lockedPrediction]);

  const handleStartSim = useCallback(() => {
    if (!guardPredictionLocked()) return;
    gps.stop();
    resetAll();
    clearFamilyEvents();
    setPositionMode('simulation');
    sim.start();
  }, [guardPredictionLocked, gps, resetAll, clearFamilyEvents, sim]);

  const handleStartDemo2Min = useCallback(() => {
    if (!guardPredictionLocked()) return;
    gps.stop();
    resetAll();
    clearFamilyEvents();
    setPositionMode('simulation');
    sim.startDemo2Min();
  }, [guardPredictionLocked, gps, resetAll, clearFamilyEvents, sim]);

  // Lượt mới CÙNG tỉnh, đồng bộ trong một handler: dừng mọi phiên, xóa
  // mức/thẻ gia đình và xóa dự đoán cùng lúc — không có khoảnh khắc nào
  // cổng mở trong khi đáp án cũ còn hiện để khóa lại theo đáp án.
  const handleResetRound = useCallback(() => {
    stopAll();
    clearFamilyEvents();
    setLockedPrediction(null);
    setOutcomeSnapshot(null);
    setRoundId((r) => r + 1);
    setActiveStep(3);
    setSentToast('Đã bắt đầu lượt mới cùng tỉnh — khóa dự đoán mới trước khi chạy lại.');
    window.setTimeout(() => setSentToast(null), 5000);
  }, [stopAll, clearFamilyEvents]);

  // Nút "Đặt lại" trong SimulationControls: về điểm bắt đầu ĐỒNG THỜI
  // reset engine cảnh báo và xóa thẻ gia đình của lượt chạy cũ — không để
  // mức/thẻ cũ còn hiện trong khi điểm mô phỏng đã về đầu. Dự đoán đã
  // khóa giữ nguyên (cùng một lượt, chạy lại để đối chiếu).
  const handleResetSim = useCallback(() => {
    resetAll();
    clearFamilyEvents();
    sim.resetPosition();
  }, [resetAll, clearFamilyEvents, sim]);

  // GPS thật đang chạy thì mức cảnh báo đang hiện (không giấu vì lý do
  // ngoài đời), nên KHÔNG cho khóa dự đoán trong lúc đó — tránh khóa theo
  // kết quả đã thấy. Muốn khóa thì tắt GPS, khóa trước lượt mô phỏng.
  const handleLockPrediction = useCallback(
    (pred: LockedPrediction) => {
      if (positionMode === 'gps') {
        setSentToast(
          'GPS thật đang chạy nên chưa khóa dự đoán lúc này. Tắt GPS rồi khóa dự đoán trước khi chạy mô phỏng.'
        );
        window.setTimeout(() => setSentToast(null), 5000);
        return;
      }
      setOutcomeSnapshot(null);
      setLockedPrediction(pred);
    },
    [positionMode]
  );

  // Xóa toàn bộ tiến độ bài tập lưu trên máy này (localStorage).
  const handleClearAssignmentProgress = useCallback(() => {
    setAssignmentProgress({});
    try {
      window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
    } catch {
      // Bỏ qua lỗi lưu trữ; state đã trống nên giao diện không còn tiến độ.
    }
  }, []);

  const handleRequestGps = useCallback(() => {
    setGpsConsentOpen(true);
  }, []);

  const handleConfirmBoth = useCallback(() => {
    setGpsConsentOpen(false);
    sim.stop();
    resetAll();
    clearFamilyEvents();
    setRainNearMeOptIn(false); // Lock off near-me rain when real GPS starts
    setPositionMode('gps');
    gps.start();
    void sensors.requestPermission();
  }, [sim, resetAll, clearFamilyEvents, gps, sensors]);

  const handleUseSimulationFromModal = useCallback(() => {
    setGpsConsentOpen(false);
    handleStartSim();
  }, [handleStartSim]);

  const handleMapClick = useCallback(
    (pos: { lat: number; lng: number }) => {
      // Đang đóng băng kịch bản (đã khóa dự đoán, chưa chốt kết quả):
      // bấm bản đồ không được dời điểm mô phỏng làm đổi tham số đã khóa.
      if (scenarioFrozen) return;
      if (positionMode === 'simulation' && sim.active) {
        sim.moveTo(pos);
      }
    },
    [positionMode, sim, scenarioFrozen]
  );

  const handleSaveProgress = useCallback((progress: AssignmentProgress) => {
    setAssignmentProgress((prev) => ({
      ...prev,
      [progress.assignmentId]: progress,
    }));
  }, []);

  const handleMarkAssigned = useCallback((assignmentId: string) => {
    setAssignmentProgress((prev) => ({
      ...prev,
      [assignmentId]: {
        assignmentId,
        completed: prev[assignmentId]?.completed ?? false,
        score: prev[assignmentId]?.score ?? 0,
        total: prev[assignmentId]?.total ?? 4,
        points: prev[assignmentId]?.points,
        stars: prev[assignmentId]?.stars,
        markedAtMs: Date.now(),
        completedAtMs: prev[assignmentId]?.completedAtMs,
        selectedAnswers: prev[assignmentId]?.selectedAnswers,
        selectedWhyAnswers: prev[assignmentId]?.selectedWhyAnswers,
      },
    }));
    setSentToast('Đã đánh dấu giao bài trên máy này (mô phỏng) — chưa gửi tới học sinh.');
    window.setTimeout(() => setSentToast(null), 5000);
  }, []);

  // One urgent voice (LỆNH 23): suppress competing assignment nudge once alert >= WARN
  const nearRecurringAssignment = useMemo(() => {
    if (!nearestRiskMeta?.isRecurring || !nearestRiskMeta.assignmentId) return null;
    if (LEVEL_RANK[alert.level] >= LEVEL_RANK.WARN) return null;
    const isNear =
      alert.inside ||
      alert.level === 'CAUTION_CLOSE' ||
      (alert.distanceM !== null && alert.distanceM <= 2000);
    if (!isNear) return null;
    return provinceAssignments.find((a) => a.id === nearestRiskMeta.assignmentId) ?? null;
  }, [nearestRiskMeta, alert.inside, alert.level, alert.distanceM, provinceAssignments]);

  // Ẩn mức/hành động tới khi khóa dự đoán để không lộ đáp án của lượt
  // mô phỏng. Ngoại lệ an toàn: GPS thật đang chạy thì không giấu cảnh
  // báo (mô phỏng/demo đã bị khóa ở trên nên không lộ đáp án qua đường đó).
  const hideAlertUntilPrediction = !predictionLocked && positionMode !== 'gps';

  const predictionGateNode = (
    <div className="space-y-2">
      <PredictionGate
        key={roundId}
        alert={alert}
        familyEventsCount={familyEvents.length}
        bothOptIn={studentOptIn && familyOptIn}
        prediction={lockedPrediction}
        onLockPrediction={handleLockPrediction}
        onResetPrediction={handleResetRound}
        outcomeSnapshot={outcomeSnapshot}
        onFreezeOutcome={setOutcomeSnapshot}
      />
      {positionMode === 'gps' && !predictionLocked && (
        <p role="status" className="break-words rounded-lg border border-slate-400 bg-slate-100 px-3 py-2 text-xs font-semibold leading-snug text-slate-900">
          GPS thật đang chạy: mức cảnh báo đang hiện nên không khóa dự đoán
          trong lúc này. Tắt GPS rồi khóa dự đoán trước lượt mô phỏng.
        </p>
      )}
      {predictionLocked && (
        <button
          type="button"
          onClick={handleResetRound}
          className="min-h-[44px] min-w-[44px] w-full cursor-pointer break-words rounded-lg border border-[#9a3412] bg-white px-3 py-2 text-xs font-bold leading-tight text-[#9a3412] hover:bg-[#fff7ed] sm:text-sm"
        >
          Lượt mới cùng tỉnh (dừng mô phỏng, xóa thẻ, khóa dự đoán lại)
        </button>
      )}
    </div>
  );

  const activeSessionProvinceName =
    positionMode !== 'none' && selectedProvince ? selectedProvince.name : null;

  // ---- VIỆC 6: dải bước 1-5 (thường trực trong shell, không giấu modal) ----
  const completedSteps: boolean[] = [
    selectedProvince !== null,
    zoneViewed || lockedPrediction !== null || positionMode !== 'none',
    lockedPrediction !== null,
    positionMode !== 'none',
    familyEvents.length > 0,
  ];
  const derivedStep = (completedSteps.findIndex((done) => !done) + 1 || 5) as LessonStep;
  const currentStep: LessonStep = activeStep ?? derivedStep;
  const prevDerivedStepRef = useRef(derivedStep);
  useEffect(() => {
    // Tiến triển thật (khóa dự đoán, bắt đầu mô phỏng...) thì dải bước tự
    // nhảy theo, kể cả khi đang xem lại bước trước.
    if (derivedStep > prevDerivedStepRef.current) setActiveStep(null);
    prevDerivedStepRef.current = derivedStep;
  }, [derivedStep]);

  const scrollToAnchor = useCallback(
    (id: string) => {
      const reduced =
        lowPower || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      // Chờ sheet mở (transition 220ms) rồi mới cuộn tới neo.
      window.setTimeout(
        () => {
          const el = document.getElementById(id);
          if (!el) return;
          const container = el.closest('[data-sheet-content="true"]') as HTMLElement | null;
          if (container) {
            const top =
              el.getBoundingClientRect().top -
              container.getBoundingClientRect().top +
              container.scrollTop -
              8;
            container.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
          } else {
            el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
          }
          el.focus({ preventScroll: true });
        },
        reduced ? 0 : 260
      );
    },
    [lowPower]
  );

  const handleSelectStep = useCallback(
    (step: LessonStep) => {
      if (!selectedProvince) {
        if (step !== 1) {
          setPickerStepHint(`Chọn tỉnh trước (bước 1) rồi mới tới bước ${step}.`);
        }
        setActiveStep(1);
        return;
      }
      setActiveStep(step);
      if (step === 1) {
        handleBackToPicker();
        return;
      }
      if (step === 2) {
        // Xem vùng trên bản đồ chi tiết: thu sheet để bản đồ hiện tối đa.
        setZoneViewed(true);
        if (!isDesktop) setSheetDetent('collapsed');
        else window.scrollTo({ top: 0, behavior: lowPower ? 'auto' : 'smooth' });
        return;
      }
      if (!isDesktop) setSheetDetent('half');
      // Bước 3 (khóa dự đoán) và 4 (mô phỏng/GPS) cùng neo điều khiển;
      // bấm bước trước chỉ cuộn xem lại, không xóa dự đoán đã khóa.
      scrollToAnchor(step === 5 ? 'lesson-anchor-family' : 'lesson-anchor-sim');
    },
    [selectedProvince, handleBackToPicker, isDesktop, lowPower, scrollToAnchor]
  );

  const handleTileStatusChange = useCallback((status: TileStatus) => {
    setTileDegraded(status === 'degraded');
  }, []);

  const handleRetryConnection = useCallback(() => {
    refreshRain();
    window.dispatchEvent(new Event('greenmap:retry-tiles'));
  }, [refreshRain]);

  const showFallbackPanel = !isOnline || tileDegraded;

  // Đo chiều cao sheet thật -> --sheet-h để attribution/legend luôn nằm
  // trên sheet khi xoay màn hoặc chữ 150% (không mốc cứng px).
  useEffect(() => {
    const sheet = document.querySelector('[data-testid="mobile-bottom-sheet"]');
    const shell = shellRef.current;
    if (!sheet || !shell || typeof ResizeObserver === 'undefined') return;
    const apply = () => {
      shell.style.setProperty('--sheet-h', `${Math.round(sheet.getBoundingClientRect().height)}px`);
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(sheet);
    return () => ro.disconnect();
  }, [isDesktop, selectedProvinceId, sheetDetent]);

  // Xoay qua breakpoint desktop<->mobile: khôi phục vị trí cuộn của sheet.
  const prevIsDesktopRef = useRef(isDesktop);
  useEffect(() => {
    const flipped = prevIsDesktopRef.current !== isDesktop;
    prevIsDesktopRef.current = isDesktop;
    if (flipped && !isDesktop && sheetDetent !== 'collapsed') {
      const top = sheetScrollTopRef.current;
      if (top > 0) {
        window.setTimeout(() => {
          const container = document.querySelector('[data-sheet-content="true"]');
          if (container) container.scrollTop = top;
        }, 60);
      }
    }
  }, [isDesktop, sheetDetent]);

  // Nhớ vị trí cuộn trong sheet mới (vùng cuộn nằm trong MobileBottomSheet).
  useEffect(() => {
    if (isDesktop || !selectedProvinceId) return;
    const container = document.querySelector('[data-sheet-content="true"]');
    if (!container) return;
    const onScroll = () => {
      sheetScrollTopRef.current = container.scrollTop;
    };
    container.addEventListener('scroll', onScroll, { passive: true });
    return () => container.removeEventListener('scroll', onScroll);
  }, [isDesktop, selectedProvinceId]);

  const renderAssignmentCards = (compact?: boolean) =>
    provinceAssignments.map((assign) => {
      const prog = assignmentProgress[assign.id];
      return (
        <section
          key={assign.id}
          aria-label="Game tình huống hình ảnh địa phương"
          className={`rounded-2xl border-2 bg-[#fffdf7] shadow-sm ${compact ? 'p-4' : 'p-5'}`}
          style={{ borderColor: accent }}
        >
          <div className={`flex flex-wrap items-start justify-between gap-3 ${compact ? 'flex-col' : ''}`}>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold" style={{ color: accent }}>
                Mô phỏng học tập · {assign.badgeTitle}
              </p>
              <h2 className={`mt-1 font-extrabold text-[#4a2c14] ${compact ? 'text-base' : 'text-lg'}`}>
                {assign.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#6b4423] sm:text-sm">
                {assign.summary}
              </p>
              <p className="mt-1.5 text-xs text-[#6b4423]">
                {prog?.completed
                  ? `Đã chơi: ${prog.score}/${prog.total} màn đúng hành động · ${prog.points ?? prog.score * 100}/${prog.total * 100} điểm`
                  : prog?.markedAtMs
                    ? 'Đã đánh dấu giao bài trên máy này (mô phỏng) — chưa gửi tới học sinh.'
                    : `Gồm ${assign.questions.length} màn chọn hình hai tầng & ${assign.recommendedBackupIds.length} điểm dự phòng MINH HỌA.`}
              </p>
            </div>
            <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row">
              <button
                type="button"
                onClick={() => handleMarkAssigned(assign.id)}
                className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#0f766e] bg-white px-3.5 text-xs font-bold text-[#0f766e] hover:bg-teal-50 sm:text-sm"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                Đánh dấu giao bài (mô phỏng)
              </button>
              <button
                type="button"
                onClick={() => setActiveAssignment(assign)}
                style={{ backgroundColor: accent }}
                className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-bold text-white hover:brightness-95 sm:text-sm"
              >
                <Gamepad2 className="h-4 w-4" aria-hidden="true" />
                {prog?.completed ? 'Chơi lại tình huống' : 'Chơi tình huống'}
              </button>
            </div>
          </div>
        </section>
      );
    });

  const isUrgentAlert = LEVEL_RANK[alert.level] >= LEVEL_RANK.WARN;
  const levelChip = LEVEL_CHIP_COPY[alert.level];
  const distChip = getDistanceBandChip(alert.distanceM, alert.inside);
  const dirChip = DIRECTION_CHIPS[alert.directionStatus];

  const goToPredictionGate = () => {
    setActiveStep(3);
    if (!isDesktop) setSheetDetent('half');
    scrollToAnchor('lesson-anchor-sim');
  };

  // AlertPanel dùng chung desktop + sheet mobile; chưa khóa dự đoán thì
  // thay bằng thẻ khóa, không hiện mức/hành động (trừ GPS thật, xem trên).
  const alertPanelNode = hideAlertUntilPrediction ? (
    <section
      aria-label="Mức cảnh báo đang ẩn tới khi khóa dự đoán"
      data-testid="alert-panel-prediction-locked"
      className="rounded-xl border-2 border-dashed border-slate-400 bg-slate-100 p-4 text-slate-900"
    >
      <p className="break-words text-base font-extrabold leading-tight">
        Bước 3: Khóa dự đoán trước
      </p>
      <p className="mt-1 break-words text-sm leading-snug">
        Mức cảnh báo và hành động đang ẩn để không lộ đáp án. Khóa dự đoán
        rồi mới chạy mô phỏng/demo và xem kết quả đối chiếu.
      </p>
      <button
        type="button"
        onClick={goToPredictionGate}
        className="mt-3 min-h-[44px] min-w-[44px] cursor-pointer break-words rounded-lg bg-slate-900 px-4 py-2 text-sm font-bold leading-tight text-white hover:bg-slate-800"
      >
        Tới phần khóa dự đoán
      </button>
    </section>
  ) : (
    <AlertPanel alert={alert} positionMode={positionMode} />
  );

  // Header dính của MobileBottomSheet: thu gọn dùng CollapsedAlertSummary
  // (chưa khóa dự đoán thì bản ẩn mức + CTA khóa dự đoán, thay quick-actions
  // cũ); mở vừa/rộng chỉ một dòng tóm tắt để chừa chỗ cho nội dung.
  const sheetHeaderNode =
    sheetDetent === 'collapsed' ? (
      hideAlertUntilPrediction ? (
        <div className="space-y-1 px-3 pb-1.5 pt-1.5">
          <div className="flex flex-wrap items-center gap-1">
            <span className="inline-flex items-center gap-1 break-words rounded bg-slate-900 px-1.5 py-0.5 text-xs font-extrabold leading-tight text-white">
              Bước 3 · Khóa dự đoán
            </span>
            <span className="ml-auto">
              <VibrationToggle compact />
            </span>
          </div>
          <p className="break-words text-[clamp(1.125rem,5.5vw,1.25rem)] font-extrabold leading-tight text-slate-950">
            Mức cảnh báo đang ẩn
          </p>
          <div className="flex items-stretch gap-2">
            <p className="flex flex-wrap content-center items-center break-words text-xs font-bold leading-tight text-slate-700">
              Khóa dự đoán rồi mới chạy mô phỏng
            </p>
            <button
              type="button"
              onClick={goToPredictionGate}
              className="min-h-[52px] min-w-[44px] flex-1 cursor-pointer break-words rounded-lg bg-slate-900 px-3 text-sm font-bold leading-tight text-white hover:bg-slate-800"
            >
              Khóa dự đoán
            </button>
          </div>
        </div>
      ) : (
        <CollapsedAlertSummary
          alert={alert}
          positionMode={positionMode}
          primaryCta={
            sim.active
              ? {
                  label: sim.paused ? 'Tiếp tục mô phỏng' : 'Dừng mô phỏng',
                  onClick: sim.togglePause,
                }
              : positionMode === 'gps'
                ? undefined
                : { label: 'Chạy mô phỏng', onClick: handleStartSim }
          }
        />
      )
    ) : (
      <div className="flex min-h-[44px] min-w-[44px] items-center justify-between gap-2 border-b border-slate-200 px-3 pb-1 pt-5">
        <p className="min-w-0 break-words text-sm font-extrabold leading-tight text-slate-900">
          {hideAlertUntilPrediction
            ? 'Bước 3: Khóa dự đoán trước khi xem mức cảnh báo'
            : `${levelChip.chip} · ${distChip.chip} · ${dirChip.label}`}
        </p>
        {sheetDetent === 'full' ? (
          <ChevronDown className="h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
        ) : (
          <ChevronUp className="h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
        )}
      </div>
    );

  // Panel dự phòng offline/tile lỗi (VIỆC 7.2): xám Thiếu dữ liệu, sơ đồ +
  // danh sách vùng + Thử lại; không bịa mưa, không hiện như an toàn.
  const renderFallbackPanel = (testId: string) =>
    showFallbackPanel ? (
    <div
      role="status"
      data-testid={testId}
      className="flex flex-wrap items-center gap-2 rounded-xl border-2 border-slate-500 bg-slate-200 px-3 py-2 text-sm text-slate-900"
    >
      <span className="inline-flex min-w-0 flex-1 items-center gap-1.5 font-semibold">
        <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="break-words">
          {!isOnline
            ? 'Mất mạng — Thiếu dữ liệu mưa. Sơ đồ và danh sách vùng MÔ PHỎNG vẫn xem được; chưa rõ không có nghĩa là an toàn.'
            : 'Bản đồ nền lỗi — đang xem sơ đồ vùng MÔ PHỎNG; chưa rõ không có nghĩa là an toàn.'}
        </span>
      </span>
      <span className="flex shrink-0 flex-wrap gap-1.5">
        {selectedProvince && (
          <button
            type="button"
            onClick={() => {
              setZoneViewed(true);
              if (!isDesktop) setSheetDetent('half');
              scrollToAnchor('lesson-anchor-zones');
            }}
            className="min-h-[44px] min-w-[44px] cursor-pointer rounded-lg border border-slate-700 bg-white px-3 text-sm font-bold text-slate-900"
          >
            Danh sách vùng
          </button>
        )}
        <button
          type="button"
          onClick={handleRetryConnection}
          className="min-h-[44px] min-w-[44px] cursor-pointer rounded-lg bg-slate-900 px-3 text-sm font-bold text-white"
        >
          Thử lại
        </button>
      </span>
    </div>
  ) : null;

  const lowPowerToggleNode = (
    <button
      type="button"
      aria-pressed={lowPower}
      title="Tắt demo 3D và hiệu ứng nặng cho máy yếu/mạng yếu (saveData tự bật)"
      onClick={() => setLowPowerOverride(!lowPower)}
      className={`inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold ${
        lowPower
          ? 'border-[#0f766e] bg-[#ecfdf5] text-[#064e3b]'
          : 'border-[#d6c2a1] bg-[#fffdf7] text-[#4a2c14] hover:bg-white'
      }`}
    >
      <Leaf className="h-4 w-4" aria-hidden="true" />
      Tiết kiệm: {lowPower ? 'Bật' : 'Tắt'}
      {lowPowerOverride === null && autoLowPower ? ' (tự động)' : ''}
    </button>
  );

  // Máy yếu/saveData: cổng tắt demo 3D nặng, giữ phần học cốt lõi.
  const threeGhostNode = lowPower ? (
    <section
      aria-label="Demo 3D đã tắt để tiết kiệm máy và mạng"
      className="rounded-2xl border border-slate-300 bg-slate-100 p-4 text-sm text-slate-800"
    >
      <p className="font-bold">Đã tắt demo 3D để tiết kiệm máy/mạng.</p>
      <p className="mt-1">
        Bản đồ, vùng mô phỏng, khóa dự đoán và cảnh báo vẫn dùng bình thường.
      </p>
      <button
        type="button"
        onClick={() => setLowPowerOverride(false)}
        className="mt-2 min-h-[44px] min-w-[44px] cursor-pointer rounded-lg border border-slate-600 bg-white px-3 text-sm font-bold text-slate-900"
      >
        Bật lại hiệu ứng
      </button>
    </section>
  ) : (
    <Suspense fallback={<LazyLoadingNote label="demo 3D minh họa" />}>
      <ThreeGhostDemo />
    </Suspense>
  );

  const lessonStripNode = (
    <LessonStepStrip
      currentStep={selectedProvince ? currentStep : 1}
      completedSteps={selectedProvince ? completedSteps : [false, false, false, false, false]}
      onSelectStep={handleSelectStep}
    />
  );

  return (
    <div
      className={`flex min-h-dvh flex-col bg-[#fffaf0] text-[#4a2c14] ${lowPower ? 'low-power' : ''}`}
    >
      <SafetyBanner />

      {gameView.provinceId && !selectedProvince ? (
        <Suspense fallback={<LazyLoadingNote label="bài học game hóa" />}>
        {gameView.lessonId && lessonById(gameView.lessonId) ? (
          <GameShell
            key={gameView.lessonId}
            lesson={lessonById(gameView.lessonId)!}
            onExit={() => setGameView({ provinceId: gameView.provinceId, lessonId: null })}
            onComplete={handleGameComplete}
          />
        ) : (
          <LessonHub
            provinceName={PROVINCE_BY_ID[gameView.provinceId].name}
            lessons={lessonsByProvince(gameView.provinceId)}
            progress={gameProgress}
            onPlay={(lessonId) => {
              setGameView({ provinceId: gameView.provinceId, lessonId });
              if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
            }}
            onOpenMap={() => handleOpenProvince(gameView.provinceId!)}
            onBack={() => setGameView({ provinceId: null, lessonId: null })}
          />
        )}
        </Suspense>
      ) : !selectedProvince ? (
        <>
          <div className="safe-x border-b border-[#e3d3b8] bg-[#fffdf7] py-2">
            <div className="mx-auto max-w-[1380px]">
              {lessonStripNode}
              {pickerStepHint && (
                <p role="status" className="mt-1.5 text-sm font-semibold text-[#9a3412]">
                  {pickerStepHint}
                </p>
              )}
              {showFallbackPanel && <div className="mt-2">{renderFallbackPanel('offline-fallback-picker')}</div>}
            </div>
          </div>
          <ProvincePicker
          onOpenProvince={handleOpenLessonHub}
          onOpenTeacherGuide={() => setTeacherGuideOpen(true)}
          activeSessionProvinceName={activeSessionProvinceName}
          onStopActiveSession={stopAll}
            assignmentProgress={assignmentProgress}
            appVersion={APP_VERSION}
            onClearAssignmentProgress={handleClearAssignmentProgress}
          />
        </>
      ) : isDesktop ? (
          /* ========== DESKTOP LAYOUT (>=1024px) ========== */
          <main className="mx-auto w-full max-w-[1380px] space-y-4 px-6 py-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e3d3b8] pb-3">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  onClick={handleBackToPicker}
                  className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#0f766e] bg-[#fffdf7] px-3.5 text-sm font-bold text-[#0f766e] hover:bg-teal-50"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Bản đồ Việt Nam
                </button>
                <GreenMapLogo compact />
                <div className="min-w-0">
                  <h1 className="break-words text-xl font-extrabold leading-snug" style={{ color: accent }}>
                    {selectedProvince.name} — Mô phỏng sạt lở, mưa &amp; game tình huống
                  </h1>
                  <p className="text-xs leading-snug text-[#6b4423]">{selectedProvince.localNote}</p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTeacherGuideOpen(true)}
                  className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#0f766e] bg-[#fffdf7] px-3 text-xs font-semibold text-[#0f766e] hover:bg-teal-50"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  Góc giáo viên
                </button>
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  aria-label={muted ? 'Bật âm thanh cảnh báo' : 'Tắt âm thanh cảnh báo'}
                  className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#d6c2a1] bg-[#fffdf7] px-3 text-xs font-semibold text-[#4a2c14] hover:bg-white"
                >
                  {muted ? <VolumeX className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
                  {muted ? 'Âm thanh: Tắt' : 'Âm thanh: Bật'}
                </button>
                <button
                  type="button"
                  disabled={!vibrationSupported}
                  onClick={toggleVibration}
                  title={vibrationSupported ? 'Bật/tắt rung cảnh báo trên điện thoại hỗ trợ' : 'Thiết bị này không hỗ trợ rung trình duyệt'}
                  className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#d6c2a1] bg-[#fffdf7] px-3 text-xs font-semibold text-[#4a2c14] hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Smartphone className="h-4 w-4" aria-hidden="true" />
                  {vibrationSupported ? (vibrationEnabled ? 'Rung: Bật' : 'Rung: Tắt') : 'Rung: Không hỗ trợ'}
                </button>
                {lowPowerToggleNode}
                <button
                  type="button"
                  onClick={handleRequestGps}
                  style={{ backgroundColor: accent }}
                  className="min-h-[44px] min-w-[44px] cursor-pointer rounded-lg px-3.5 text-xs font-bold text-white hover:brightness-95"
                >
                  Cảm biến &amp; GPS
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-slate-300 bg-white/70 p-1.5">
              {lessonStripNode}
            </div>
            {renderFallbackPanel('offline-fallback-desktop')}

            {sentToast && (
              <div className="flex items-center gap-2 rounded-xl border border-[#0f766e] bg-teal-50 px-4 py-2.5 text-sm font-semibold text-teal-950" role="status">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{sentToast}</span>
              </div>
            )}

            <RainAlertBanner
              rainState={displayRainState}
              rainMode={rainMode}
              rainNearMeOptIn={rainNearMeOptIn}
              isRealGpsActive={isRealGpsActive}
              isUrgentAlert={isUrgentAlert}
              onToggleNearMeOptIn={setRainNearMeOptIn}
              onChangeRainMode={setRainMode}
              onRefresh={refreshRain}
            />

            {nearRecurringAssignment && (
              <div
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 p-4 shadow-sm"
                style={{ borderColor: accent, backgroundColor: selectedProvince.theme?.soft ?? '#fff4e8' }}
                role="alert"
              >
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 text-sm font-extrabold text-[#4a2c14]">
                    <Gamepad2 className="h-4 w-4 shrink-0" style={{ color: accent }} aria-hidden="true" />
                    <span>Gần vùng sạt lở mô phỏng định kỳ — mở game tình huống dự phòng!</span>
                  </p>
                  <p className="mt-0.5 text-sm text-[#6b4423]">
                    {nearRecurringAssignment.title} · Xem các điểm dự phòng MINH HỌA trên bản đồ.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveAssignment(nearRecurringAssignment)}
                  style={{ backgroundColor: accent }}
                  className="min-h-[44px] min-w-[44px] cursor-pointer whitespace-nowrap rounded-xl px-4 text-sm font-bold text-white hover:brightness-95"
                >
                  Chơi tình huống ngay
                </button>
              </div>
            )}

            <div className="grid grid-cols-12 items-start gap-5">
              <div className="col-span-7 space-y-4 xl:col-span-8">
                <MapErrorBoundary>
                  <ProvinceMap
                    province={selectedProvince}
                    focusPos={currentFix?.pos ?? null}
                    onMapClick={handleMapClick}
                    onTileStatusChange={handleTileStatusChange}
                  >
                    {(map) => (
                      <>
                        <RiskLayer
                          map={map}
                          province={selectedProvince}
                          validActive={zoneBundle.validActive}
                          invalidOrExpired={zoneBundle.invalidOrExpired}
                          nearestZoneId={alert.zone?.id ?? null}
                        />
                        <SafeLandmarksLayer
                          map={map}
                          landmarks={safeLandmarks}
                          nearbyRainPoints={displayRainState.nearbyPoints}
                          rainLevel={displayRainState.level}
                        />
                        <StudentMarker
                          map={map}
                          pos={currentFix?.pos ?? null}
                          accuracyM={currentFix?.accuracyM ?? null}
                          headingDeg={currentFix?.headingDeg ?? null}
                          source={currentFix?.source ?? null}
                          nearestEdgePoint={alert.nearestEdgePoint}
                          level={alert.level}
                          stale={currentFix?.stale ?? false}
                          timestampMs={currentFix?.timestampMs ?? null}
                        />
                      </>
                    )}
                  </ProvinceMap>
                </MapErrorBoundary>

                {renderAssignmentCards(false)}
                {threeGhostNode}
                <div id="lesson-anchor-zones" tabIndex={-1} className="scroll-mt-2 outline-none" />
                <RiskZoneList
                  province={selectedProvince}
                  validActive={zoneBundle.validActive}
                  invalidOrExpired={zoneBundle.invalidOrExpired}
                />
              </div>

              <div className="col-span-5 space-y-4 xl:col-span-4">
                {alertPanelNode}

                <SlipSensorCard
                  sensor={sensors.sensor}
                  slipRisk={slipRisk}
                  isUrgentAlert={isUrgentAlert}
                  onRequestSensor={() => void sensors.requestPermission()}
                  onToggleMotionOptIn={(checked) => void sensors.setMotionOptIn(checked)}
                  onChangeSimulatedSlope={sensors.setSimulatedSlope}
                  onTriggerShake={sensors.triggerSimulatedShake}
                />

                <div id="lesson-anchor-sim" tabIndex={-1} className="scroll-mt-2 outline-none" />

                <SimulationControls
                  positionMode={positionMode}
                  gpsState={gps.gpsState}
                  gpsError={gps.errorMessage}
                  simActive={sim.active}
                  simPaused={sim.paused}
                  simDirectionMode={sim.directionMode}
                  simSpeedMps={sim.speedMps}
                  simAccuracyM={sim.accuracyM}
                  demoAutoActive={sim.demoAutoActive}
                  predictionGate={predictionGateNode}
                  predictionLocked={predictionLocked}
                  scenarioFrozen={scenarioFrozen}
                  onStartSim={handleStartSim}
                  onStartDemo2Min={handleStartDemo2Min}
                  onTogglePauseSim={sim.togglePause}
                  onResetSim={handleResetSim}
                  onStopAll={stopAll}
                  onHeadToward={() => sim.headToward()}
                  onHeadAway={() => sim.headAway()}
                  onHeadLateral={() => sim.headLateral()}
                  onTurnBy={sim.turnBy}
                  onChangeSpeed={sim.changeSpeed}
                  onChangeAccuracy={sim.changeAccuracy}
                  onRequestGps={handleRequestGps}
                />

                <div id="lesson-anchor-family" tabIndex={-1} className="scroll-mt-2 outline-none" />

                <FamilyCard
                  events={familyEvents}
                  alert={alert}
                  studentOptIn={studentOptIn}
                  familyOptIn={familyOptIn}
                  onToggleStudentOptIn={setStudentOptIn}
                  onToggleFamilyOptIn={setFamilyOptIn}
                  onAcknowledgeEvent={acknowledgeEvent}
                  onClearEvents={clearFamilyEvents}
                  scenarioFrozen={scenarioFrozen}
                />
              </div>
            </div>

            <footer className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#e3d3b8] pt-3 text-xs text-[#6b4423]">
              <span>
                Bản đồ Việt Nam GreenMap v{APP_VERSION} — <strong>MÔ PHỎNG HỌC TẬP, KHÔNG PHẢI CẢNH BÁO THẬT</strong> · Hiệu quả CHƯA ĐO.
              </span>
              <span className="inline-flex flex-wrap items-center gap-3">
                <a
                  href="https://vndms.dmptc.gov.vn/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 px-2 font-semibold underline hover:text-[#4a2c14]"
                >
                  VNDMS <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
                <a
                  href="https://nchmf.gov.vn/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 px-2 font-semibold underline hover:text-[#4a2c14]"
                >
                  KTTV Quốc gia <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
                <span>Không lưu GPS · Tiến độ bài tập lưu cục bộ.</span>
              </span>
            </footer>
          </main>
        ) : (
          /* ========== MOBILE APP-SHELL (<1024px) with 3-detent Bottom Sheet ========== */
          <main
            ref={shellRef}
            className="mobile-app-shell relative flex w-full flex-1 flex-col"
          >
            {/* Header nổi + dải bước 1-5 thường trực (VIỆC 6); xoay ngang
                dải bước lên cùng hàng, dọc nằm hàng dưới. Safe-area 4 phía. */}
            <div className="mobile-shell-topbar pointer-events-none absolute inset-x-0 top-0 z-[850] flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleBackToPicker}
                aria-label="Quay về bản đồ Việt Nam chọn tỉnh"
                className="pointer-events-auto inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white/95 px-3 text-sm font-bold text-[#0f766e] shadow-md"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="break-words">{selectedProvince.name}</span>
              </button>
              <div className="lesson-strip-wrap pointer-events-auto order-3 w-full min-w-0 rounded-xl border border-slate-300 bg-white/95 p-1 shadow-md">
                {lessonStripNode}
              </div>
              {showFallbackPanel && (
                <div className="pointer-events-auto order-4 w-full">
                  {renderFallbackPanel('offline-fallback-topbar')}
                </div>
              )}
              <div className="pointer-events-auto order-2 ml-auto flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={!vibrationSupported}
                  aria-pressed={vibrationEnabled}
                  onClick={toggleVibration}
                  aria-label={
                    vibrationSupported
                      ? `Rung cảnh báo: ${vibrationEnabled ? 'Bật' : 'Tắt'} — bấm để ${vibrationEnabled ? 'tắt' : 'bật'}`
                      : 'Thiết bị không hỗ trợ rung'
                  }
                  title={vibrationSupported ? 'Bật/tắt rung cảnh báo' : 'Thiết bị không hỗ trợ rung'}
                  className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border shadow-md disabled:cursor-not-allowed disabled:opacity-50 ${
                    vibrationEnabled && vibrationSupported
                      ? 'border-[#0f766e] bg-[#ecfdf5] text-[#064e3b]'
                      : 'border-slate-300 bg-white/95 text-[#4a2c14]'
                  }`}
                >
                  <Smartphone className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  aria-label={muted ? 'Bật âm thanh cảnh báo' : 'Tắt âm thanh cảnh báo'}
                  className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-slate-300 bg-white/95 text-[#4a2c14] shadow-md"
                >
                  {muted ? <VolumeX className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
                </button>
                <button
                  type="button"
                  onClick={handleRequestGps}
                  style={{ backgroundColor: accent }}
                  className="min-h-[44px] min-w-[44px] cursor-pointer rounded-xl px-3 text-xs font-bold text-white shadow-md"
                >
                  GPS
                </button>
              </div>
            </div>

            {/* Full-viewport interactive map */}
            <div className="mobile-map-wrap flex-1">
              <MapErrorBoundary>
                <ProvinceMap
                  province={selectedProvince}
                  focusPos={currentFix?.pos ?? null}
                  onMapClick={handleMapClick}
                  onTileStatusChange={handleTileStatusChange}
                >
                  {(map) => (
                    <>
                      <RiskLayer
                        map={map}
                        province={selectedProvince}
                        validActive={zoneBundle.validActive}
                        invalidOrExpired={zoneBundle.invalidOrExpired}
                        nearestZoneId={alert.zone?.id ?? null}
                      />
                      <SafeLandmarksLayer
                        map={map}
                        landmarks={safeLandmarks}
                        nearbyRainPoints={displayRainState.nearbyPoints}
                        rainLevel={displayRainState.level}
                      />
                      <StudentMarker
                        map={map}
                        pos={currentFix?.pos ?? null}
                        accuracyM={currentFix?.accuracyM ?? null}
                        headingDeg={currentFix?.headingDeg ?? null}
                        source={currentFix?.source ?? null}
                        nearestEdgePoint={alert.nearestEdgePoint}
                        level={alert.level}
                        stale={currentFix?.stale ?? false}
                        timestampMs={currentFix?.timestampMs ?? null}
                      />
                    </>
                  )}
                </ProvinceMap>
              </MapErrorBoundary>
            </div>

            {/* Bottom sheet 3 nấc (MobileBottomSheet từ AlertPanel):
                thu gọn min(152px,25dvh), mở vừa 52dvh, mở rộng 86dvh;
                kéo bằng Pointer Events, header dính luôn hiện. Nội dung
                giữ mounted khi thu gọn (không mất bản nháp dự đoán) nhưng
                inert để không Tab vào phần đang ẩn; demo 3D nặng chỉ
                mount khi mở sheet. */}
            <MobileBottomSheet
              detent={sheetDetent}
              onDetentChange={setSheetDetent}
              header={sheetHeaderNode}
              className="bottom-sheet"
            >
              <div inert={sheetDetent === 'collapsed'} className="space-y-3 px-3 py-3">
                {/* Panel mất mạng/tile lỗi chỉ hiện MỘT chỗ: thanh trên cùng
                    (offline-fallback-topbar), không lặp lại trong sheet. */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <VibrationToggle />
                  {lowPowerToggleNode}
                </div>
                {sentToast && (
                  <div className="flex items-center gap-2 rounded-xl border border-[#0f766e] bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-950" role="status">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{sentToast}</span>
                  </div>
                )}

                {alertPanelNode}

                <RainAlertBanner
                  rainState={displayRainState}
                  rainMode={rainMode}
                  rainNearMeOptIn={rainNearMeOptIn}
                  isRealGpsActive={isRealGpsActive}
                  isUrgentAlert={isUrgentAlert}
                  onToggleNearMeOptIn={setRainNearMeOptIn}
                  onChangeRainMode={setRainMode}
                  onRefresh={refreshRain}
                />

                {renderAssignmentCards(true)}

                <SlipSensorCard
                  sensor={sensors.sensor}
                  slipRisk={slipRisk}
                  isUrgentAlert={isUrgentAlert}
                  onRequestSensor={() => void sensors.requestPermission()}
                  onToggleMotionOptIn={(checked) => void sensors.setMotionOptIn(checked)}
                  onChangeSimulatedSlope={sensors.setSimulatedSlope}
                  onTriggerShake={sensors.triggerSimulatedShake}
                />

                <div id="lesson-anchor-sim" tabIndex={-1} className="scroll-mt-2 outline-none" />

                <SimulationControls
                  positionMode={positionMode}
                  gpsState={gps.gpsState}
                  gpsError={gps.errorMessage}
                  simActive={sim.active}
                  simPaused={sim.paused}
                  simDirectionMode={sim.directionMode}
                  simSpeedMps={sim.speedMps}
                  simAccuracyM={sim.accuracyM}
                  demoAutoActive={sim.demoAutoActive}
                  predictionGate={predictionGateNode}
                  predictionLocked={predictionLocked}
                  scenarioFrozen={scenarioFrozen}
                  onStartSim={handleStartSim}
                  onStartDemo2Min={handleStartDemo2Min}
                  onTogglePauseSim={sim.togglePause}
                  onResetSim={handleResetSim}
                  onStopAll={stopAll}
                  onHeadToward={() => sim.headToward()}
                  onHeadAway={() => sim.headAway()}
                  onHeadLateral={() => sim.headLateral()}
                  onTurnBy={sim.turnBy}
                  onChangeSpeed={sim.changeSpeed}
                  onChangeAccuracy={sim.changeAccuracy}
                  onRequestGps={handleRequestGps}
                />

                {sheetDetent !== 'collapsed' && threeGhostNode}

                <div id="lesson-anchor-family" tabIndex={-1} className="scroll-mt-2 outline-none" />

                <FamilyCard
                  events={familyEvents}
                  alert={alert}
                  studentOptIn={studentOptIn}
                  familyOptIn={familyOptIn}
                  onToggleStudentOptIn={setStudentOptIn}
                  onToggleFamilyOptIn={setFamilyOptIn}
                  onAcknowledgeEvent={acknowledgeEvent}
                  onClearEvents={clearFamilyEvents}
                  scenarioFrozen={scenarioFrozen}
                />

                <div id="lesson-anchor-zones" tabIndex={-1} className="scroll-mt-2 outline-none" />

                <RiskZoneList
                  province={selectedProvince}
                  validActive={zoneBundle.validActive}
                  invalidOrExpired={zoneBundle.invalidOrExpired}
                />

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pb-4 pt-3 text-xs text-slate-700">
                  <span>GreenMap v{APP_VERSION} · MÔ PHỎNG HỌC TẬP · Hiệu quả CHƯA ĐO</span>
                  <span className="inline-flex gap-3">
                    <a href="https://vndms.dmptc.gov.vn/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-2 underline">VNDMS</a>
                    <a href="https://nchmf.gov.vn/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-2 underline">KTTV</a>
                  </span>
                </div>
              </div>
            </MobileBottomSheet>
          </main>
      )}

      <GpsConsentModal
        open={gpsConsentOpen}
        provinceName={selectedProvince?.name}
        provinceAccent={accent}
        onConfirmBoth={handleConfirmBoth}
        onUseSimulation={handleUseSimulationFromModal}
        onCancel={() => setGpsConsentOpen(false)}
      />

      {activeAssignment !== null && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-[1300] flex items-center justify-center bg-slate-950/50 p-4">
              <LazyLoadingNote label="game tình huống" />
            </div>
          }
        >
          <AssignmentModal
            open={activeAssignment !== null}
        assignment={activeAssignment}
        landmarks={safeLandmarks}
        studentPos={currentFix?.pos ?? null}
        isSimPosition={positionMode === 'simulation'}
        progress={activeAssignment ? assignmentProgress[activeAssignment.id] ?? null : null}
        muted={muted}
        onToggleMute={() => setMuted((m) => !m)}
        onMarkAssigned={handleMarkAssigned}
        onComplete={handleSaveProgress}
            onClose={() => setActiveAssignment(null)}
          />
        </Suspense>
      )}
      {teacherGuideOpen && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-[1350] flex items-center justify-center bg-slate-950/50 p-4">
              <LazyLoadingNote label="Góc giáo viên" />
            </div>
          }
        >
          <TeacherGuideModal
            open={teacherGuideOpen}
            onClose={() => setTeacherGuideOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}
