import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, Send, Volume2, VolumeX } from 'lucide-react';
import { AlertPanel } from './components/AlertPanel';
import { AssignmentModal } from './components/AssignmentModal';
import { FamilyCard } from './components/FamilyCard';
import { GpsConsentModal } from './components/GpsConsentModal';
import { GreenMapLogo } from './components/GreenMapLogo';
import { MapErrorBoundary } from './components/MapErrorBoundary';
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
import { playWarningChime } from './lib/audioAlert';
import { computeSlipRisk } from './lib/weatherAndRisk';
import type {
  AssignmentProgress,
  EducationalAssignment,
  OpenProvinceId,
  PositionMode,
} from './types';

const PROGRESS_STORAGE_KEY = 'greenmap_assignment_progress_v1';

function loadAssignmentProgress(): Record<string, AssignmentProgress> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, AssignmentProgress>) : {};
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
  const [muted, setMuted] = useState(false);
  const [sentToast, setSentToast] = useState<string | null>(null);

  const selectedProvince = selectedProvinceId ? PROVINCE_BY_ID[selectedProvinceId] : null;
  const accent = selectedProvince?.theme?.accent ?? '#1e6b3a';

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

  const rainCenter = useMemo(() => {
    if (currentFix?.pos) return currentFix.pos;
    if (selectedProvince?.center) {
      return { lat: selectedProvince.center[0], lng: selectedProvince.center[1] };
    }
    return null;
  }, [currentFix?.pos?.lat, currentFix?.pos?.lng, selectedProvince?.center]);

  const { rainMode, setRainMode, rainState, refresh: refreshRain } = useRainMonitor(rainCenter);

  // Determine nearest RiskZone metadata for recurring landslide / slippery factor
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

  // Procedural Web Audio warning chime on hazard/rain escalation (respects mute)
  const prevAlertRef = useRef(alert.level);
  const prevRainRef = useRef(rainState.level);
  useEffect(() => {
    if (!muted && alert.level !== prevAlertRef.current) {
      if (alert.level === 'DANGER_STOP' || alert.level === 'STRONG') {
        playWarningChime('danger');
      } else if (alert.level === 'WARN') {
        playWarningChime('caution');
      }
    }
    prevAlertRef.current = alert.level;
  }, [alert.level, muted]);

  useEffect(() => {
    if (!muted && rainState.level !== prevRainRef.current && rainState.level !== 'CLEAR') {
      playWarningChime('rain');
    }
    prevRainRef.current = rainState.level;
  }, [rainState.level, muted]);

  // Pause automated 2-min demo once it reaches STRONG so presenter can show away-hysteresis
  useEffect(() => {
    if (sim.demoAutoActive && alert.level === 'STRONG') {
      sim.pauseForDemoTarget();
    }
  }, [sim, alert.level]);

  const stopAll = useCallback(() => {
    gps.stop();
    sim.stop();
    sensors.stop();
    resetAll();
    setPositionMode('none');
  }, [gps, sim, sensors, resetAll]);

  // When student clicks into An Giang, Cần Thơ, or Lạng Sơn -> immediately prompt sensor & GPS consent!
  const handleOpenProvince = useCallback(
    (id: OpenProvinceId) => {
      if (id !== selectedProvinceId) {
        stopAll();
        clearFamilyEvents();
      }
      setSelectedProvinceId(id);
      setGpsConsentOpen(true);
      if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
    },
    [selectedProvinceId, stopAll, clearFamilyEvents]
  );

  const handleBackToPicker = useCallback(() => {
    setSelectedProvinceId(null);
    setGpsConsentOpen(false);
    setActiveAssignment(null);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
  }, []);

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

  const handleSendToStudent = useCallback((assignmentId: string) => {
    setAssignmentProgress((prev) => ({
      ...prev,
      [assignmentId]: {
        assignmentId,
        completed: prev[assignmentId]?.completed ?? false,
        score: prev[assignmentId]?.score ?? 0,
        total: prev[assignmentId]?.total ?? 3,
        sentAtMs: Date.now(),
        completedAtMs: prev[assignmentId]?.completedAtMs,
        selectedAnswers: prev[assignmentId]?.selectedAnswers,
      },
    }));
    setSentToast('Đã gửi bài tập tình huống địa phương tới học sinh!');
    window.setTimeout(() => setSentToast(null), 5000);
  }, []);

  // Flag when the student is approaching a recurring landslide zone with an educational assignment
  const nearRecurringAssignment = useMemo(() => {
    if (!nearestRiskMeta?.isRecurring || !nearestRiskMeta.assignmentId) return null;
    const isNear =
      alert.inside ||
      alert.level === 'WARN' ||
      alert.level === 'STRONG' ||
      alert.level === 'DANGER_STOP' ||
      (alert.distanceM !== null && alert.distanceM <= 2000);
    if (!isNear) return null;
    return provinceAssignments.find((a) => a.id === nearestRiskMeta.assignmentId) ?? null;
  }, [nearestRiskMeta, alert.inside, alert.level, alert.distanceM, provinceAssignments]);

  const activeSessionProvinceName =
    positionMode !== 'none' && selectedProvince ? selectedProvince.name : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#fffaf0] text-[#4a2c14]">
      <SafetyBanner />

      {!selectedProvince ? (
        <ProvincePicker
          onOpenProvince={handleOpenProvince}
          activeSessionProvinceName={activeSessionProvinceName}
          onStopActiveSession={stopAll}
          assignmentProgress={assignmentProgress}
        />
      ) : (
        <main className="w-full max-w-[1380px] mx-auto px-3 sm:px-6 py-3 sm:py-5 space-y-4">
          {/* Compact province header matching GreenMap identity */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#e3d3b8]">
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-x-3 gap-y-2 min-w-0">
              <button
                type="button"
                onClick={handleBackToPicker}
                className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[#1e6b3a] bg-[#fffdf7] text-[#1e6b3a] text-sm font-bold hover:bg-[#eaf4ec] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Bản đồ Việt Nam
              </button>
              <div className="hidden md:block">
                <GreenMapLogo compact />
              </div>
              <div className="min-w-0 w-full sm:w-auto">
                <h1 className="text-lg sm:text-xl font-extrabold leading-snug" style={{ color: accent }}>
                  {selectedProvince.name} — An toàn sạt lở, mưa &amp; bài tập địa phương
                </h1>
                <p className="text-xs text-[#6b4423] leading-snug">
                  {selectedProvince.localNote}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? 'Bật âm thanh cảnh báo' : 'Tắt âm thanh cảnh báo'}
                className="min-h-[38px] px-3 py-1.5 rounded-lg border border-[#d6c2a1] bg-[#fffdf7] text-[#4a2c14] text-xs font-semibold hover:bg-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                {muted ? <VolumeX className="w-4 h-4" aria-hidden="true" /> : <Volume2 className="w-4 h-4" aria-hidden="true" />}
                {muted ? 'Đang tắt âm' : 'Âm cảnh báo'}
              </button>
              <button
                type="button"
                onClick={handleRequestGps}
                style={{ backgroundColor: accent }}
                className="min-h-[38px] px-3.5 py-1.5 rounded-lg text-white text-xs font-bold hover:brightness-95 whitespace-nowrap cursor-pointer"
              >
                Cảm biến &amp; GPS
              </button>
            </div>
          </div>

          {sentToast && (
            <div
              className="rounded-xl bg-[#eaf4ec] border border-[#1e6b3a] text-[#144727] px-4 py-2.5 text-sm font-semibold flex items-center gap-2"
              role="status"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{sentToast}</span>
            </div>
          )}

          {/* Weather & Rain alert banner (local + nearby ~14 km) */}
          <RainAlertBanner
            rainState={rainState}
            rainMode={rainMode}
            onChangeRainMode={setRainMode}
            onRefresh={refreshRain}
          />

          {/* Automatic nudge when approaching a recurring landslide zone */}
          {nearRecurringAssignment && (
            <div
              className="rounded-2xl border-2 p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm"
              style={{ borderColor: accent, backgroundColor: selectedProvince.theme?.soft ?? '#fff4e8' }}
              role="alert"
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm font-extrabold text-[#4a2c14] flex items-center gap-2">
                  <BookOpen className="w-4 h-4 shrink-0" style={{ color: accent }} aria-hidden="true" />
                  <span>Em đang tiến gần vùng có sạt lở định kỳ — đã có bài tập dự phòng!</span>
                </p>
                <p className="mt-0.5 text-xs sm:text-sm text-[#6b4423]">
                  {nearRecurringAssignment.title} · Gợi ý địa điểm trú an toàn lân cận ngay trên bản đồ.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveAssignment(nearRecurringAssignment)}
                style={{ backgroundColor: accent }}
                className="min-h-[42px] px-4 py-2 rounded-xl text-white text-sm font-bold hover:brightness-95 whitespace-nowrap cursor-pointer"
              >
                Mở bài tập ngay
              </button>
            </div>
          )}

          {/* Two-zone layout: Map + Safe Landmarks (left) | Alert + Sensor + Assignment + Controls (right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-start">
            <div className="lg:col-span-7 xl:col-span-8 space-y-4">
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

              {/* Recurring Landslide Educational Assignment Card right below map on desktop */}
              <div className="hidden lg:block space-y-4">
                {provinceAssignments.map((assign) => {
                  const prog = assignmentProgress[assign.id];
                  return (
                    <section
                      key={assign.id}
                      aria-label="Bài tập dự phòng vùng sạt lở định kỳ"
                      className="rounded-2xl bg-[#fffdf7] border-2 p-5 shadow-sm"
                      style={{ borderColor: accent }}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold" style={{ color: accent }}>
                            Vùng sạt lở định kỳ · Bài tập giáo dục địa phương
                          </p>
                          <h2 className="mt-1 text-lg font-extrabold text-[#4a2c14]">
                            {assign.title}
                          </h2>
                          <p className="mt-1 text-sm text-[#6b4423] leading-relaxed">
                            {assign.summary}
                          </p>
                          <p className="mt-2 text-xs text-[#6b4423]">
                            {prog?.completed
                              ? `Hoàn thành: ${prog.score}/${prog.total} câu đúng`
                              : prog?.sentAtMs
                                ? 'Đã gửi cho học sinh — đang chờ hoàn thành'
                                : `Gồm ${assign.questions.length} câu hỏi tình huống & ${assign.recommendedBackupIds.length} điểm dự phòng an toàn lân cận.`}
                          </p>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleSendToStudent(assign.id)}
                            className="min-h-[42px] px-4 py-2 rounded-xl border-2 border-[#1e6b3a] bg-white text-[#1e6b3a] text-sm font-bold hover:bg-[#eaf4ec] inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            <Send className="w-4 h-4" aria-hidden="true" />
                            Gửi bài tập
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveAssignment(assign)}
                            style={{ backgroundColor: accent }}
                            className="min-h-[42px] px-4 py-2 rounded-xl text-white text-sm font-bold hover:brightness-95 inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            <BookOpen className="w-4 h-4" aria-hidden="true" />
                            {prog?.completed ? 'Xem lại bài tập' : 'Làm bài tập'}
                          </button>
                        </div>
                      </div>
                    </section>
                  );
                })}

                <RiskZoneList
                  province={selectedProvince}
                  validActive={zoneBundle.validActive}
                  invalidOrExpired={zoneBundle.invalidOrExpired}
                />
              </div>
            </div>

            <div className="lg:col-span-5 xl:col-span-4 space-y-4">
              <AlertPanel alert={alert} positionMode={positionMode} />

              <SlipSensorCard
                sensor={sensors.sensor}
                slipRisk={slipRisk}
                onRequestSensor={() => void sensors.requestPermission()}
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

              {/* Mobile puts Assignments & RiskZoneList below controls */}
              <div className="lg:hidden space-y-4">
                {provinceAssignments.map((assign) => {
                  const prog = assignmentProgress[assign.id];
                  return (
                    <section
                      key={assign.id}
                      aria-label="Bài tập dự phòng vùng sạt lở định kỳ"
                      className="rounded-2xl bg-[#fffdf7] border-2 p-4 shadow-sm"
                      style={{ borderColor: accent }}
                    >
                      <p className="text-xs font-bold" style={{ color: accent }}>
                        Vùng sạt lở định kỳ · Bài tập dự phòng
                      </p>
                      <h2 className="mt-1 text-base font-extrabold text-[#4a2c14]">
                        {assign.title}
                      </h2>
                      <p className="mt-1 text-xs text-[#6b4423] leading-relaxed">
                        {prog?.completed
                          ? `Hoàn thành: ${prog.score}/${prog.total} câu đúng`
                          : `${assign.questions.length} câu hỏi & ${assign.recommendedBackupIds.length} điểm trú an toàn lân cận.`}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleSendToStudent(assign.id)}
                          className="flex-1 min-h-[42px] px-3 py-2 rounded-xl border-2 border-[#1e6b3a] bg-white text-[#1e6b3a] text-xs font-bold cursor-pointer"
                        >
                          Gửi bài tập
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveAssignment(assign)}
                          style={{ backgroundColor: accent }}
                          className="flex-1 min-h-[42px] px-3 py-2 rounded-xl text-white text-xs font-bold cursor-pointer"
                        >
                          {prog?.completed ? 'Xem lại' : 'Làm bài tập'}
                        </button>
                      </div>
                    </section>
                  );
                })}
                <RiskZoneList
                  province={selectedProvince}
                  validActive={zoneBundle.validActive}
                  invalidOrExpired={zoneBundle.invalidOrExpired}
                />
              </div>
            </div>
          </div>

          <footer className="pt-3 mt-4 border-t border-[#e3d3b8] text-xs text-[#6b4423] flex flex-wrap items-center justify-between gap-2">
            <span>
              Bản đồ Việt Nam GreenMap — Ứng dụng học tập &amp; thực hành phòng tránh thiên tai, <strong>không phải cảnh báo chính thức</strong>.
            </span>
            <span>Không lưu vị trí GPS · Tiến độ bài tập lưu cục bộ trên trình duyệt này.</span>
          </footer>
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
        provinceAccent={accent}
        existingProgress={activeAssignment ? assignmentProgress[activeAssignment.id] : undefined}
        onSaveProgress={handleSaveProgress}
        onSendToStudent={handleSendToStudent}
        onClose={() => setActiveAssignment(null)}
      />
    </div>
  );
}
