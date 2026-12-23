import { Activity, AlertTriangle, Smartphone, Zap } from 'lucide-react';
import type { SensorReading, SlipRiskAssessment } from '../types';

interface SlipSensorCardProps {
  sensor: SensorReading;
  slipRisk: SlipRiskAssessment;
  onRequestSensor: () => void;
  onChangeSimulatedSlope: (deg: number) => void;
  onTriggerShake: () => void;
}

export function SlipSensorCard({
  sensor,
  slipRisk,
  onRequestSensor,
  onChangeSimulatedSlope,
  onTriggerShake,
}: SlipSensorCardProps) {
  const toneClass =
    slipRisk.level === 'CRITICAL'
      ? 'bg-[#fee2e2] border-[#b91c1c] text-[#7f1d1d]'
      : slipRisk.level === 'HIGH'
        ? 'bg-[#ffedd5] border-[#c2410c] text-[#7c2d12]'
        : slipRisk.level === 'MEDIUM'
          ? 'bg-[#fef9c3] border-[#a16207] text-[#422006]'
          : 'bg-[#f4f9f4] border-[#b7d6be] text-[#1e4d2b]';

  return (
    <section
      aria-label="Cảm biến độ dốc và cảnh báo trơn trượt"
      className="bg-[#fffdf7] border border-[#dfcfb2] rounded-2xl p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div className="min-w-0">
          <h2 className="text-sm sm:text-base font-extrabold text-[#4a2c14] flex items-center gap-1.5">
            <Smartphone className="w-4 h-4 text-[#1e6b3a] shrink-0" aria-hidden="true" />
            <span>Cảm biến &amp; trơn trượt</span>
          </h2>
          <p className="text-xs text-[#6b4423] mt-0.5">
            {sensor.permission === 'active'
              ? sensor.isSimulated
                ? 'Đang dùng cảm biến mô phỏng độ dốc'
                : 'Đang đọc cảm biến nghiêng/chuyển động'
              : 'Chưa bật cảm biến thiết bị'}
          </p>
        </div>

        <button
          type="button"
          onClick={onRequestSensor}
          className="min-h-[36px] px-3 py-1.5 rounded-lg border border-[#1e6b3a] bg-white text-[#1e6b3a] text-xs font-semibold hover:bg-[#eaf4ec] cursor-pointer whitespace-nowrap shrink-0"
        >
          {sensor.permission === 'active' && !sensor.isSimulated ? 'Bật lại' : 'Cho phép cảm biến'}
        </button>
      </div>

      {/* Slippery risk readout */}
      <div className={`rounded-xl border-2 p-3 ${toneClass}`} data-testid="slip-risk-card" data-slip-level={slipRisk.level}>
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5">
            {slipRisk.level === 'HIGH' || slipRisk.level === 'CRITICAL' ? (
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <Activity className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            Trơn trượt: {slipRisk.label}
          </span>
          <span className="font-mono text-xs font-bold tabular-nums">{slipRisk.score}/100</span>
        </div>
        <p className="mt-1 text-xs leading-snug">{slipRisk.advice}</p>
        {slipRisk.reasons.length > 0 && (
          <ul className="mt-1.5 list-disc pl-4 text-[11px] space-y-0.5 opacity-90">
            {slipRisk.reasons.slice(0, 3).map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        )}
      </div>

      {/* Live sensor values + Desktop simulator */}
      <div className="space-y-2 pt-1">
        <div className="flex items-baseline justify-between gap-2">
          <label htmlFor="slope-sensor-slider" className="text-xs font-semibold text-[#4a2c14]">
            Độ nghiêng / độ dốc địa hình (mô phỏng trên máy tính)
          </label>
          <span className="font-mono text-xs font-bold text-[#4a2c14] tabular-nums">
            {sensor.slopeDeg}°
          </span>
        </div>
        <input
          id="slope-sensor-slider"
          type="range"
          min={0}
          max={45}
          step={1}
          value={Math.min(45, sensor.slopeDeg)}
          onChange={(e) => onChangeSimulatedSlope(Number(e.target.value))}
          className="w-full h-2 accent-[#1e6b3a] cursor-pointer"
        />
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] text-[#6b4423] font-mono tabular-nums">
            Rung lắc: {sensor.accelerationPeak.toFixed(1)} m/s²
          </span>
          <button
            type="button"
            onClick={onTriggerShake}
            className="min-h-[34px] px-3 py-1 rounded-lg border border-[#d6c2a1] bg-white text-[#4a2c14] text-xs font-semibold hover:bg-[#faf2e4] inline-flex items-center gap-1 cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5 text-[#d95f00]" aria-hidden="true" />
            Thử rung / trượt chân
          </button>
        </div>
      </div>

      {sensor.message && (
        <p className="text-[11px] text-[#6b4423] leading-snug">{sensor.message}</p>
      )}
    </section>
  );
}
