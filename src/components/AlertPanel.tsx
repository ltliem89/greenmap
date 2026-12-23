import { AlertOctagon, AlertTriangle, Compass, ExternalLink, HelpCircle, Navigation, Radio, ShieldAlert } from 'lucide-react';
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
  const cls = 'h-6 w-6 shrink-0';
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

export function buildReasonStrip(alert: AlertResult): string {
  if (alert.level === 'OFF') return 'Chưa bật vị trí — bấm Mô phỏng hoặc Bật GPS để xem lý do.';
  if (alert.level === 'UNKNOWN_GRAY') return 'Tín hiệu yếu/cũ → giữ màu xám trung thực, không tự hạ.';
  const streak = Math.min(alert.towardStreak, 3);
  const dots = '●'.repeat(streak) + '○'.repeat(Math.max(0, 3 - streak));
  const parts: string[] = [];
  if (alert.angleDiffDeg !== null) parts.push(`Góc ${Math.round(alert.angleDiffDeg)}°`);
  if (alert.vCloseMps !== null) parts.push(`V tiếp cận ${alert.vCloseMps.toFixed(1).replace('.', ',')} m/s`);
  parts.push(`Mẫu ${dots}`);
  if (alert.pendingDowngrade) parts.push('đang giữ đệm chống nhấp nháy');
  return parts.join(' · ');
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

  const fixAgeSec = alert.fixAgeMs !== null ? Math.max(0, Math.round(alert.fixAgeMs / 1000)) : null;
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
      aria-label="Panel mức cảnh báo và lý do tính toán"
      data-testid="alert-panel"
      data-alert-level={alert.level}
      className={`rounded-xl p-4 transition-colors sm:p-5 ${theme.container} ${theme.hatch}`}
    >
      <div aria-live="polite" className="sr-only">
        Mức cảnh báo hiện tại: {meta.shortLabel}. {alert.nextAction}
      </div>

      {/* Top row */}
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className={`flex items-center gap-2 text-lg font-bold leading-tight sm:text-xl ${theme.titleText}`}>
          <LevelIcon level={alert.level} />
          <span>
            {meta.icon} {meta.shortLabel.toUpperCase()}
          </span>
        </div>
        <span className="whitespace-nowrap text-xs font-semibold text-slate-800">
          {sourceBadge}
        </span>
      </div>

      <p className="mb-2 text-sm font-medium leading-snug sm:text-base">
        {alert.title}
        {alert.level === 'UNKNOWN_GRAY' && alert.retainedLevel !== 'MONITOR' && alert.retainedLevel !== 'OFF' && (
          <span className="mt-0.5 block text-xs font-semibold">
            Mức gần nhất đang giữ: {LEVEL_COPY[alert.retainedLevel].shortLabel} (không tự hạ khi mất tín hiệu).
          </span>
        )}
      </p>

      {/* 1-Line Reason Strip (LỆNH 12) */}
      <p
        data-testid="alert-reason-strip"
        className="mb-3 rounded-lg bg-black/5 px-2.5 py-1.5 font-mono text-[11px] font-semibold leading-snug tabular-nums text-slate-900"
      >
        Lý do: {buildReasonStrip(alert)}
      </p>

      {/* Single prominent Next Action */}
      <div className={`mb-3.5 rounded-lg p-3.5 ${theme.actionBox}`}>
        <p className="mb-1 text-xs font-bold tracking-wide text-slate-700">
          ▶ Một hành động tiếp theo
        </p>
        <p className="text-base font-bold leading-snug sm:text-lg">
          {alert.nextAction}
        </p>
      </div>

      {/* Structured readout */}
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-black/10 pt-3 text-sm">
        <div>
          <dt className="text-xs font-medium opacity-80">Khoảng cách tới mép vùng</dt>
          <dd className="font-mono text-base font-semibold tabular-nums">
            {distanceText}
            {alert.accuracyM !== null && alert.distanceM !== null && !alert.inside && (
              <span className="ml-1 font-sans text-xs font-normal opacity-85">({accuracyText})</span>
            )}
          </dd>
          {alert.zone && (
            <dd className="truncate text-xs opacity-90" title={alert.zone.name}>
              {alert.zone.id} · {alert.zone.name}
            </dd>
          )}
        </div>

        <div>
          <dt className="text-xs font-medium opacity-80">Trạng thái hướng đi</dt>
          <dd className="text-sm font-semibold leading-snug sm:text-base">
            <span aria-hidden="true">{dirInfo.arrow} </span>
            {dirInfo.text}
          </dd>
          {alert.angleDiffDeg !== null && (
            <dd className="font-mono text-xs tabular-nums opacity-85">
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
            <dd className="text-xs tabular-nums opacity-85">
              Tới mép: {formatEtaVi(alert.etaSec)}
            </dd>
          )}
        </div>

        <div>
          <dt className="text-xs font-medium opacity-80">Sai số / độ tươi</dt>
          <dd className="font-mono font-semibold tabular-nums">
            {accuracyText}
            <span className="ml-1 font-sans text-xs font-normal">· {qualityText}</span>
          </dd>
          <dd className="font-mono text-xs tabular-nums opacity-85">
            Mẫu lúc: {timestampLabel}
            {fixAgeSec !== null && ` (${fixAgeSec}s trước)`}
          </dd>
        </div>
      </dl>

      {alert.quality === 'degraded' && (
        <p className="mt-2.5 rounded-md border border-slate-400 bg-white/80 px-2.5 py-1.5 text-xs font-semibold text-slate-900">
          Vị trí chưa thật chính xác ({accuracyText}) — vẫn cảnh báo học sinh, chưa sinh thẻ gia đình mức 1–2 km.
        </p>
      )}

      {/* Official Links Bar (LỆNH 14) */}
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-black/10 pt-2.5 text-[11px] font-semibold">
        <span className="opacity-80">Nguồn chính thức luôn cao hơn:</span>
        <a
          href="https://vndms.dmptc.gov.vn/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 underline underline-offset-2 hover:opacity-80"
        >
          VNDMS <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
        <a
          href="https://nchmf.gov.vn/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 underline underline-offset-2 hover:opacity-80"
        >
          KTTV Quốc gia <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>

      <p className="mt-2 text-[11px] leading-snug opacity-85">
        Ngưỡng đề xuất thử nghiệm (2 km / 1 km / 500 m, đệm +150–200 m) — <strong>CHƯA ĐO</strong>. Tính trên máy — tọa độ GPS không lưu, không gửi đi để tính cảnh báo.
      </p>
    </section>
  );
}
