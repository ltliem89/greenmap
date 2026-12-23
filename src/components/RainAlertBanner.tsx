import { useState } from 'react';
import { ChevronDown, ChevronUp, Cloud, CloudOff, CloudRain, CloudSun, RefreshCw } from 'lucide-react';
import { RAIN_LEVEL_COPY, formatHourMinVi } from '../lib/weatherAndRisk';
import type { RainAlertState, RainMode } from '../types';

interface RainAlertBannerProps {
  rainState: RainAlertState;
  rainMode: RainMode;
  rainNearMeOptIn: boolean;
  isRealGpsActive: boolean;
  isUrgentAlert?: boolean;
  onToggleNearMeOptIn: (checked: boolean) => void;
  onChangeRainMode: (mode: RainMode) => void;
  onRefresh: () => void;
}

// Every label ≤ 3 words (chip budget).
const MODE_OPTIONS: Array<{ id: RainMode; label: string }> = [
  { id: 'live', label: 'Mô hình Open-Meteo' },
  { id: 'sim-clear', label: 'Mẫu: chưa mưa' },
  { id: 'sim-nearby-rain', label: 'Mẫu: mưa lân cận' },
  { id: 'sim-local-rain', label: 'Mẫu: mưa tại chỗ' },
  { id: 'sim-heavy-rain', label: 'Mẫu: mưa lớn' },
];

export function RainAlertBanner({
  rainState,
  rainMode,
  rainNearMeOptIn,
  isRealGpsActive,
  isUrgentAlert = false,
  onToggleNearMeOptIn,
  onChangeRainMode,
  onRefresh,
}: RainAlertBannerProps) {
  const [expandedWhileUrgent, setExpandedWhileUrgent] = useState(false);
  const copy = RAIN_LEVEL_COPY[rainState.level];
  const isUnknown = rainState.level === 'UNKNOWN';

  // Nhãn nguồn luôn đi kèm mức mưa: Mẫu (kịch bản minh họa) khác Mô hình
  // (ước tính Open-Meteo), thiếu dữ liệu thì nói thẳng thiếu dữ liệu.
  const sourcePrefix =
    rainState.source === 'simulated'
      ? 'Mẫu: '
      : rainState.source === 'live'
        ? 'Mô hình: '
        : 'Thiếu dữ liệu: ';
  const compactStatus =
    rainState.level === 'HEAVY_LOCAL_RAIN'
      ? `${sourcePrefix}mưa lớn tại khu vực`
      : rainState.level === 'LOCAL_RAIN'
        ? `${sourcePrefix}có mưa tại khu vực`
        : rainState.level === 'NEARBY_RAIN'
          ? `${sourcePrefix}có mưa lân cận`
          : rainState.level === 'CLEAR'
            ? `${sourcePrefix}chưa có mưa`
            : 'Mưa: thiếu dữ liệu';

  if (isUrgentAlert && !expandedWhileUrgent) {
    return (
      <section
        aria-label="Ước tính mưa"
        data-testid="rain-alert-banner"
        data-rain-level={rainState.level}
        className="flex items-center justify-between gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs text-slate-900"
      >
        <span className="min-w-0 break-words font-bold">{compactStatus}</span>
        <button
          type="button"
          onClick={() => setExpandedWhileUrgent(true)}
          aria-expanded={false}
          className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 font-semibold text-slate-700"
        >
          <span>Xem mưa</span>
          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </section>
    );
  }

  const surfaceClass =
    isUnknown
      ? 'bg-slate-100 border-slate-500 text-slate-900'
      : rainState.level === 'HEAVY_LOCAL_RAIN'
        ? 'bg-[#e0f2fe] border-[#0369a1] text-[#0c4a6e]'
        : rainState.level === 'LOCAL_RAIN'
          ? 'bg-[#eff6ff] border-[#1d4ed8] text-[#1e3a8a]'
          : rainState.level === 'NEARBY_RAIN'
            ? 'bg-[#fef9c3] border-[#a16207] text-[#422006]'
            : 'bg-slate-50 border-slate-300 text-slate-900';

  const Icon =
    isUnknown
      ? CloudOff
      : rainState.level === 'CLEAR'
        ? Cloud
        : rainState.level === 'NEARBY_RAIN'
          ? CloudSun
          : CloudRain;

  const hhmm = formatHourMinVi(rainState.updatedAtMs);
  const sourceLabel =
    rainState.source === 'live'
      ? `Mô hình thời tiết (Open-Meteo) · cập nhật lúc ${hhmm}`
      : rainState.source === 'simulated'
        ? 'KỊCH BẢN MẪU (số minh họa — không phải thời tiết thật)'
        : 'Chưa có dữ liệu thời tiết hiện tại';

  return (
    <section
      aria-label="Ước tính mưa theo mô hình thời tiết"
      data-testid="rain-alert-banner"
      data-rain-level={rainState.level}
      className={`rounded-2xl border-2 p-3.5 sm:p-4 ${surfaceClass}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div className="flex min-w-0 flex-1 items-start gap-2.5">
          <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="min-w-0 break-words text-sm font-extrabold leading-tight sm:text-base">
                {copy.icon} {rainState.headline}
              </span>
              <span className="inline-flex shrink-0 items-center rounded bg-slate-900 px-1.5 py-0.5 text-xs font-extrabold leading-tight text-white">
                {rainState.source === 'simulated'
                  ? 'MẪU — không phải thời tiết thật'
                  : rainState.source === 'live'
                    ? 'MÔ HÌNH Open-Meteo — ước tính, không phải đo tại chỗ'
                    : 'THIẾU DỮ LIỆU'}
              </span>
              {rainState.temperatureC !== null && (
                <span className="text-xs font-semibold tabular-nums opacity-85">
                  · ~{Math.round(rainState.temperatureC)}°C
                </span>
              )}
            </div>
            <p className="mt-1 break-words text-xs leading-snug opacity-95 sm:text-sm">
              {rainState.loading ? 'Đang lấy ước tính mưa theo ô lưới ~5 km…' : rainState.advice}
            </p>
            {rainState.error && (
              <p className="mt-1 text-xs font-semibold underline underline-offset-2">
                {rainState.error}
              </p>
            )}
            <p className="mt-1.5 text-xs opacity-85">
              {sourceLabel}
              {!isUnknown && rainState.nearbyPoints.length > 0 && (
                <>
                  {' · '}
                  4 hướng (~14 km):{' '}
                  {rainState.nearbyPoints
                    .map((pt) => `${pt.directionLabel} ${pt.rainMmH.toFixed(1).replace('.', ',')} mm`)
                    .join(' | ')}
                </>
              )}
            </p>
            <p className="mt-1 text-xs opacity-75">
              Phạm vi: {rainState.scopeLabel} · Ngưỡng 0,2 / 7,5 mm/giờ là đề xuất thử nghiệm — <strong>CHƯA ĐO</strong>.
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onRefresh}
            disabled={rainState.loading || rainMode !== 'live'}
            aria-label="Thử tải lại ước tính mưa"
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg border border-current/25 bg-white/90 px-3 text-xs font-semibold hover:bg-white disabled:opacity-45"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${rainState.loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            {isUnknown ? 'Thử lại' : 'Làm mới'}
          </button>
          {isUrgentAlert && (
            <button
              type="button"
              onClick={() => setExpandedWhileUrgent(false)}
              aria-label="Thu gọn ước tính mưa"
              className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-lg border border-current/25 bg-white/90 px-2 text-xs font-semibold"
            >
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Separate consent toggle for coarse snapped near-me weather (default OFF, locked on real GPS) */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-current/15 pt-2.5">
        <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-xs font-medium">
          <input
            type="checkbox"
            checked={rainNearMeOptIn}
            disabled={isRealGpsActive}
            onChange={(e) => onToggleNearMeOptIn(e.target.checked)}
            className="h-4 w-4 accent-[#0f766e]"
          />
          <span>
            Ước tính mưa quanh điểm mô phỏng (tùy chọn, mặc định tắt — gửi
            tọa độ điểm mô phỏng đã làm tròn ~5 km tới Open-Meteo; chưa có
            điểm mô phỏng thì vẫn dùng tâm tỉnh)
          </span>
        </label>
        {isRealGpsActive && (
          <span className="text-xs font-semibold opacity-80">
            Đang khóa khi bật GPS thật — chỉ ước tính quanh tâm tỉnh, không
            quanh vị trí thật của em.
          </span>
        )}
      </div>

      {/* Scenario switcher */}
      <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-current/15 pt-2">
        <span className="mr-1 text-xs font-bold uppercase tracking-wide opacity-80">Nguồn mưa:</span>
        {MODE_OPTIONS.map((opt) => {
          const active = rainMode === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChangeRainMode(opt.id)}
              className={`min-h-[44px] cursor-pointer break-words rounded-md border px-2.5 py-1 text-center text-xs font-semibold leading-tight transition-colors ${
                active
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-400/50 bg-white/85 text-slate-800 hover:bg-white'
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
