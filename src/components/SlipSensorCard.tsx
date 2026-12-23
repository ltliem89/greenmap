import { useState } from 'react';
import { Activity, AlertTriangle, ChevronDown, ChevronUp, Compass, Smartphone, Zap } from 'lucide-react';
import type { SensorReading, SlipRiskAssessment } from '../types';

interface SlipSensorCardProps {
  sensor: SensorReading;
  slipRisk: SlipRiskAssessment;
  isUrgentAlert?: boolean;
  onRequestSensor: () => void;
  onToggleMotionOptIn: (checked: boolean) => void;
  onChangeSimulatedSlope: (deg: number) => void;
  onTriggerShake: () => void;
}

export function SlipSensorCard({
  sensor,
  slipRisk,
  isUrgentAlert = false,
  onRequestSensor,
  onToggleMotionOptIn,
  onChangeSimulatedSlope,
  onTriggerShake,
}: SlipSensorCardProps) {
  const [expandedWhileUrgent, setExpandedWhileUrgent] = useState(false);

  if (isUrgentAlert && !expandedWhileUrgent) {
    return (
      <section
        aria-label="Cảm biến và trơn trượt"
        className="flex items-center justify-between gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900"
      >
        <span className="min-w-0 break-words font-bold">
          Trơn trượt: {slipRisk.label} ({slipRisk.score}/100)
        </span>
        <button
          type="button"
          onClick={() => setExpandedWhileUrgent(true)}
          aria-expanded={false}
          className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-1 break-words rounded-md border border-slate-300 px-2.5 py-1 text-center font-semibold text-slate-700"
        >
          <span>Cảm biến</span>
          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </section>
    );
  }

  const toneClass =
    slipRisk.level === 'CRITICAL'
      ? 'bg-[#fee2e2] border-[#b91c1c] text-[#7f1d1d]'
      : slipRisk.level === 'HIGH'
        ? 'bg-[#ffedd5] border-[#c2410c] text-[#7c2d12]'
        : slipRisk.level === 'MEDIUM'
          ? 'bg-[#fef9c3] border-[#a16207] text-[#422006]'
          : 'bg-slate-50 border-slate-300 text-slate-900';

  const compassPoor =
    sensor.compass.accuracyDeg !== null &&
    (sensor.compass.accuracyDeg < 0 || sensor.compass.accuracyDeg > 50);

  const realSensorActive = sensor.permission === 'active' && !sensor.isSimulated;

  return (
    <section
      aria-label="Cảm biến góc nghiêng máy và điểm minh họa trơn trượt"
      className="space-y-3 rounded-2xl border border-[#dfcfb2] bg-[#fffdf7] p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div className="min-w-0">
          <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-[#4a2c14] sm:text-base">
            <Smartphone className="h-4 w-4 shrink-0 text-[#0f766e]" aria-hidden="true" />
            <span>Cảm biến &amp; điểm minh họa trơn trượt</span>
          </h2>
          <p className="mt-0.5 text-xs text-[#6b4423]">
            {sensor.permission === 'paused_hidden'
              ? 'Đã tạm dừng khi ẩn ứng dụng'
              : sensor.permission === 'active'
                ? sensor.isSimulated
                  ? 'Đang mô phỏng độ nghiêng máy (không phải dốc mặt đường)'
                  : 'Đang đọc cảm biến hướng/nghiêng trên thiết bị'
                : 'Chưa bật cảm biến thiết bị'}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onRequestSensor}
            className="min-h-[44px] min-w-[44px] cursor-pointer break-words rounded-lg border border-[#0f766e] bg-white px-3 py-2 text-center text-xs font-semibold text-[#0f766e] hover:bg-teal-50"
          >
            {realSensorActive ? 'Bật lại' : 'Bật cảm biến hướng'}
          </button>
          {isUrgentAlert && (
            <button
              type="button"
              onClick={() => setExpandedWhileUrgent(false)}
              aria-label="Thu gọn cảm biến"
              className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-2 text-xs font-semibold text-slate-700"
            >
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Illustrative slip risk readout (neutral LOW state, never affirmative green) */}
      <div className={`rounded-xl border-2 p-3 ${toneClass}`} data-testid="slip-risk-card" data-slip-level={slipRisk.level}>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold sm:text-sm">
            {slipRisk.level === 'HIGH' || slipRisk.level === 'CRITICAL' ? (
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <Activity className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            Trơn trượt (minh họa): {slipRisk.label}
          </span>
          <span className="font-mono text-xs font-bold tabular-nums">{slipRisk.score}/100</span>
        </div>
        <p className="mt-1 text-xs leading-snug">{slipRisk.advice}</p>
        {slipRisk.reasons.length > 0 && (
          <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-xs opacity-90">
            {slipRisk.reasons.slice(0, 3).map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        )}
      </div>

      {/* Separate Display-Only Compass Readout (forAlert: false) */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
            <Compass className="h-4 w-4 text-slate-500" aria-hidden="true" />
            La bàn tham khảo (không dùng tính cảnh báo)
          </span>
          <span className={`font-mono font-bold tabular-nums ${compassPoor ? 'text-slate-400' : 'text-slate-900'}`}>
            {sensor.compass.headingDeg !== null ? `${sensor.compass.headingDeg}°` : '—'}
          </span>
        </div>
        {sensor.compass.source !== 'none' ? (
          <p className="mt-1 text-xs text-slate-600">
            Nguồn: {sensor.compass.source === 'ios-webkit' ? 'iOS WebKit' : 'Android tuyệt đối'}
            {sensor.compass.accuracyDeg !== null && ` · Lệch ±${sensor.compass.accuracyDeg}°`}
            {compassPoor && ' — tín hiệu yếu, hãy xoay máy hình số 8 để hiệu chuẩn.'}
          </p>
        ) : (
          <p className="mt-1 text-xs text-slate-500">
            Chưa có la bàn tuyệt đối. Hướng cảnh báo chỉ dùng hướng di chuyển GPS.
          </p>
        )}
      </div>

      {/* Separate opt-in motion detection checkbox */}
      <label className="flex min-h-[48px] cursor-pointer items-center gap-2 py-1 text-xs text-slate-800">
        <input
          type="checkbox"
          checked={sensor.motionEnabled}
          onChange={(e) => onToggleMotionOptIn(e.target.checked)}
          className="h-5 w-5 shrink-0 cursor-pointer accent-[#0f766e]"
        />
        <span>
          Bật cảm biến rung/chuyển động (tùy chọn):{' '}
          <strong className="tabular-nums">
            {sensor.motionEnabled
              ? sensor.motionClass === 'moving'
                ? 'Đang di chuyển'
                : sensor.motionClass === 'stationary'
                  ? 'Đứng yên'
                  : 'Đang đo'
              : 'Đang tắt'}
          </strong>
        </span>
      </label>

      {/* Phone tilt slider — honest copy & locked while real sensor is active */}
      <div className="space-y-2 pt-1">
        <div className="flex items-baseline justify-between gap-2">
          <label htmlFor="slope-sensor-slider" className="flex min-h-[44px] min-w-0 cursor-pointer items-center break-words text-xs font-semibold text-[#4a2c14]">
            Độ nghiêng máy (không phải dốc mặt đường) — mô phỏng
          </label>
          <span className="font-mono text-xs font-bold tabular-nums text-[#4a2c14]">
            {sensor.slopeDeg}°
          </span>
        </div>
        <input
          id="slope-sensor-slider"
          type="range"
          min={0}
          max={45}
          step={1}
          disabled={realSensorActive}
          value={Math.min(45, sensor.slopeDeg)}
          onChange={(e) => onChangeSimulatedSlope(Number(e.target.value))}
          className="h-11 w-full cursor-pointer accent-[#0f766e] disabled:cursor-not-allowed disabled:opacity-50"
        />
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs tabular-nums text-[#6b4423]">
            Rung thiết bị: {sensor.accelerationPeak.toFixed(1)} m/s²
          </span>
          <button
            type="button"
            onClick={onTriggerShake}
            className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1 break-words rounded-lg border border-[#d6c2a1] bg-white px-3 py-1 text-center text-xs font-semibold text-[#4a2c14] hover:bg-[#faf2e4]"
          >
            <Zap className="h-3.5 w-3.5 text-[#d95f00]" aria-hidden="true" />
            Thử rung máy
          </button>
        </div>
      </div>

      {sensor.message && (
        <p className="text-xs leading-snug text-[#6b4423]">{sensor.message}</p>
      )}
    </section>
  );
}
