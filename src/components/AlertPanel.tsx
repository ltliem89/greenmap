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
import { LEVEL_COPY, LEVEL_RANK } from '../lib/alertEngine';
import {
  DANGER_INSIDE_PRIMARY_ACTION,
  DIRECTION_CHIPS,
  FAMILY_CHIPS,
  getDistanceBandChip,
  LEVEL_CHIP_COPY,
  SENSOR_CHIPS,
  SOURCE_CHIPS,
} from '../lib/copyAndBudget';
import { formatEtaVi, formatSpeedVi } from '../lib/geo';
import { VISUAL_TOKENS } from '../lib/visualTokens';
import type { AlertLevel, AlertResult, PositionMode } from '../types';
import { SituationStrip } from './SituationStrip';

interface AlertPanelProps {
  alert: AlertResult;
  positionMode: PositionMode;
}

function LevelIcon({ level }: { level: AlertLevel }) {
  const cls = 'h-5 w-5 shrink-0';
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
  if (alert.level === 'OFF') return 'Chưa bật vị trí';
  if (alert.level === 'UNKNOWN_GRAY') return 'Mất hoặc yếu tín hiệu GPS';
  const streak = Math.min(alert.towardStreak, 3);
  const dots = '●'.repeat(streak) + '○'.repeat(Math.max(0, 3 - streak));
  const parts: string[] = [];
  if (alert.angleDiffDeg !== null) parts.push(`Góc ${Math.round(alert.angleDiffDeg)}°`);
  parts.push(`Mẫu ${dots}`);
  if (alert.pendingDowngrade) parts.push('đang giữ mức');
  return parts.join(' · ');
}

export function AlertPanel({ alert, positionMode }: AlertPanelProps) {
  const [speaking, setSpeaking] = useState(false);
  const [selectedChipInfo, setSelectedChipInfo] = useState<string | null>(null);
  const token = VISUAL_TOKENS[alert.level];
  const levelChip = LEVEL_CHIP_COPY[alert.level];
  const meta = LEVEL_COPY[alert.level];
  const dirChip = DIRECTION_CHIPS[alert.directionStatus];
  const distChip = getDistanceBandChip(alert.distanceM, alert.inside);

  const primaryAction =
    alert.level === 'DANGER_STOP' && alert.inside
      ? DANGER_INSIDE_PRIMARY_ACTION
      : alert.directionStatus === 'away' && LEVEL_RANK[alert.level] >= LEVEL_RANK.WARN
        ? 'Tiếp tục đi ra xa'
        : levelChip.primaryAction;

  const afterAction = levelChip.afterAction;

  const sensorChip =
    positionMode === 'simulation'
      ? SENSOR_CHIPS.sim
      : positionMode === 'gps'
        ? alert.level === 'UNKNOWN_GRAY'
          ? SENSOR_CHIPS.gpsLost
          : SENSOR_CHIPS.gpsOk
        : SENSOR_CHIPS.gpsOff;

  const timestampLabel = alert.dataTimestampMs
    ? new Date(alert.dataTimestampMs).toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : '—';

  const fixAgeSec = alert.fixAgeMs !== null ? Math.max(0, Math.round(alert.fixAgeMs / 1000)) : null;
  const accuracyText = alert.accuracyM !== null ? `±${Math.round(alert.accuracyM)}m` : 'chưa có';
  const signalText =
    alert.level === 'OFF'
      ? 'chưa bật'
      : alert.quality === 'good'
        ? 'tín hiệu mới'
        : alert.quality === 'degraded'
          ? 'tín hiệu yếu'
          : 'tín hiệu cũ/mất';

  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const handleSpeakAction = () => {
    if (!canSpeak) return;
    window.speechSynthesis.cancel();
    const text = afterAction ? `${levelChip.chip}. ${primaryAction}. Sau đó: ${afterAction}.` : `${levelChip.chip}. ${primaryAction}.`;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'vi-VN';
    utter.rate = 0.96;
    utter.onstart = () => setSpeaking(true);
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utter);
  };

  const toggleChipInfo = (text: string) => {
    setSelectedChipInfo((cur) => (cur === text ? null : text));
  };

  const chipBtnClass =
    'inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg border border-current/25 bg-white/85 px-2 py-1 text-xs font-bold leading-none text-slate-900 hover:bg-white';

  return (
    <section
      aria-label="Panel mức cảnh báo và hành động"
      data-testid="alert-panel"
      data-alert-level={alert.level}
      style={{
        backgroundColor: token.surfaceHex,
        borderColor: token.strokeHex,
        borderStyle: token.borderStyle,
        borderWidth: `${token.borderWidthPx}px`,
        color: token.textHex,
      }}
      className={`rounded-xl p-3.5 transition-colors sm:p-4 ${token.hatchClass}`}
    >
      <div aria-live="polite" className="sr-only">
        {levelChip.chip}. {primaryAction}. {afterAction ? `Sau đó: ${afterAction}.` : ''}
      </div>

      {/* Row 1: Fixed 3 chips [Mức] [Khoảng cách] [Hướng] */}
      <div className="mb-2.5 flex flex-wrap items-center gap-1.5" role="group" aria-label="Mức, khoảng cách và hướng">
        <button
          type="button"
          onClick={() => toggleChipInfo(levelChip.fullExplain)}
          aria-label={levelChip.fullExplain}
          className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-current/35 bg-white px-2.5 py-1 text-xs font-extrabold text-slate-900"
        >
          <LevelIcon level={alert.level} />
          <span>{levelChip.chip}</span>
        </button>

        <button
          type="button"
          onClick={() => toggleChipInfo(distChip.explain)}
          aria-label={distChip.explain}
          className={chipBtnClass}
        >
          <span className="tabular-nums">{distChip.chip}</span>
        </button>

        <button
          type="button"
          onClick={() => toggleChipInfo(dirChip.explain)}
          aria-label={dirChip.explain}
          className={chipBtnClass}
        >
          <span>{dirChip.label}</span>
        </button>
      </div>

      {/* Row 2: Single big primary action + "Sau đó:" */}
      <div
        className="mb-2.5 rounded-xl border p-3"
        style={{
          backgroundColor: token.actionBgHex,
          borderColor: token.strokeHex,
          color: token.actionTextHex,
        }}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xl font-extrabold leading-tight sm:text-2xl">
              {primaryAction}
            </p>
            {afterAction && (
              <p className="mt-1 text-xs font-bold opacity-95 sm:text-sm">
                Sau đó: {afterAction}
              </p>
            )}
            {levelChip.subNote && (
              <p className="mt-1 text-xs font-semibold opacity-90">
                {levelChip.subNote}
              </p>
            )}
          </div>
          {canSpeak && (
            <button
              type="button"
              onClick={handleSpeakAction}
              aria-label="Nghe hành động"
              className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-bold text-slate-900 hover:bg-slate-50"
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{speaking ? 'Đang đọc' : 'Nghe'}</span>
            </button>
          )}
        </div>
        {alert.level === 'UNKNOWN_GRAY' && alert.retainedLevel !== 'MONITOR' && alert.retainedLevel !== 'OFF' && (
          <p className="mt-1.5 text-xs font-bold">
            Giữ mức trước: {LEVEL_COPY[alert.retainedLevel].shortLabel}
          </p>
        )}
      </div>

      {/* Row 3: Fixed 3 honesty chips [Vùng mô phỏng] [Cảm biến] [Chưa gửi thật] */}
      <div className="mb-2 flex flex-wrap items-center gap-1.5" role="group" aria-label="Nguồn dữ liệu, cảm biến và trạng thái gửi">
        <button
          type="button"
          onClick={() => toggleChipInfo(SOURCE_CHIPS.simZone.explain)}
          aria-label={SOURCE_CHIPS.simZone.explain}
          className={chipBtnClass}
        >
          {SOURCE_CHIPS.simZone.label}
        </button>
        <button
          type="button"
          onClick={() => toggleChipInfo(sensorChip.explain)}
          aria-label={sensorChip.explain}
          className={chipBtnClass}
        >
          {sensorChip.label}
        </button>
        <button
          type="button"
          onClick={() => toggleChipInfo(FAMILY_CHIPS.notSent.explain)}
          aria-label={FAMILY_CHIPS.notSent.explain}
          className={chipBtnClass}
        >
          {FAMILY_CHIPS.notSent.label}
        </button>
      </div>

      {/* Tap-to-explain 1 sentence inline readout */}
      {selectedChipInfo && (
        <p className="mb-2 rounded-lg border border-slate-300 bg-white/95 px-2.5 py-1.5 text-xs font-medium leading-snug text-slate-900">
          {selectedChipInfo}
        </p>
      )}

      {/* 7 Core Situation Visual Cards */}
      <div className="mb-2.5">
        <SituationStrip
          directionStatus={alert.directionStatus}
          angleDiffDeg={alert.angleDiffDeg}
          headingDeg={alert.headingDeg}
          isGray={alert.level === 'UNKNOWN_GRAY'}
          isStop={alert.level === 'DANGER_STOP'}
          hasFamilyCard={alert.familyEvent !== null}
        />
      </div>

      {/* Compact telemetry readout without raw jargon */}
      <details className="rounded-lg border border-black/15 bg-white/60 px-2.5 py-1.5 text-xs text-slate-900">
        <summary className="cursor-pointer font-bold select-none">
          Xem chi tiết ({buildReasonStrip(alert)})
        </summary>
        <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-black/10 pt-2">
          <div>
            <dt className="text-[11px] opacity-75">Mép vùng gần nhất</dt>
            <dd className="font-mono font-semibold tabular-nums">{distChip.approx}</dd>
          </div>
          <div>
            <dt className="text-[11px] opacity-75">Tốc độ</dt>
            <dd className="font-mono font-semibold tabular-nums">{formatSpeedVi(alert.speedMps)}</dd>
          </div>
          <div>
            <dt className="text-[11px] opacity-75">GPS lệch</dt>
            <dd className="font-mono font-semibold tabular-nums">
              {accuracyText} · {signalText}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] opacity-75">Cập nhật</dt>
            <dd className="font-mono font-semibold tabular-nums">
              {timestampLabel}
              {fixAgeSec !== null && ` (${fixAgeSec}s)`}
            </dd>
          </div>
          {alert.etaSec !== null && (
            <div className="col-span-2">
              <dt className="inline text-[11px] opacity-75">Thời gian ước lượng tới mép: </dt>
              <dd className="inline font-semibold tabular-nums">{formatEtaVi(alert.etaSec)}</dd>
            </div>
          )}
        </dl>
      </details>

      {alert.quality === 'degraded' && (
        <p className="mt-2 rounded-md border border-slate-400 bg-white/90 px-2.5 py-1.5 text-xs font-semibold text-slate-900">
          GPS lệch {accuracyText} — tạm chưa tạo thẻ gia đình 1–2 km.
        </p>
      )}

      {/* Official Links Bar */}
      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-black/10 pt-2 text-[11px] font-semibold">
        <span className="opacity-80">Tin chính thức:</span>
        <a
          href="https://vndms.dmptc.gov.vn/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 underline underline-offset-2"
        >
          VNDMS <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
        <a
          href="https://nchmf.gov.vn/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 underline underline-offset-2"
        >
          KTTV <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
        <span className="opacity-75">· Ngưỡng đề xuất CHƯA ĐO</span>
      </div>
    </section>
  );
}
