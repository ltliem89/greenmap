import { CloudRain, CloudSun, RefreshCw, Sun } from 'lucide-react';
import { RAIN_LEVEL_COPY } from '../lib/weatherAndRisk';
import type { RainAlertState, RainMode } from '../types';

interface RainAlertBannerProps {
  rainState: RainAlertState;
  rainMode: RainMode;
  onChangeRainMode: (mode: RainMode) => void;
  onRefresh: () => void;
}

const MODE_OPTIONS: Array<{ id: RainMode; label: string }> = [
  { id: 'live', label: 'Trực tiếp' },
  { id: 'sim-clear', label: 'Nắng' },
  { id: 'sim-nearby-rain', label: 'Mưa lân cận' },
  { id: 'sim-local-rain', label: 'Mưa tại chỗ' },
  { id: 'sim-heavy-rain', label: 'Mưa lớn' },
];

export function RainAlertBanner({
  rainState,
  rainMode,
  onChangeRainMode,
  onRefresh,
}: RainAlertBannerProps) {
  const isWarning = rainState.level !== 'CLEAR';
  const copy = RAIN_LEVEL_COPY[rainState.level];

  const surfaceClass =
    rainState.level === 'HEAVY_LOCAL_RAIN'
      ? 'bg-[#e0f2fe] border-[#0369a1] text-[#0c4a6e]'
      : rainState.level === 'LOCAL_RAIN'
        ? 'bg-[#eff6ff] border-[#1d4ed8] text-[#1e3a8a]'
        : rainState.level === 'NEARBY_RAIN'
          ? 'bg-[#fef9c3] border-[#a16207] text-[#422006]'
          : 'bg-[#f4f9f4] border-[#b7d6be] text-[#1e4d2b]';

  const Icon =
    rainState.level === 'CLEAR'
      ? Sun
      : rainState.level === 'NEARBY_RAIN'
        ? CloudSun
        : CloudRain;

  const sourceLabel =
    rainState.source === 'live'
      ? 'Thời tiết trực tiếp (Open-Meteo)'
      : rainState.source === 'fallback'
        ? 'Ngoại tuyến — kịch bản mẫu mưa lân cận'
        : 'Kịch bản mô phỏng mưa';

  return (
    <section
      aria-label="Cảnh báo mưa tại khu vực và khu vực lân cận"
      data-testid="rain-alert-banner"
      data-rain-level={rainState.level}
      className={`rounded-2xl border-2 p-4 sm:p-4 ${surfaceClass}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <Icon className="w-6 h-6 mt-0.5 shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="text-sm sm:text-base font-extrabold leading-tight">
                {copy.icon} {isWarning ? rainState.headline : 'Thời tiết hiện tại: Chưa có mưa'}
              </span>
              {rainState.temperatureC !== null && (
                <span className="text-xs font-semibold tabular-nums opacity-85">
                  · {Math.round(rainState.temperatureC)}°C
                </span>
              )}
            </div>
            <p className="mt-1 text-xs sm:text-sm leading-snug opacity-95">
              {rainState.loading ? 'Đang kiểm tra lượng mưa tại chỗ và bán kính lân cận ~14 km…' : rainState.advice}
            </p>
            {rainState.error && (
              <p className="mt-1 text-xs font-semibold underline underline-offset-2">
                {rainState.error}
              </p>
            )}
            <p className="mt-1.5 text-[11px] opacity-80">
              {sourceLabel}
              {rainState.nearbyPoints.length > 0 && (
                <>
                  {' · '}
                  Quét 4 hướng: {rainState.nearbyPoints.map((pt) => `${pt.directionLabel} ${pt.rainMmH.toFixed(1).replace('.', ',')} mm`).join(' | ')}
                </>
              )}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={rainState.loading || rainMode !== 'live'}
          aria-label="Cập nhật dữ liệu thời tiết mưa"
          className="min-h-[36px] px-3 py-1.5 rounded-lg bg-white/85 border border-current/25 text-xs font-semibold hover:bg-white inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45 shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${rainState.loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          Làm mới
        </button>
      </div>

      {/* Scenario switcher for testing rain alerts offline or in class */}
      <div className="mt-3 pt-2.5 border-t border-current/15 flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-semibold mr-1 opacity-85">Thử kịch bản mưa:</span>
        {MODE_OPTIONS.map((opt) => {
          const active = rainMode === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChangeRainMode(opt.id)}
              className={`min-h-[32px] px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#4a2c14] text-white border-[#4a2c14]'
                  : 'bg-white/80 text-[#4a2c14] border-[#4a2c14]/25 hover:bg-white'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
