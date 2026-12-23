import { useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Compass,
  ExternalLink,
  HelpCircle,
  Navigation,
  Radio,
  ShieldAlert,
  Volume2,
} from 'lucide-react';
import { LEVEL_COPY } from '../lib/alertEngine';
import { formatDistanceVi, formatEtaVi, formatSpeedVi } from '../lib/geo';
import { VISUAL_TOKENS } from '../lib/visualTokens';
import type { AlertLevel, AlertResult, DirectionStatus, PositionMode } from '../types';

interface AlertPanelProps {
  alert: AlertResult;
  positionMode: PositionMode;
}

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
  const [speaking, setSpeaking] = useState(false);
  const token = VISUAL_TOKENS[alert.level];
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

  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const handleSpeakAction = () => {
    if (!canSpeak) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(`${meta.shortLabel}. ${alert.nextAction}`);
    utter.lang = 'vi-VN';
    utter.rate = 0.96;
    utter.onstart = () => setSpeaking(true);
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utter);
  };

  return (
    <section
      aria-label="Panel mức cảnh báo và lý do tính toán"
      data-testid="alert-panel"
      data-alert-level={alert.level}
      style={{
        backgroundColor: token.surfaceHex,
        borderColor: token.strokeHex,
        borderStyle: token.borderStyle,
        borderWidth: `${token.borderWidthPx}px`,
        color: token.textHex,
      }}
      className={`rounded-xl p-4 transition-colors sm:p-5 ${token.hatchClass}`}
    >
      <div aria-live="polite" className="sr-only">
        Mức cảnh báo hiện tại: {meta.shortLabel}. {alert.nextAction}
      </div>

      {/* Top row */}
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <div
          className="flex items-center gap-2 text-lg font-bold leading-tight sm:text-xl"
          style={{ color: token.textHex }}
        >
          <LevelIcon level={alert.level} />
          <span>
            {token.glyph} {meta.shortLabel.toUpperCase()}
          </span>
        </div>
        <span className="whitespace-nowrap text-xs font-semibold">
          {sourceBadge}
        </span>
      </div>

      <p className="mb-2 text-sm font-medium leading-snug sm:text-base">
        {alert.title}
        {alert.level === 'UNKNOWN_GRAY' && alert.retainedLevel !== 'MONITOR' && alert.retainedLevel !== 'OFF' && (
          <span className="mt-0.5 block text-xs font-semibold">
            Mức gần nhất đang giữ: {LEVEL_COPY[alert.retainedLevel].shortLabel} (giữ nguyên việc cần làm phía dưới).
          </span>
        )}
      </p>

      {/* 1-Line Reason Strip (LỆNH 12) */}
      <p
        data-testid="alert-reason-strip"
        className="mb-3 rounded-lg bg-black/5 px-2.5 py-1.5 font-mono text-[11px] font-semibold leading-snug tabular-nums"
      >
        Lý do: {buildReasonStrip(alert)}
      </p>

      {/* Single prominent Next Action + optional Listen button (LỆNH 23 + 28) */}
      <div
        className="mb-3.5 rounded-lg border p-3.5"
        style={{
          backgroundColor: token.actionBgHex,
          borderColor: token.strokeHex,
          color: token.actionTextHex,
        }}
      >
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold tracking-wide">
            ▶ Một hành động tiếp theo
          </p>
          {canSpeak && (
            <button
              type="button"
              onClick={handleSpeakAction}
              aria-label="Nghe đọc một hành động tiếp theo"
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-900 hover:bg-slate-50"
            >
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              {speaking ? 'Đang đọc…' : 'Nghe hành động'}
            </button>
          )}
        </div>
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
