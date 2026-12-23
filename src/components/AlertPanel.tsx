import { AlertOctagon, AlertTriangle, Compass, HelpCircle, Navigation, Radio, ShieldAlert } from 'lucide-react';
import { LEVEL_COPY } from '../lib/alertEngine';
import { formatDistanceVi, formatEtaVi, formatSpeedVi } from '../lib/geo';
import type { AlertLevel, AlertResult, DirectionStatus, PositionMode } from '../types';

interface AlertPanelProps {
  alert: AlertResult;
  positionMode: PositionMode;
}

const LEVEL_THEME: Record<
  AlertLevel,
  { container: string; titleText: string; actionBox: string; hatch: string }
> = {
  OFF: {
    container: 'bg-slate-100 border-2 border-dashed border-slate-400 text-slate-900',
    titleText: 'text-slate-800',
    actionBox: 'bg-white border border-slate-300 text-slate-900',
    hatch: '',
  },
  MONITOR: {
    container: 'bg-[#fef9c3] border-2 border-dashed border-[#ca8a04] text-[#422006]',
    titleText: 'text-[#713f12]',
    actionBox: 'bg-white/90 border border-[#ca8a04] text-[#422006]',
    hatch: '',
  },
  CAUTION_CLOSE: {
    container: 'bg-[#fef3c7] border-2 border-dashed border-[#b45309] text-[#451a03]',
    titleText: 'text-[#78350f]',
    actionBox: 'bg-white/90 border border-[#b45309] text-[#451a03]',
    hatch: '',
  },
  WARN: {
    container: 'bg-[#ffedd5] border-2 border-dashed border-[#ea580c] text-[#431407]',
    titleText: 'text-[#7c2d12]',
    actionBox: 'bg-white/95 border border-[#c2410c] text-[#431407]',
    hatch: 'hatch-warn',
  },
  STRONG: {
    container: 'bg-[#fee2e2] border-2 border-solid border-[#dc2626] text-[#450a0a]',
    titleText: 'text-[#7f1d1d]',
    actionBox: 'bg-white/95 border border-[#dc2626] text-[#450a0a]',
    hatch: 'hatch-strong',
  },
  DANGER_STOP: {
    container: 'bg-[#fecaca] border-[4px] border-double border-[#991b1b] text-[#450a0a]',
    titleText: 'text-[#450a0a]',
    actionBox: 'bg-white border-2 border-[#991b1b] text-[#450a0a]',
    hatch: 'hatch-danger',
  },
  UNKNOWN_GRAY: {
    container: 'bg-slate-200 border-2 border-dotted border-slate-600 text-slate-900',
    titleText: 'text-slate-900',
    actionBox: 'bg-white border border-slate-500 text-slate-900',
    hatch: '',
  },
};

const DIRECTION_LABEL: Record<DirectionStatus, { arrow: string; text: string }> = {
  toward: { arrow: '↑', text: 'Đang hướng tới vùng' },
  away: { arrow: '↓', text: 'Đang đi xa vùng' },
  lateral: { arrow: '→', text: 'Đi ngang / rẽ hướng' },
  stationary: { arrow: '•', text: 'Đứng yên (chưa rõ hướng)' },
  unknown: { arrow: '?', text: 'Chưa rõ hướng' },
};

function LevelIcon({ level }: { level: AlertLevel }) {
  const cls = 'w-6 h-6 shrink-0';
  switch (level) {
    case 'DANGER_STOP':
      return <AlertOctagon className={cls} aria-hidden="true" />;
    case 'STRONG':
      return <ShieldAlert className={cls} aria-hidden="true" />;
    case 'WARN':
      return <AlertTriangle className={cls} aria-hidden="true" />;
    case 'CAUTION_CLOSE':
      return <Compass className={cls} aria-hidden="true" />;
    case 'MONITOR':
      return <Navigation className={cls} aria-hidden="true" />;
    case 'UNKNOWN_GRAY':
      return <HelpCircle className={cls} aria-hidden="true" />;
    default:
      return <Radio className={cls} aria-hidden="true" />;
  }
}

export function AlertPanel({ alert, positionMode }: AlertPanelProps) {
  const theme = LEVEL_THEME[alert.level];
  const meta = LEVEL_COPY[alert.level];
  const dirInfo = DIRECTION_LABEL[alert.directionStatus];
  const sourceBadge =
    positionMode === 'simulation'
      ? '◆ VỊ TRÍ MÔ PHỎNG'
      : positionMode === 'gps'
        ? '◎ GPS TRÊN MÁY NÀY'
        : '○ CHƯA BẬT VỊ TRÍ';

  const timestampLabel = alert.dataTimestampMs
    ? new Date(alert.dataTimestampMs).toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : '—';

  const distanceText = formatDistanceVi(alert.distanceM, alert.inside);
  const accuracyText =
    alert.accuracyM !== null ? `±${Math.round(alert.accuracyM)} m` : 'chưa có';
  const qualityText =
    alert.level === 'OFF'
      ? 'chưa bật'
      : alert.quality === 'good'
        ? 'tốt'
        : alert.quality === 'degraded'
          ? 'suy giảm'
          : 'không đủ tin cậy';

  return (
    <section
      aria-label="Panel mức cảnh báo và hành động tiếp theo"
      data-testid="alert-panel"
      data-alert-level={alert.level}
      className={`rounded-xl p-4 sm:p-5 transition-colors ${theme.container} ${theme.hatch}`}
    >
      {/* Only announce level changes politely for screen readers */}
      <div aria-live="polite" className="sr-only">
        Mức cảnh báo hiện tại: {meta.shortLabel}. {alert.nextAction}
      </div>

      {/* Top row: level icon + shape glyph + label + source indicator */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
        <div className={`flex items-center gap-2 font-bold text-lg sm:text-xl leading-tight ${theme.titleText}`}>
          <LevelIcon level={alert.level} />
          <span>
            {meta.icon} {meta.shortLabel.toUpperCase()}
          </span>
        </div>
        <span className="text-xs font-semibold text-slate-800 whitespace-nowrap">
          {sourceBadge}
        </span>
      </div>

      <p className="text-sm sm:text-base font-medium leading-snug mb-3">
        {alert.title}
        {alert.level === 'UNKNOWN_GRAY' && alert.retainedLevel !== 'MONITOR' && alert.retainedLevel !== 'OFF' && (
          <span className="block mt-0.5 text-xs font-semibold">
            Mức gần nhất đang giữ: {LEVEL_COPY[alert.retainedLevel].shortLabel} (không tự hạ khi mất tín hiệu).
          </span>
        )}
        {alert.pendingDowngrade && (
          <span className="block mt-0.5 text-xs font-semibold">
            Đang giữ mức chống nhấp nháy — cần đi xa hơn hoặc xác nhận thêm.
          </span>
        )}
      </p>

      {/* Single prominent Next Action */}
      <div className={`rounded-lg p-3.5 mb-3.5 ${theme.actionBox}`}>
        <p className="text-xs font-bold tracking-wide text-slate-700 mb-1">
          ▶ Một hành động tiếp theo
        </p>
        <p className="text-base sm:text-lg font-bold leading-snug">
          {alert.nextAction}
        </p>
      </div>

      {/* Structured 6-field readout (tabular numerals) */}
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm border-t border-black/10 pt-3">
        <div>
          <dt className="text-xs font-medium opacity-80">Khoảng cách tới mép vùng</dt>
          <dd className="font-mono font-semibold text-base tabular-nums">
            {distanceText}
            {alert.accuracyM !== null && alert.distanceM !== null && !alert.inside && (
              <span className="font-sans text-xs font-normal opacity-85 ml-1">({accuracyText})</span>
            )}
          </dd>
          {alert.zone && (
            <dd className="text-xs opacity-90 truncate" title={alert.zone.name}>
              {alert.zone.id} · {alert.zone.name}
            </dd>
          )}
        </div>

        <div>
          <dt className="text-xs font-medium opacity-80">Trạng thái hướng đi</dt>
          <dd className="font-semibold text-sm sm:text-base leading-snug">
            <span aria-hidden="true">{dirInfo.arrow} </span>
            {dirInfo.text}
          </dd>
          {alert.angleDiffDeg !== null && (
            <dd className="text-xs font-mono opacity-85 tabular-nums">
              Lệch {Math.round(alert.angleDiffDeg)}° · xác nhận {Math.min(alert.towardStreak, 3)}/3
            </dd>
          )}
        </div>

        <div>
          <dt className="text-xs font-medium opacity-80">Tốc độ</dt>
          <dd className="font-mono font-semibold tabular-nums">
            {formatSpeedVi(alert.speedMps)}
          </dd>
          {alert.etaSec !== null && (
            <dd className="text-xs opacity-85 tabular-nums">
              Tới mép: {formatEtaVi(alert.etaSec)}
            </dd>
          )}
        </div>

        <div>
          <dt className="text-xs font-medium opacity-80">Sai số / độ tươi</dt>
          <dd className="font-mono font-semibold tabular-nums">
            {accuracyText}
            <span className="font-sans text-xs font-normal ml-1">· {qualityText}</span>
          </dd>
          <dd className="text-xs font-mono opacity-85 tabular-nums">
            Mẫu lúc: {timestampLabel}
          </dd>
        </div>
      </dl>

      {alert.quality === 'degraded' && (
        <p className="mt-2.5 text-xs font-semibold bg-white/80 border border-slate-400 rounded-md px-2.5 py-1.5 text-slate-900">
          Vị trí chưa thật chính xác ({accuracyText}) — vẫn cảnh báo học sinh, chưa sinh thẻ gia đình mức 1–2 km.
        </p>
      )}

      <p className="mt-3 text-[11px] opacity-85 leading-snug">
        Ngưỡng đề xuất thử nghiệm (2 km / 1 km / 500 m, đệm +150–200 m) — <strong>CHƯA ĐO</strong>. Tính trên máy, không gửi vị trí.
      </p>
    </section>
  );
}
