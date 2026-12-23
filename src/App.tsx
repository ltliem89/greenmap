import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  ExternalLink,
  Gamepad2,
  Send,
  Smartphone,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AlertPanel } from './components/AlertPanel';
import { AssignmentModal } from './components/AssignmentModal';
import { FamilyCard } from './components/FamilyCard';
import { GpsConsentModal } from './components/GpsConsentModal';
import { GreenMapLogo } from './components/GreenMapLogo';
import { MapErrorBoundary } from './components/MapErrorBoundary';
import { PredictionGate, type LockedPrediction } from './components/PredictionGate';
import { ProvinceMap } from './components/ProvinceMap';
import { ProvincePicker } from './components/ProvincePicker';
import { RainAlertBanner } from './components/RainAlertBanner';
import { RiskLayer } from './components/RiskLayer';
import { RiskZoneList } from './components/RiskZoneList';
import { SafeLandmarksLayer } from './components/SafeLandmarksLayer';
import { SafetyBanner } from './components/SafetyBanner';
import { SimulationControls } from './components/SimulationControls';
import { SlipSensorCard } from './components/SlipSensorCard';
import { StudentMarker } from './components/StudentMarker';
import { TeacherGuideModal } from './components/TeacherGuideModal';
import { ThreeGhostDemo } from './components/ThreeGhostDemo';
import {
  getProvinceAssignments,
  getProvinceSafeLandmarks,
  getProvinceZones,
  PROVINCE_BY_ID,
} from './data/greenmapData';
import { useAlertEngine } from './hooks/useAlertEngine';
import { useDeviceSensors } from './hooks/useDeviceSensors';
import { useGeolocation } from './hooks/useGeolocation';
import { useRainMonitor } from './hooks/useRainMonitor';
import { useSimulation } from './hooks/useSimulation';
import { LEVEL_RANK } from './lib/alertEngine';
import {
  DANGER_INSIDE_PRIMARY_ACTION,
  DIRECTION_CHIPS,
  FAMILY_CHIPS,
  getDistanceBandChip,
  LEVEL_CHIP_COPY,
  SENSOR_CHIPS,
  SOURCE_CHIPS,
} from './lib/copyAndBudget';
import {
  isVibrationSupported,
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
} from './types';

const PROGRESS_STORAGE_KEY = 'greenmap_assignment_progress_v1';
type SheetDetent = 'collapsed' | 'half' | 'full';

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

export default function App() {
  const [selectedProvinceId, setSelectedProvinceId] = useState<OpenProvinceId | null>(null);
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
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const vibrationSupported = useMemo(() => isVibrationSupported(), []);
  // Privacy gate: weather near-me opt-in is OFF by default and locked during real GPS
  const [rainNearMeOptIn, setRainNearMeOptIn] = useState(false);
  const [sentToast, setSentToast] = useState<string | null>(null);
  const [teacherGuideOpen, setTeacherGuideOpen] = useState(false);
  const [lockedPrediction, setLockedPrediction] = useState<LockedPrediction | null>(null);
  const [sheetDetent, setSheetDetent] = useState<SheetDetent>('collapsed');
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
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
        rainLevel: rainState.level,
        slopeDeg: sensors.sensor.slopeDeg,
        accelerationPeak: sensors.sensor.accelerationPeak,
        distanceToZoneM: alert.distanceM,
        insideZone: alert.inside,
      }),
    [
      nearestRiskMeta?.slipRiskBase,
      rainState.level,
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

  // Stop vibration & tracking cleanly when hidden
  useEffect(() => {
    const onHidden = () => {
      if (document.visibilityState === 'hidden') {
        stopVibration();
      }
    };
    const onPageHide = () => {
      stopVibration();
    };
    document.addEventListener('visibilitychange', onHidden);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      document.removeEventListener('visibilitychange', onHidden);
      window.removeEventListener('pagehide', onPageHide);
      stopVibration();
    };
  }, []);

  // Open province directly in OFF mode (NO auto-opening GPS consent modal!)
  const handleOpenProvince = useCallback(
    (id: OpenProvinceId) => {
      if (id !== selectedProvinceId) {
        stopAll();
        clearFamilyEvents();
        setRainNearMeOptIn(false);
        setLockedPrediction(null);
        setSheetDetent('collapsed');
      }
      setSelectedProvinceId(id);
      setGpsConsentOpen(false);
      if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
    },
    [selectedProvinceId, stopAll, clearFamilyEvents]
  );

  const handleBackToPicker = useCallback(() => {
    stopAll();
    setSelectedProvinceId(null);
    setGpsConsentOpen(false);
    setActiveAssignment(null);
    setSheetDetent('collapsed');
    if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
  }, [stopAll]);

  const handleStartSim = useCallback(() => {
    gps.stop();
    resetAll();
    clearFamilyEvents();
    setPositionMode('simulation');
    sim.start();
  }, [gps, resetAll, clearFamilyEvents, sim]);

  const handleStartDemo2Min = useCallback(() => {
    gps.stop();
    resetAll();
    clearFamilyEvents();
    setPositionMode('simulation');
    sim.startDemo2Min();
  }, [gps, resetAll, clearFamilyEvents, sim]);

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
      if (positionMode === 'simulation' && sim.active) {
        sim.moveTo(pos);
      }
    },
    [positionMode, sim]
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

  const predictionGateNode = (
    <PredictionGate
      alert={alert}
      familyEventsCount={familyEvents.length}
      bothOptIn={studentOptIn && familyOptIn}
      prediction={lockedPrediction}
      onLockPrediction={setLockedPrediction}
      onResetPrediction={() => setLockedPrediction(null)}
    />
  );

  const activeSessionProvinceName =
    positionMode !== 'none' && selectedProvince ? selectedProvince.name : null;

  const cycleDetent = () => {
    setSheetDetent((d) => (d === 'collapsed' ? 'half' : d === 'half' ? 'full' : 'collapsed'));
  };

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
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border-2 border-[#0f766e] bg-white px-3.5 text-xs font-bold text-[#0f766e] hover:bg-teal-50 sm:text-sm"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                Đánh dấu giao bài (mô phỏng)
              </button>
              <button
                type="button"
                onClick={() => setActiveAssignment(assign)}
                style={{ backgroundColor: accent }}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-xs font-bold text-white hover:brightness-95 sm:text-sm"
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
  const primarySheetAction =
    alert.level === 'DANGER_STOP' && alert.inside
      ? DANGER_INSIDE_PRIMARY_ACTION
      : alert.directionStatus === 'away' && isUrgentAlert
        ? 'Tiếp tục đi ra xa'
        : levelChip.primaryAction;
  const sensorChipLabel =
    positionMode === 'simulation'
      ? SENSOR_CHIPS.sim.label
      : positionMode === 'gps'
        ? alert.level === 'UNKNOWN_GRAY'
          ? SENSOR_CHIPS.gpsLost.label
          : SENSOR_CHIPS.gpsOk.label
        : SENSOR_CHIPS.gpsOff.label;

  return (
    <div className="flex min-h-screen flex-col bg-[#fffaf0] text-[#4a2c14]">
      <SafetyBanner />

      {!selectedProvince ? (
        <ProvincePicker
          onOpenProvince={handleOpenProvince}
          onOpenTeacherGuide={() => setTeacherGuideOpen(true)}
          activeSessionProvinceName={activeSessionProvinceName}
          onStopActiveSession={stopAll}
          assignmentProgress={assignmentProgress}
        />
      ) : isDesktop ? (
          /* ========== DESKTOP LAYOUT (>=1024px) ========== */
          <main className="mx-auto w-full max-w-[1380px] space-y-4 px-6 py-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e3d3b8] pb-3">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  onClick={handleBackToPicker}
                  className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#0f766e] bg-[#fffdf7] px-3.5 text-sm font-bold text-[#0f766e] hover:bg-teal-50"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Bản đồ Việt Nam
                </button>
                <GreenMapLogo compact />
                <div className="min-w-0">
                  <h1 className="truncate text-xl font-extrabold leading-snug" style={{ color: accent }}>
                    {selectedProvince.name} — Mô phỏng sạt lở, mưa &amp; game tình huống
                  </h1>
                  <p className="text-xs leading-snug text-[#6b4423]">{selectedProvince.localNote}</p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTeacherGuideOpen(true)}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#0f766e] bg-[#fffdf7] px-3 text-xs font-semibold text-[#0f766e] hover:bg-teal-50"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  Góc giáo viên
                </button>
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  aria-label={muted ? 'Bật âm thanh cảnh báo' : 'Tắt âm thanh cảnh báo'}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#d6c2a1] bg-[#fffdf7] px-3 text-xs font-semibold text-[#4a2c14] hover:bg-white"
                >
                  {muted ? <VolumeX className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
                  {muted ? 'Âm thanh: Tắt' : 'Âm thanh: Bật'}
                </button>
                <button
                  type="button"
                  disabled={!vibrationSupported}
                  onClick={() => setVibrationEnabled((v) => !v)}
                  title={vibrationSupported ? 'Bật/tắt rung cảnh báo trên điện thoại hỗ trợ' : 'Thiết bị này không hỗ trợ rung trình duyệt'}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#d6c2a1] bg-[#fffdf7] px-3 text-xs font-semibold text-[#4a2c14] hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Smartphone className="h-4 w-4" aria-hidden="true" />
                  {vibrationSupported ? (vibrationEnabled ? 'Rung: Bật' : 'Rung: Tắt') : 'Rung: Không hỗ trợ'}
                </button>
                <button
                  type="button"
                  onClick={handleRequestGps}
                  style={{ backgroundColor: accent }}
                  className="min-h-[44px] cursor-pointer whitespace-nowrap rounded-lg px-3.5 text-xs font-bold text-white hover:brightness-95"
                >
                  Cảm biến &amp; GPS
                </button>
              </div>
            </div>

            {sentToast && (
              <div className="flex items-center gap-2 rounded-xl border border-[#0f766e] bg-teal-50 px-4 py-2.5 text-sm font-semibold text-teal-950" role="status">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{sentToast}</span>
              </div>
            )}

            <RainAlertBanner
              rainState={rainState}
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
                  className="min-h-[44px] cursor-pointer whitespace-nowrap rounded-xl px-4 text-sm font-bold text-white hover:brightness-95"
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
                          nearbyRainPoints={rainState.nearbyPoints}
                          rainLevel={rainState.level}
                        />
                        <StudentMarker
                          map={map}
                          pos={currentFix?.pos ?? null}
                          accuracyM={currentFix?.accuracyM ?? null}
                          headingDeg={currentFix?.headingDeg ?? null}
                          source={currentFix?.source ?? null}
                          nearestEdgePoint={alert.nearestEdgePoint}
                          level={alert.level}
                        />
                      </>
                    )}
                  </ProvinceMap>
                </MapErrorBoundary>

                {renderAssignmentCards(false)}
                <ThreeGhostDemo />
                <RiskZoneList
                  province={selectedProvince}
                  validActive={zoneBundle.validActive}
                  invalidOrExpired={zoneBundle.invalidOrExpired}
                />
              </div>

              <div className="col-span-5 space-y-4 xl:col-span-4">
                <AlertPanel alert={alert} positionMode={positionMode} />

                <SlipSensorCard
                  sensor={sensors.sensor}
                  slipRisk={slipRisk}
                  isUrgentAlert={isUrgentAlert}
                  onRequestSensor={() => void sensors.requestPermission()}
                  onToggleMotionOptIn={(checked) => void sensors.setMotionOptIn(checked)}
                  onChangeSimulatedSlope={sensors.setSimulatedSlope}
                  onTriggerShake={sensors.triggerSimulatedShake}
                />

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
                  onStartSim={handleStartSim}
                  onStartDemo2Min={handleStartDemo2Min}
                  onTogglePauseSim={sim.togglePause}
                  onResetSim={sim.resetPosition}
                  onStopAll={stopAll}
                  onHeadToward={() => sim.headToward()}
                  onHeadAway={() => sim.headAway()}
                  onHeadLateral={() => sim.headLateral()}
                  onTurnBy={sim.turnBy}
                  onChangeSpeed={sim.changeSpeed}
                  onChangeAccuracy={sim.changeAccuracy}
                  onRequestGps={handleRequestGps}
                />

                <FamilyCard
                  events={familyEvents}
                  alert={alert}
                  studentOptIn={studentOptIn}
                  familyOptIn={familyOptIn}
                  onToggleStudentOptIn={setStudentOptIn}
                  onToggleFamilyOptIn={setFamilyOptIn}
                  onAcknowledgeEvent={acknowledgeEvent}
                  onClearEvents={clearFamilyEvents}
                />
              </div>
            </div>

            <footer className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#e3d3b8] pt-3 text-xs text-[#6b4423]">
              <span>
                Bản đồ Việt Nam GreenMap — <strong>MÔ PHỎNG HỌC TẬP, KHÔNG PHẢI CẢNH BÁO THẬT</strong> · Hiệu quả CHƯA ĐO.
              </span>
              <span className="inline-flex flex-wrap items-center gap-3">
                <a
                  href="https://vndms.dmptc.gov.vn/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold underline hover:text-[#4a2c14]"
                >
                  VNDMS <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
                <a
                  href="https://nchmf.gov.vn/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold underline hover:text-[#4a2c14]"
                >
                  KTTV Quốc gia <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
                <span>Không lưu GPS · Tiến độ bài tập lưu cục bộ.</span>
              </span>
            </footer>
          </main>
        ) : (
          /* ========== MOBILE APP-SHELL (<1024px) with 3-detent Bottom Sheet ========== */
          <main className="mobile-app-shell relative flex w-full flex-1 flex-col">
            {/* Compact floating header chip over full-screen map */}
            <div className="pointer-events-none absolute inset-x-2 top-2 z-[850] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleBackToPicker}
                aria-label="Quay về bản đồ Việt Nam"
                className="pointer-events-auto inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white/95 px-3 text-xs font-bold text-[#0f766e] shadow-md backdrop-blur-xs"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>{selectedProvince.name}</span>
              </button>
              <div className="pointer-events-auto flex items-center gap-1.5">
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
                  className="min-h-[44px] cursor-pointer rounded-xl px-3 text-xs font-bold text-white shadow-md"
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
                        nearbyRainPoints={rainState.nearbyPoints}
                        rainLevel={rainState.level}
                      />
                      <StudentMarker
                        map={map}
                        pos={currentFix?.pos ?? null}
                        accuracyM={currentFix?.accuracyM ?? null}
                        headingDeg={currentFix?.headingDeg ?? null}
                        source={currentFix?.source ?? null}
                        nearestEdgePoint={alert.nearestEdgePoint}
                        level={alert.level}
                      />
                    </>
                  )}
                </ProvinceMap>
              </MapErrorBoundary>
            </div>

            {/* 3-detent Bottom Sheet (collapsed <=25%, half 58%, full 86%) */}
            <section
              aria-label="Bảng điều khiển và bài tập"
              data-testid="mobile-bottom-sheet"
              data-detent={sheetDetent}
              className={`bottom-sheet safe-bottom ${
                sheetDetent === 'full'
                  ? 'h-[86dvh]'
                  : sheetDetent === 'half'
                    ? 'h-[58dvh]'
                    : 'bottom-sheet-collapsed'
              }`}
            >
              {/* Handle + locked 3-row collapsed summary (<=28 static words, all 4 items visible without scroll) */}
              <button
                type="button"
                onClick={cycleDetent}
                aria-expanded={sheetDetent !== 'collapsed'}
                aria-label="Mở rộng hoặc thu gọn bảng thông tin"
                className="flex w-full shrink-0 cursor-pointer flex-col items-stretch gap-1 border-b border-slate-200 px-3 pb-1.5 pt-1.5 text-left"
              >
                <span className="mx-auto h-1 w-9 rounded-full bg-slate-300" aria-hidden="true" />
                {sheetDetent === 'collapsed' ? (
                  <div className="space-y-1">
                    {/* Row 1: [Mức] [Khoảng cách] [Hướng] */}
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[11px] font-extrabold leading-tight text-white">
                        {levelChip.chip}
                      </span>
                      <span className="rounded border border-slate-300 bg-slate-50 px-1.5 py-0.5 text-[11px] font-bold leading-tight tabular-nums text-slate-900">
                        {distChip.chip}
                      </span>
                      <span className="rounded border border-slate-300 bg-slate-50 px-1.5 py-0.5 text-[11px] font-bold leading-tight text-slate-900">
                        {dirChip.label}
                      </span>
                    </div>
                    {/* Row 2: Big primary action + "Sau đó:" */}
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-base font-extrabold leading-tight text-slate-950">
                        {primarySheetAction}
                      </span>
                      {levelChip.afterAction && (
                        <span className="shrink-0 text-[11px] font-bold text-slate-700">
                          Sau đó: {levelChip.afterAction}
                        </span>
                      )}
                    </div>
                    {/* Row 3: [Vùng mô phỏng] [Cảm biến] [Chưa gửi thật] */}
                    <div className="bottom-sheet-meta-row flex flex-wrap items-center justify-between gap-1 text-[10px] font-semibold text-slate-600">
                      <span className="flex flex-wrap items-center gap-1">
                        <span className="rounded bg-slate-100 px-1.5 py-0.5">{SOURCE_CHIPS.simZone.label}</span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5">{sensorChipLabel}</span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5">{FAMILY_CHIPS.notSent.label}</span>
                      </span>
                      <ChevronUp className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
                    </div>
                  </div>
                ) : (
                  <div className="flex w-full items-center justify-between gap-2 py-0.5">
                    <p className="truncate text-sm font-extrabold text-slate-900">
                      {levelChip.chip} · {distChip.chip} · {dirChip.label}
                    </p>
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-700">
                      {sheetDetent === 'full' ? (
                        <ChevronDown className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <ChevronUp className="h-4 w-4" aria-hidden="true" />
                      )}
                    </span>
                  </div>
                )}
              </button>

              {/* Quick actions hidden in collapsed while urgent? Wait: keep compact 2 buttons in portrait only */}
              {sheetDetent === 'collapsed' ? (
                <div className="bottom-sheet-quick-actions flex items-center gap-2 px-3 py-1.5">
                  <button
                    type="button"
                    onClick={handleStartSim}
                    className="min-h-[38px] flex-1 cursor-pointer rounded-lg bg-slate-900 px-2.5 text-xs font-bold text-white"
                  >
                    Mô phỏng
                  </button>
                  {provinceAssignments[0] && (
                    <button
                      type="button"
                      onClick={() => setActiveAssignment(provinceAssignments[0])}
                      style={{ backgroundColor: accent }}
                      className="inline-flex min-h-[38px] flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg px-2.5 text-xs font-bold text-white"
                    >
                      <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Tình huống</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="flex-1 space-y-3 overflow-y-auto px-3 py-3">
                  {sentToast && (
                    <div className="flex items-center gap-2 rounded-xl border border-[#0f766e] bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-950" role="status">
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{sentToast}</span>
                    </div>
                  )}

                  <AlertPanel alert={alert} positionMode={positionMode} />

                  <RainAlertBanner
                    rainState={rainState}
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
                    onStartSim={handleStartSim}
                    onStartDemo2Min={handleStartDemo2Min}
                    onTogglePauseSim={sim.togglePause}
                    onResetSim={sim.resetPosition}
                    onStopAll={stopAll}
                    onHeadToward={() => sim.headToward()}
                    onHeadAway={() => sim.headAway()}
                    onHeadLateral={() => sim.headLateral()}
                    onTurnBy={sim.turnBy}
                    onChangeSpeed={sim.changeSpeed}
                    onChangeAccuracy={sim.changeAccuracy}
                    onRequestGps={handleRequestGps}
                  />

                  <ThreeGhostDemo />

                  <FamilyCard
                    events={familyEvents}
                    alert={alert}
                    studentOptIn={studentOptIn}
                    familyOptIn={familyOptIn}
                    onToggleStudentOptIn={setStudentOptIn}
                    onToggleFamilyOptIn={setFamilyOptIn}
                    onAcknowledgeEvent={acknowledgeEvent}
                    onClearEvents={clearFamilyEvents}
                  />

                  <RiskZoneList
                    province={selectedProvince}
                    validActive={zoneBundle.validActive}
                    invalidOrExpired={zoneBundle.invalidOrExpired}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pb-4 pt-3 text-[11px] text-slate-600">
                    <span>MÔ PHỎNG HỌC TẬP · Hiệu quả CHƯA ĐO</span>
                    <span className="inline-flex gap-3">
                      <a href="https://vndms.dmptc.gov.vn/" target="_blank" rel="noopener noreferrer" className="underline">VNDMS</a>
                      <a href="https://nchmf.gov.vn/" target="_blank" rel="noopener noreferrer" className="underline">KTTV</a>
                    </span>
                  </div>
                </div>
              )}
            </section>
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
      <TeacherGuideModal
        open={teacherGuideOpen}
        onClose={() => setTeacherGuideOpen(false)}
      />
    </div>
  );
}
