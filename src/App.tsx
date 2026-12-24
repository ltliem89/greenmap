import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, ExternalLink, Gamepad2, Leaf, Send, WifiOff } from 'lucide-react';
import { GreenMapLogo } from './components/GreenMapLogo';
import { LessonStepStrip, type LessonStep } from './components/LessonStepStrip';
import { MapErrorBoundary } from './components/MapErrorBoundary';
import { ProvinceMap, type TileStatus } from './components/ProvinceMap';
import { ProvincePicker } from './components/ProvincePicker';
import { RainAlertBanner } from './components/RainAlertBanner';
import { RiskLayer } from './components/RiskLayer';
import { RiskZoneList } from './components/RiskZoneList';
import { SafeLandmarksLayer } from './components/SafeLandmarksLayer';
import { SafetyBanner } from './components/SafetyBanner';
import { lessonById, lessonsByProvince } from './game/gameData';
import { loadProgress, recordResult, saveProgress, type GameProgress } from './game/progress';
import type { GameResult } from './game/gameTypes';
import { getProvinceAssignments, getProvinceSafeLandmarks, getProvinceZones, PROVINCE_BY_ID } from './data/greenmapData';
import { useRainMonitor } from './hooks/useRainMonitor';
import type { AssignmentProgress, EducationalAssignment, OpenProvinceId, RainAlertState } from './types';

const PROGRESS_STORAGE_KEY = 'greenmap_assignment_progress_v1';
const APP_VERSION = '0.3.12';

const AssignmentModal = lazy(() => import('./components/AssignmentModal').then((m) => ({ default: m.AssignmentModal })));
const TeacherGuideModal = lazy(() => import('./components/TeacherGuideModal').then((m) => ({ default: m.TeacherGuideModal })));
const LessonHub = lazy(() => import('./game/components/LessonHub').then((m) => ({ default: m.LessonHub })));
const GameShell = lazy(() => import('./game/components/GameShell').then((m) => ({ default: m.GameShell })));

function LazyLoadingNote({ label }: { label: string }) {
  return (
    <div role="status" className="rounded-2xl border border-slate-300 bg-slate-100 p-4 text-sm font-semibold text-slate-800">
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
    const migrated: Record<string, AssignmentProgress> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (!v || typeof v !== 'object') continue;
      migrated[k] = { ...v, markedAtMs: v.markedAtMs ?? v.sentAtMs, sentAtMs: undefined };
    }
    return migrated;
  } catch {
    return {};
  }
}

function detectLowPower(): boolean {
  if (typeof navigator === 'undefined') return false;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string }; deviceMemory?: number }).connection;
  if (conn?.saveData) return true;
  if (conn?.effectiveType === '2g' || conn?.effectiveType === 'slow-2g') return true;
  const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (typeof deviceMemory === 'number' && deviceMemory <= 2) return true;
  if (typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2) return true;
  return false;
}

// Liên kết sâu: ?hub=lang-son hub bài học, ?game=ls-mua-lu một bài, ?map=lang-son bản đồ tỉnh.
function initialView(): { provinceId: OpenProvinceId | null; lessonId: string | null; mapProvinceId: OpenProvinceId | null } {
  if (typeof window === 'undefined') return { provinceId: null, lessonId: null, mapProvinceId: null };
  try {
    const params = new URLSearchParams(window.location.search);
    const game = params.get('game');
    if (game) {
      const lesson = lessonById(game);
      if (lesson) return { provinceId: lesson.provinceId, lessonId: lesson.id, mapProvinceId: null };
    }
    const hub = params.get('hub');
    if (hub === 'lang-son' || hub === 'can-tho' || hub === 'an-giang') return { provinceId: hub, lessonId: null, mapProvinceId: null };
    const map = params.get('map');
    if (map === 'lang-son' || map === 'can-tho' || map === 'an-giang') return { provinceId: null, lessonId: null, mapProvinceId: map };
  } catch { /* bỏ qua tham số hỏng */ }
  return { provinceId: null, lessonId: null, mapProvinceId: null };
}

export default function App() {
  const [initial] = useState(initialView);
  const [selectedProvinceId, setSelectedProvinceId] = useState<OpenProvinceId | null>(initial.mapProvinceId);
  const [gameView, setGameView] = useState<{ provinceId: OpenProvinceId | null; lessonId: string | null }>({ provinceId: initial.provinceId, lessonId: initial.lessonId });
  const [gameProgress, setGameProgress] = useState<GameProgress>(() => loadProgress());
  const [activeAssignment, setActiveAssignment] = useState<EducationalAssignment | null>(null);
  const [assignmentProgress, setAssignmentProgress] = useState<Record<string, AssignmentProgress>>(() => loadAssignmentProgress());
  const [muted, setMuted] = useState(true);
  const [sentToast, setSentToast] = useState<string | null>(null);
  const [teacherGuideOpen, setTeacherGuideOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState<boolean>(() => (typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true));
  const [isOnline, setIsOnline] = useState<boolean>(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [tileDegraded, setTileDegraded] = useState(false);
  const [autoLowPower, setAutoLowPower] = useState<boolean>(() => detectLowPower());
  const [lowPowerOverride, setLowPowerOverride] = useState<boolean | null>(null);
  const lowPower = lowPowerOverride ?? autoLowPower;
  const [zoneViewed, setZoneViewed] = useState(false);
  const [activeStep, setActiveStep] = useState<LessonStep | null>(null);
  const [pickerStepHint, setPickerStepHint] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean; effectiveType?: string } }).connection;
    if (!conn?.addEventListener) return;
    const onChange = () => setAutoLowPower(detectLowPower());
    conn.addEventListener('change', onChange);
    return () => conn.removeEventListener('change', onChange);
  }, []);

  const selectedProvince = selectedProvinceId ? PROVINCE_BY_ID[selectedProvinceId] : null;
  const accent = selectedProvince?.theme?.accent ?? '#0f766e';

  const zoneBundle = useMemo(() => {
    if (!selectedProvinceId) return { all: [], validActive: [], invalidOrExpired: [] };
    return getProvinceZones(selectedProvinceId);
  }, [selectedProvinceId]);

  const safeLandmarks = useMemo(() => (selectedProvinceId ? getProvinceSafeLandmarks(selectedProvinceId) : []), [selectedProvinceId]);
  const provinceAssignments = useMemo(() => (selectedProvinceId ? getProvinceAssignments(selectedProvinceId) : []), [selectedProvinceId]);

  // Mưa ước tính theo tâm tỉnh làm tròn lưới ~5 km; ứng dụng không thu vị trí.
  const rainCenter = useMemo(() => (selectedProvince?.center ? { lat: selectedProvince.center[0], lng: selectedProvince.center[1] } : null), [selectedProvince?.center]);
  const rainScopeLabel = selectedProvince ? `tâm tỉnh ${selectedProvince.name} (lưới ~5 km)` : 'tâm tỉnh';
  const { rainMode, setRainMode, rainState, refresh: refreshRain } = useRainMonitor(rainCenter, rainScopeLabel);

  const displayRainState: RainAlertState = useMemo(() => {
    if (isOnline || rainState.source !== 'live') return rainState;
    return {
      ...rainState, level: 'UNKNOWN', source: 'unavailable', loading: false,
      error: 'Mất mạng — chưa lấy được dữ liệu mưa.',
      localRainMmH: null, nearbyMaxMmH: null, nearbyDirection: null, nearbyPoints: [], temperatureC: null,
      headline: 'Thiếu dữ liệu mưa (mất mạng)',
      advice: 'Chưa rõ không có nghĩa là an toàn. Đang xem sơ đồ và danh sách vùng mô phỏng; nghe bản tin chính thức.',
      updatedAtMs: null,
    };
  }, [isOnline, rainState]);

  useEffect(() => {
    const onOnline = () => { setIsOnline(true); refreshRain(); };
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    setIsOnline(navigator.onLine);
    return () => { window.removeEventListener('online', onOnline); window.removeEventListener('offline', onOffline); };
  }, [refreshRain]);

  useEffect(() => {
    try { window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(assignmentProgress)); } catch { /* quota */ }
  }, [assignmentProgress]);

  const showToast = useCallback((msg: string) => {
    setSentToast(msg);
    window.setTimeout(() => setSentToast(null), 5000);
  }, []);

  const handleOpenProvinceMap = useCallback((id: OpenProvinceId) => {
    setGameView({ provinceId: null, lessonId: null });
    setActiveStep(2);
    setPickerStepHint(null);
    setSelectedProvinceId(id);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
  }, []);

  const handleBackToPicker = useCallback(() => {
    setGameView({ provinceId: null, lessonId: null });
    setActiveStep(1);
    setSelectedProvinceId(null);
    setActiveAssignment(null);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
  }, []);

  const handleOpenLessonHub = useCallback((id: OpenProvinceId) => {
    setSelectedProvinceId(null);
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

  const handleClearAssignmentProgress = useCallback(() => {
    setAssignmentProgress({});
    try { window.localStorage.removeItem(PROGRESS_STORAGE_KEY); } catch { /* bỏ qua */ }
  }, []);

  const handleSaveProgress = useCallback((progress: AssignmentProgress) => {
    setAssignmentProgress((prev) => ({ ...prev, [progress.assignmentId]: progress }));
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
    showToast('Đã đánh dấu giao bài trên máy này (mô phỏng) — chưa gửi tới học sinh.');
  }, [showToast]);

  const completedSteps: boolean[] = [
    selectedProvince !== null || gameView.provinceId !== null,
    zoneViewed,
    gameView.provinceId !== null,
    provinceAssignments.some((a) => assignmentProgress[a.id]?.completed),
    false,
  ];
  const currentStep: LessonStep = activeStep ?? (selectedProvince ? 2 : 1);

  const scrollToAnchor = useCallback((id: string) => {
    const reduced = lowPower || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.setTimeout(() => {
      const el = document.getElementById(id);
      if (!el) return;
      el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      el.focus({ preventScroll: true });
    }, 30);
  }, [lowPower]);

  const handleSelectStep = useCallback((step: LessonStep) => {
    if (step === 1) { handleBackToPicker(); return; }
    if (!selectedProvince) {
      setPickerStepHint(`Chọn tỉnh trước (bước 1) rồi mới tới bước ${step}.`);
      setActiveStep(1);
      return;
    }
    setActiveStep(step);
    if (step === 2) { setZoneViewed(true); scrollToAnchor('lesson-anchor-map'); }
    else if (step === 3) handleOpenLessonHub(selectedProvince.id as OpenProvinceId);
    else if (step === 4) scrollToAnchor('lesson-anchor-assignments');
    else scrollToAnchor('lesson-anchor-zones');
  }, [selectedProvince, handleBackToPicker, handleOpenLessonHub, scrollToAnchor]);

  const handleTileStatusChange = useCallback((status: TileStatus) => setTileDegraded(status === 'degraded'), []);
  const handleRetryConnection = useCallback(() => {
    refreshRain();
    window.dispatchEvent(new Event('greenmap:retry-tiles'));
  }, [refreshRain]);
  const showFallbackPanel = !isOnline || tileDegraded;

  const renderAssignmentCards = (compact?: boolean) =>
    provinceAssignments.map((assign) => {
      const prog = assignmentProgress[assign.id];
      return (
        <section key={assign.id} aria-label="Game tình huống hình ảnh địa phương" className={`rounded-2xl border-2 bg-[#fffdf7] shadow-sm ${compact ? 'p-4' : 'p-5'}`} style={{ borderColor: accent }}>
          <div className={`flex flex-wrap items-start justify-between gap-3 ${compact ? 'flex-col' : ''}`}>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold" style={{ color: accent }}>Mô phỏng học tập · {assign.badgeTitle}</p>
              <h2 className={`mt-1 font-extrabold text-[#4a2c14] ${compact ? 'text-base' : 'text-lg'}`}>{assign.title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#6b4423] sm:text-sm">{assign.summary}</p>
              <p className="mt-1.5 text-xs text-[#6b4423]">
                {prog?.completed
                  ? `Đã chơi: ${prog.score}/${prog.total} màn đúng hành động · ${prog.points ?? prog.score * 100}/${prog.total * 100} điểm`
                  : prog?.markedAtMs
                    ? 'Đã đánh dấu giao bài trên máy này (mô phỏng) — chưa gửi tới học sinh.'
                    : `Gồm ${assign.questions.length} màn chọn hình hai tầng & ${assign.recommendedBackupIds.length} điểm tập kết MINH HỌA.`}
              </p>
            </div>
            <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row">
              <button type="button" onClick={() => handleMarkAssigned(assign.id)} className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#0f766e] bg-white px-3.5 text-xs font-bold text-[#0f766e] hover:bg-teal-50 sm:text-sm">
                <Send className="h-4 w-4" aria-hidden="true" /> Đánh dấu giao bài (mô phỏng)
              </button>
              <button type="button" onClick={() => setActiveAssignment(assign)} style={{ backgroundColor: accent }} className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-bold text-white hover:brightness-95 sm:text-sm">
                <Gamepad2 className="h-4 w-4" aria-hidden="true" /> {prog?.completed ? 'Chơi lại tình huống' : 'Chơi tình huống'}
              </button>
            </div>
          </div>
        </section>
      );
    });

  const renderFallbackPanel = (testId: string) =>
    showFallbackPanel ? (
      <div role="status" data-testid={testId} className="flex flex-col items-stretch gap-2 rounded-xl border-2 border-slate-500 bg-slate-200 px-3 py-2 text-sm text-slate-900 sm:flex-row sm:flex-wrap sm:items-center">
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
            <button type="button" onClick={() => { setZoneViewed(true); scrollToAnchor('lesson-anchor-zones'); }} className="min-h-[44px] min-w-[44px] cursor-pointer rounded-lg border border-slate-700 bg-white px-3 text-sm font-bold text-slate-900">Danh sách vùng</button>
          )}
          <button type="button" onClick={handleRetryConnection} className="min-h-[44px] min-w-[44px] cursor-pointer rounded-lg bg-slate-900 px-3 text-sm font-bold text-white">Thử lại</button>
        </span>
      </div>
    ) : null;

  const lowPowerToggleNode = (
    <button type="button" aria-pressed={lowPower} title="Tắt hiệu ứng nặng cho máy yếu/mạng yếu (saveData tự bật)" onClick={() => setLowPowerOverride(!lowPower)} className={`inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold ${lowPower ? 'border-[#0f766e] bg-[#ecfdf5] text-[#064e3b]' : 'border-[#d6c2a1] bg-[#fffdf7] text-[#4a2c14] hover:bg-white'}`}>
      <Leaf className="h-4 w-4" aria-hidden="true" />
      Tiết kiệm: {lowPower ? 'Bật' : 'Tắt'}{lowPowerOverride === null && autoLowPower ? ' (tự động)' : ''}
    </button>
  );

  const lessonStripNode = (
    <LessonStepStrip currentStep={selectedProvince ? currentStep : 1} completedSteps={selectedProvince ? completedSteps : [false, false, false, false, false]} onSelectStep={handleSelectStep} />
  );

  const provinceMapNode = selectedProvince ? (
    <MapErrorBoundary>
      <ProvinceMap province={selectedProvince} onTileStatusChange={handleTileStatusChange}>
        {(map) => (
          <>
            <RiskLayer map={map} province={selectedProvince} validActive={zoneBundle.validActive} invalidOrExpired={zoneBundle.invalidOrExpired} />
            <SafeLandmarksLayer map={map} landmarks={safeLandmarks} nearbyRainPoints={displayRainState.nearbyPoints} rainLevel={displayRainState.level} />
          </>
        )}
      </ProvinceMap>
    </MapErrorBoundary>
  ) : null;

  const privacyNote = (
    <p className="rounded-xl border border-[#d6c2a1] bg-[#fffdf7] px-3.5 py-2.5 text-xs leading-relaxed text-[#6b4423]">
      Ứng dụng không thu vị trí của em. Vùng nguy cơ và điểm tập kết trên bản đồ là <strong>MÔ PHỎNG/MINH HỌA học tập</strong>, không dùng để quyết định đi/tránh thật — luôn nghe bản tin chính quyền, nhà trường và báo người lớn khi thấy dấu hiệu nguy hiểm.
    </p>
  );

  const toastNode = sentToast ? (
    <div className="flex items-center gap-2 rounded-xl border border-[#0f766e] bg-teal-50 px-4 py-2.5 text-sm font-semibold text-teal-950" role="status">
      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" /><span>{sentToast}</span>
    </div>
  ) : null;

  return (
    <div className={`flex min-h-dvh flex-col bg-[#fffaf0] text-[#4a2c14] ${lowPower ? 'low-power' : ''}`}>
      <SafetyBanner />
      {gameView.provinceId && !selectedProvince ? (
        <Suspense fallback={<LazyLoadingNote label="bài học game hóa" />}>
          {gameView.lessonId && lessonById(gameView.lessonId) ? (
            <GameShell key={gameView.lessonId} lesson={lessonById(gameView.lessonId)!} onExit={() => setGameView({ provinceId: gameView.provinceId, lessonId: null })} onComplete={handleGameComplete} />
          ) : (
            <LessonHub
              provinceName={PROVINCE_BY_ID[gameView.provinceId].name}
              lessons={lessonsByProvince(gameView.provinceId)}
              progress={gameProgress}
              onPlay={(lessonId) => { setGameView({ provinceId: gameView.provinceId, lessonId }); if (typeof window !== 'undefined') window.scrollTo({ top: 0 }); }}
              onOpenMap={() => handleOpenProvinceMap(gameView.provinceId!)}
              onBack={() => setGameView({ provinceId: null, lessonId: null })}
            />
          )}
        </Suspense>
      ) : !selectedProvince ? (
        <>
          <div className="safe-x border-b border-[#e3d3b8] bg-[#fffdf7] py-2">
            <div className="mx-auto max-w-[1380px]">
              {lessonStripNode}
              {pickerStepHint && <p role="status" className="mt-1.5 text-sm font-semibold text-[#9a3412]">{pickerStepHint}</p>}
              {showFallbackPanel && <div className="mt-2">{renderFallbackPanel('offline-fallback-picker')}</div>}
            </div>
          </div>
          <ProvincePicker onOpenProvince={handleOpenLessonHub} onOpenTeacherGuide={() => setTeacherGuideOpen(true)} assignmentProgress={assignmentProgress} appVersion={APP_VERSION} onClearAssignmentProgress={handleClearAssignmentProgress} />
        </>
      ) : isDesktop ? (
        <main className="mx-auto w-full max-w-[1380px] space-y-4 px-6 py-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e3d3b8] pb-3">
            <div className="flex min-w-0 items-center gap-3">
              <button type="button" onClick={handleBackToPicker} className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#0f766e] bg-[#fffdf7] px-3.5 text-sm font-bold text-[#0f766e] hover:bg-teal-50">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Bản đồ Việt Nam
              </button>
              <GreenMapLogo compact />
              <div className="min-w-0">
                <h1 className="break-words text-xl font-extrabold leading-snug" style={{ color: accent }}>{selectedProvince.name} — Vùng nguy cơ mô phỏng, mưa &amp; game tình huống</h1>
                <p className="text-xs leading-snug text-[#6b4423]">{selectedProvince.localNote}</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button type="button" onClick={() => handleOpenLessonHub(selectedProvince.id as OpenProvinceId)} style={{ backgroundColor: accent }} className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold text-white hover:brightness-95">
                <Gamepad2 className="h-4 w-4" aria-hidden="true" /> Bài học game hóa
              </button>
              <button type="button" onClick={() => setTeacherGuideOpen(true)} className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#0f766e] bg-[#fffdf7] px-3 text-xs font-semibold text-[#0f766e] hover:bg-teal-50">
                <BookOpen className="h-4 w-4" aria-hidden="true" /> Góc giáo viên
              </button>
              {lowPowerToggleNode}
            </div>
          </div>
          <div className="rounded-xl border border-slate-300 bg-white/70 p-1.5">{lessonStripNode}</div>
          {renderFallbackPanel('offline-fallback-desktop')}
          {toastNode}
          <RainAlertBanner rainState={displayRainState} rainMode={rainMode} onChangeRainMode={setRainMode} onRefresh={refreshRain} />
          <div className="grid grid-cols-12 items-start gap-5">
            <div className="col-span-7 space-y-4 xl:col-span-8">
              <div id="lesson-anchor-map" tabIndex={-1} className="scroll-mt-2 outline-none">{provinceMapNode}</div>
              {privacyNote}
              <div id="lesson-anchor-zones" tabIndex={-1} className="scroll-mt-2 outline-none" />
              <RiskZoneList province={selectedProvince} validActive={zoneBundle.validActive} invalidOrExpired={zoneBundle.invalidOrExpired} />
            </div>
            <div className="col-span-5 space-y-4 xl:col-span-4">
              <div id="lesson-anchor-assignments" tabIndex={-1} className="scroll-mt-2 outline-none" />
              {renderAssignmentCards(false)}
            </div>
          </div>
          <footer className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#e3d3b8] pt-3 text-xs text-[#6b4423]">
            <span>Bản đồ Việt Nam GreenMap v{APP_VERSION} — <strong>MÔ PHỎNG HỌC TẬP, KHÔNG PHẢI CẢNH BÁO THẬT</strong> · Hiệu quả CHƯA ĐO.</span>
            <span className="inline-flex flex-wrap items-center gap-3">
              <a href="https://vndms.dmptc.gov.vn/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 px-2 font-semibold underline hover:text-[#4a2c14]">VNDMS <ExternalLink className="h-3 w-3" aria-hidden="true" /></a>
              <a href="https://nchmf.gov.vn/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 px-2 font-semibold underline hover:text-[#4a2c14]">KTTV Quốc gia <ExternalLink className="h-3 w-3" aria-hidden="true" /></a>
              <span>Không thu vị trí · Tiến độ bài tập lưu cục bộ.</span>
            </span>
          </footer>
        </main>
      ) : (
        <main className="relative flex w-full flex-1 flex-col">
          <div className="safe-x sticky top-0 z-[850] space-y-1.5 border-b border-[#e3d3b8] bg-[#fffdf7]/95 py-2 backdrop-blur">
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={handleBackToPicker} aria-label="Quay về bản đồ Việt Nam chọn tỉnh" className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-sm font-bold text-[#0f766e] shadow-sm">
                <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" /><span className="break-words">{selectedProvince.name}</span>
              </button>
              <button type="button" onClick={() => handleOpenLessonHub(selectedProvince.id as OpenProvinceId)} style={{ backgroundColor: accent }} className="ml-auto inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-bold text-white shadow-sm">
                <Gamepad2 className="h-4 w-4" aria-hidden="true" /> Bài học
              </button>
            </div>
            {lessonStripNode}
          </div>
          {showFallbackPanel && <div className="px-3 pt-2">{renderFallbackPanel('offline-fallback-mobile')}</div>}
          <div id="lesson-anchor-map" tabIndex={-1} className="outline-none">{provinceMapNode}</div>
          <div className="space-y-3 px-3 py-3">
            <div className="flex flex-wrap items-center gap-1.5">{lowPowerToggleNode}</div>
            {toastNode}
            {privacyNote}
            <RainAlertBanner rainState={displayRainState} rainMode={rainMode} onChangeRainMode={setRainMode} onRefresh={refreshRain} />
            <div id="lesson-anchor-assignments" tabIndex={-1} className="scroll-mt-2 outline-none" />
            {renderAssignmentCards(true)}
            <div id="lesson-anchor-zones" tabIndex={-1} className="scroll-mt-2 outline-none" />
            <RiskZoneList province={selectedProvince} validActive={zoneBundle.validActive} invalidOrExpired={zoneBundle.invalidOrExpired} />
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pb-4 pt-3 text-xs text-slate-700">
              <span>GreenMap v{APP_VERSION} · MÔ PHỎNG HỌC TẬP · Hiệu quả CHƯA ĐO</span>
              <span className="inline-flex gap-3">
                <a href="https://vndms.dmptc.gov.vn/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-2 underline">VNDMS</a>
                <a href="https://nchmf.gov.vn/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-2 underline">KTTV</a>
              </span>
            </div>
          </div>
        </main>
      )}

      {activeAssignment !== null && (
        <Suspense fallback={<div className="fixed inset-0 z-[1300] flex items-center justify-center bg-slate-950/50 p-4"><LazyLoadingNote label="game tình huống" /></div>}>
          <AssignmentModal open={activeAssignment !== null} assignment={activeAssignment} landmarks={safeLandmarks} progress={assignmentProgress[activeAssignment.id] ?? null} muted={muted} onToggleMute={() => setMuted((m) => !m)} onMarkAssigned={handleMarkAssigned} onComplete={handleSaveProgress} onClose={() => setActiveAssignment(null)} />
        </Suspense>
      )}
      {teacherGuideOpen && (
        <Suspense fallback={<div className="fixed inset-0 z-[1350] flex items-center justify-center bg-slate-950/50 p-4"><LazyLoadingNote label="Góc giáo viên" /></div>}>
          <TeacherGuideModal open={teacherGuideOpen} onClose={() => setTeacherGuideOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}
