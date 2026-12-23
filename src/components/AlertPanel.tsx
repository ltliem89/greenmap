import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Compass,
  ExternalLink,
  HelpCircle,
  Navigation,
  Radio,
  ShieldAlert,
  Vibrate,
  VibrateOff,
  Volume2,
} from 'lucide-react';
import { useVibrationPreference } from '../hooks/useDeviceSensors';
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

function getPrimaryAction(alert: AlertResult): string {
  if (alert.level === 'DANGER_STOP' && alert.inside) return DANGER_INSIDE_PRIMARY_ACTION;
  if (alert.directionStatus === 'away' && LEVEL_RANK[alert.level] >= LEVEL_RANK.WARN) {
    return 'Tiếp tục đi ra xa';
  }
  return LEVEL_CHIP_COPY[alert.level].primaryAction;
}

function getSensorChip(alert: AlertResult, positionMode: PositionMode) {
  if (positionMode === 'simulation') return SENSOR_CHIPS.sim;
  if (positionMode === 'gps') {
    return alert.level === 'UNKNOWN_GRAY' ? SENSOR_CHIPS.gpsLost : SENSOR_CHIPS.gpsOk;
  }
  return SENSOR_CHIPS.gpsOff;
}

/**
 * Mobile vibration toggle (Việc 4): ≥44×44px, takes effect immediately and
 * is kept for the session via the shared store in audioAlert — every toggle
 * instance (collapsed sheet / AlertPanel / SimulationControls) stays in sync.
 */
export function VibrationToggle({ compact = false }: { compact?: boolean }) {
  const { vibrationEnabled, vibrationSupported, toggleVibration } = useVibrationPreference();
  const label = !vibrationSupported
    ? 'Rung: Không hỗ trợ'
    : vibrationEnabled
      ? 'Rung: Bật'
      : 'Rung: Tắt';
  return (
    <button
      type="button"
      disabled={!vibrationSupported}
      onClick={toggleVibration}
      aria-pressed={vibrationSupported ? vibrationEnabled : undefined}
      aria-label={
        !vibrationSupported
          ? 'Rung không được hỗ trợ trên thiết bị này'
          : vibrationEnabled
            ? 'Tắt rung cảnh báo'
            : 'Bật rung cảnh báo'
      }
      title={
        vibrationSupported
          ? 'Bật/tắt rung cảnh báo, giữ trong phiên này'
          : 'Thiết bị này không hỗ trợ rung trình duyệt'
      }
      className={`relative z-20 inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-bold leading-tight text-slate-900 disabled:cursor-not-allowed disabled:opacity-60 ${
        vibrationEnabled && vibrationSupported
          ? 'border-slate-400 bg-white hover:bg-slate-50'
          : 'border-dashed border-slate-500 bg-slate-100 hover:bg-slate-200'
      }`}
    >
      {vibrationEnabled && vibrationSupported ? (
        <Vibrate className="h-4 w-4 shrink-0" aria-hidden="true" />
      ) : (
        <VibrateOff className="h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      <span className="break-words">{compact ? 'Rung' : label}</span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Mobile bottom sheet — 3 detents, Pointer Events drag (Việc 4 + 5)  */
/* ------------------------------------------------------------------ */

export type SheetDetent = 'collapsed' | 'half' | 'full';

const SHEET_DETENT_ORDER: SheetDetent[] = ['collapsed', 'half', 'full'];

/**
 * Collapsed height is `auto` (capped at 40dvh in MobileBottomSheet) so the
 * summary + primary CTA are never cut by a fixed pixel height — landscape
 * and 150% font included; half 52dvh; full 86dvh.
 */
export const SHEET_DETENT_CSS_HEIGHT: Record<SheetDetent, string> = {
  collapsed: 'auto',
  half: '52dvh',
  full: '86dvh',
};

/** Max height for the collapsed (auto-height) sheet. */
export const SHEET_COLLAPSED_MAX_HEIGHT = '40dvh';

export function sheetDetentHeightPx(
  detent: SheetDetent,
  viewportHeightPx: number,
  measuredCollapsedHeightPx?: number
): number {
  if (detent === 'collapsed' && measuredCollapsedHeightPx && measuredCollapsedHeightPx > 0) {
    return measuredCollapsedHeightPx;
  }
  if (!Number.isFinite(viewportHeightPx) || viewportHeightPx <= 0) {
    return detent === 'collapsed' ? 152 : 0;
  }
  switch (detent) {
    case 'collapsed':
      // Estimate only until the auto-height sheet has been measured;
      // the real collapsed height comes from the DOM (see MobileBottomSheet).
      return Math.min(152, viewportHeightPx * 0.25);
    case 'half':
      return viewportHeightPx * 0.52;
    case 'full':
      return viewportHeightPx * 0.86;
  }
}

export function nearestSheetDetent(
  heightPx: number,
  viewportHeightPx: number,
  measuredCollapsedHeightPx?: number
): SheetDetent {
  let best: SheetDetent = 'collapsed';
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const detent of SHEET_DETENT_ORDER) {
    const distance = Math.abs(
      sheetDetentHeightPx(detent, viewportHeightPx, measuredCollapsedHeightPx) - heightPx
    );
    if (distance < bestDistance) {
      bestDistance = distance;
      best = detent;
    }
  }
  return best;
}

export function stepSheetDetent(detent: SheetDetent, delta: 1 | -1): SheetDetent {
  const index = SHEET_DETENT_ORDER.indexOf(detent);
  const next = Math.max(0, Math.min(SHEET_DETENT_ORDER.length - 1, index + delta));
  return SHEET_DETENT_ORDER[next];
}

const SHEET_DETENT_LABEL: Record<SheetDetent, string> = {
  collapsed: 'Thu gọn',
  half: 'Mở vừa',
  full: 'Mở rộng',
};

function getViewportHeightPx(): number {
  if (typeof window === 'undefined') return 0;
  return window.visualViewport?.height ?? window.innerHeight;
}

export interface MobileBottomSheetProps {
  detent: SheetDetent;
  onDetentChange: (detent: SheetDetent) => void;
  /** Always-visible sticky header (drag handle area). Use CollapsedAlertSummary when collapsed. */
  header: ReactNode;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
}

/**
 * Draggable 3-detent bottom sheet. Collapsed is height:auto capped at
 * 40dvh (header scrolls internally only past that cap, so the CTA is never
 * cut); dragging follows the finger via Pointer Events and
 * snaps to the nearest detent on release. A click fired right after a drag
 * is swallowed so the sheet never flips detent after a swipe. Tapping the
 * header (outside inner buttons) cycles collapsed → half → full → collapsed;
 * the grip is also a keyboard slider (↑/↓ step, Home/End, Enter/Space cycle).
 * Detent state lives in the parent, so rotating the device keeps the detent.
 */
export function MobileBottomSheet({
  detent,
  onDetentChange,
  header,
  children,
  className = '',
  ariaLabel = 'Bảng điều khiển và bài tập',
}: MobileBottomSheetProps) {
  const [dragHeightPx, setDragHeightPx] = useState<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  // Real auto-height of the collapsed sheet, measured from the DOM so drag
  // start / snap thresholds match what is actually on screen.
  const collapsedHeightPxRef = useRef<number | undefined>(undefined);
  const dragRef = useRef<{
    pointerId: number;
    startY: number;
    startHeightPx: number;
    moved: boolean;
  } | null>(null);
  const suppressClickUntilRef = useRef(0);

  // Rotating / resizing mid-drag: drop the pixel height, keep the detent.
  useEffect(() => {
    const onResize = () => {
      dragRef.current = null;
      setDragHeightPx(null);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Measure the collapsed auto-height whenever it is on screen (rotation,
  // font scaling and CTA presence all change it).
  useEffect(() => {
    if (detent !== 'collapsed' || dragHeightPx !== null) return;
    const section = sectionRef.current;
    if (!section) return;
    const measure = () => {
      const h = section.getBoundingClientRect().height;
      if (h > 0) collapsedHeightPxRef.current = h;
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(section);
    return () => ro.disconnect();
  }, [detent, dragHeightPx]);

  const cycleDetent = () => {
    onDetentChange(detent === 'full' ? 'collapsed' : stepSheetDetent(detent, 1));
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!e.isPrimary) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if ((e.target as HTMLElement).closest('input, select, textarea')) return;
    dragRef.current = {
      pointerId: e.pointerId,
      startY: e.clientY,
      // Measured height first: collapsed is auto-height, formulas only
      // estimate it before the first measure.
      startHeightPx:
        sectionRef.current?.getBoundingClientRect().height ||
        sheetDetentHeightPx(detent, getViewportHeightPx(), collapsedHeightPxRef.current),
      moved: false,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Pointer capture is best-effort; move/up still fire on the header.
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const deltaY = drag.startY - e.clientY;
    if (Math.abs(deltaY) > 6) drag.moved = true;
    if (!drag.moved) return;
    const viewportHeightPx = getViewportHeightPx();
    const minPx = sheetDetentHeightPx('collapsed', viewportHeightPx, collapsedHeightPxRef.current);
    const maxPx = sheetDetentHeightPx('full', viewportHeightPx);
    setDragHeightPx(Math.max(minPx, Math.min(maxPx, drag.startHeightPx + deltaY)));
  };

  const finishDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const wasDragged = drag.moved;
    const finalHeightPx = dragHeightPx ?? drag.startHeightPx;
    dragRef.current = null;
    setDragHeightPx(null);
    if (!wasDragged) return;
    // Swallow the click that follows this swipe so it cannot flip the detent.
    suppressClickUntilRef.current = Date.now() + 400;
    const next = nearestSheetDetent(
      finalHeightPx,
      getViewportHeightPx(),
      collapsedHeightPxRef.current
    );
    if (next !== detent) onDetentChange(next);
  };

  const handleClickCapture = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (Date.now() < suppressClickUntilRef.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const handleHeaderClick = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (Date.now() < suppressClickUntilRef.current) return;
    if ((e.target as HTMLElement).closest('button, a, input, select, textarea, label, [data-sheet-no-cycle]')) {
      return;
    }
    cycleDetent();
  };

  const handleGripKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    switch (e.key) {
      case 'ArrowUp':
        e.preventDefault();
        onDetentChange(stepSheetDetent(detent, 1));
        break;
      case 'ArrowDown':
        e.preventDefault();
        onDetentChange(stepSheetDetent(detent, -1));
        break;
      case 'Home':
        e.preventDefault();
        onDetentChange('collapsed');
        break;
      case 'End':
        e.preventDefault();
        onDetentChange('full');
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        cycleDetent();
        break;
      default:
        break;
    }
  };

  const isCollapsedIdle = detent === 'collapsed' && dragHeightPx === null;

  return (
    <section
      ref={sectionRef}
      aria-label={ariaLabel}
      data-testid="mobile-bottom-sheet"
      data-detent={detent}
      data-dragging={dragHeightPx !== null ? 'true' : undefined}
      className={`relative flex flex-col overflow-hidden motion-safe:transition-[height,max-height] motion-safe:duration-200 motion-safe:ease-out ${className}`}
      style={{
        // Collapsed: height auto (fits summary + CTA), capped at 40dvh.
        height: dragHeightPx !== null ? `${dragHeightPx}px` : SHEET_DETENT_CSS_HEIGHT[detent],
        maxHeight: isCollapsedIdle ? SHEET_COLLAPSED_MAX_HEIGHT : undefined,
        transition: dragHeightPx !== null ? 'none' : undefined,
        paddingLeft: 'env(safe-area-inset-left)',
        paddingRight: 'env(safe-area-inset-right)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      {/*
        Grip: narrow centered 96×44px target (44px kept in landscape too),
        so it never covers the Rung toggle at the header's right edge.
        It lives outside the scrollable header so it cannot scroll away;
        drag handlers are shared with the header.
      */}
      <div
        role="slider"
        tabIndex={0}
        aria-label="Kéo để mở rộng hoặc thu gọn bảng thông tin"
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={2}
        aria-valuenow={SHEET_DETENT_ORDER.indexOf(detent)}
        aria-valuetext={SHEET_DETENT_LABEL[detent]}
        onKeyDown={handleGripKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onLostPointerCapture={finishDrag}
        onClickCapture={handleClickCapture}
        onClick={handleHeaderClick}
        className="absolute left-1/2 top-0 z-30 flex h-11 w-24 -translate-x-1/2 cursor-grab touch-none items-start justify-center rounded-b-xl pt-1.5 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-slate-900 active:cursor-grabbing"
      >
        <span className="h-1 w-9 rounded-full bg-slate-300" aria-hidden="true" />
      </div>
      <div
        className="sticky top-0 z-20 min-h-0 shrink overflow-y-auto overscroll-contain select-none bg-inherit [scrollbar-width:thin]"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onLostPointerCapture={finishDrag}
        onClickCapture={handleClickCapture}
        onClick={handleHeaderClick}
      >
        {header}
      </div>
      <div
        data-sheet-content="true"
        className={
          isCollapsedIdle
            ? // Collapsed auto-height must fit the header only: the mounted
              // (inert) content takes no space until the sheet opens/drags.
              'h-0 max-h-0 shrink-0 overflow-hidden'
            : `min-h-0 flex-1 ${
                detent === 'collapsed'
                  ? 'overflow-hidden'
                  : 'overflow-y-auto overscroll-contain'
              }`
        }
      >
        {children}
      </div>
    </section>
  );
}

export interface CollapsedAlertSummaryProps {
  alert: AlertResult;
  positionMode: PositionMode;
  /** Optional one-hand primary CTA (≥52px) shown in the collapsed sheet. */
  primaryCta?: { label: string; onClick: () => void };
}

/**
 * Collapsed-sheet summary: level + distance + direction, the primary action
 * (never truncated), the honesty sub-note, simulation labels, the vibration
 * toggle and the primary CTA — the sheet is height:auto (max 40dvh), so
 * nothing is cut in landscape either. This header sits OUTSIDE the inert
 * sheet content, so its sr-only live region announces level changes while
 * collapsed (AlertPanel's own live region is inside the inert subtree then).
 */
export function CollapsedAlertSummary({ alert, positionMode, primaryCta }: CollapsedAlertSummaryProps) {
  const levelChip = LEVEL_CHIP_COPY[alert.level];
  const dirChip = DIRECTION_CHIPS[alert.directionStatus];
  const distChip = getDistanceBandChip(alert.distanceM, alert.inside);
  const sensorChip = getSensorChip(alert, positionMode);
  const primaryAction = getPrimaryAction(alert);
  const afterAction = levelChip.afterAction;
  const subNote = levelChip.subNote;

  const chipSpanClass =
    'inline-flex items-center gap-1 break-words rounded px-1.5 py-0.5 text-xs font-bold leading-tight';
  const metaSpans = (
    <>
      <span className={`${chipSpanClass} bg-slate-100 text-slate-800`}>
        {SOURCE_CHIPS.simZone.label}
      </span>
      <span className={`${chipSpanClass} bg-slate-100 text-slate-800`}>{sensorChip.label}</span>
      <span className={`${chipSpanClass} bg-slate-100 text-slate-800`}>
        {FAMILY_CHIPS.notSent.label}
      </span>
    </>
  );

  return (
    <div className="space-y-0.5 px-3 pb-1.5 pt-[18px] [@media(max-height:460px)]:pt-1.5">
      {/* Live region outside the inert sheet content (see doc comment). */}
      <div aria-live="polite" className="sr-only">
        {levelChip.chip}. {primaryAction}. {afterAction ? `Sau đó: ${afterAction}.` : ''}
      </div>
      {/* Row 1: [Mức] [Khoảng cách] [Hướng] + rung */}
      <div className="flex flex-wrap items-center gap-1">
        <span className={`${chipSpanClass} bg-slate-900 font-extrabold text-white`}>
          <LevelIcon level={alert.level} />
          {levelChip.chip}
        </span>
        <span className={`${chipSpanClass} border border-slate-300 bg-slate-50 tabular-nums text-slate-900`}>
          {distChip.chip}
        </span>
        {/* UNKNOWN_GRAY: direction is already "chưa rõ" in the distance chip
            + sub-note; dropping this redundant chip keeps the sheet at
            27 ≤ 28 static words. Buttons (rung/CTA) stay. */}
        {alert.level !== 'UNKNOWN_GRAY' && (
          <span className={`${chipSpanClass} border border-slate-300 bg-slate-50 text-slate-900`}>
            {dirChip.label}
          </span>
        )}
        <span className="ml-auto">
          <VibrationToggle compact />
        </span>
      </div>

      {/* Row 2: primary action, never truncated + honesty line */}
      <div className="min-w-0">
        <p className="break-words text-[clamp(1.125rem,5.5vw,1.25rem)] font-extrabold leading-tight text-slate-950">
          {primaryAction}
        </p>
        {(afterAction || subNote) && (
          <p className="break-words text-xs font-bold leading-tight text-slate-700">
            {afterAction ? `Sau đó: ${afterAction}` : ''}
            {afterAction && subNote ? ' · ' : ''}
            {subNote}
          </p>
        )}
      </div>

      {/* Row 3: simulation labels + optional ≥52px primary CTA (kept in
          landscape too — auto-height sheet grows instead of cutting it) */}
      <div className="flex items-stretch gap-2">
        <div className="flex flex-wrap content-center items-center gap-1">{metaSpans}</div>
        {primaryCta && (
          <button
            type="button"
            onClick={primaryCta.onClick}
            className="min-h-[52px] min-w-[44px] flex-1 cursor-pointer break-words rounded-lg bg-slate-900 px-3 text-sm font-bold leading-tight text-white hover:bg-slate-800"
          >
            {primaryCta.label}
          </button>
        )}
      </div>
    </div>
  );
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

  const primaryAction = getPrimaryAction(alert);

  const afterAction = levelChip.afterAction;

  const sensorChip = getSensorChip(alert, positionMode);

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
    'inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1 break-words rounded-lg border border-current/25 bg-white/85 px-2.5 py-2 text-left text-xs font-bold leading-tight text-slate-900 hover:bg-white';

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
          className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 break-words rounded-lg border border-current/35 bg-white px-2.5 py-2 text-left text-xs font-extrabold leading-tight text-slate-900"
        >
          <LevelIcon level={alert.level} />
          <span className="break-words">{levelChip.chip}</span>
        </button>

        <button
          type="button"
          onClick={() => toggleChipInfo(distChip.explain)}
          aria-label={distChip.explain}
          className={chipBtnClass}
        >
          <span className="break-words tabular-nums">{distChip.chip}</span>
        </button>

        <button
          type="button"
          onClick={() => toggleChipInfo(dirChip.explain)}
          aria-label={dirChip.explain}
          className={chipBtnClass}
        >
          <span className="break-words">{dirChip.label}</span>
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
            <p className="break-words text-xl font-extrabold leading-tight sm:text-2xl">
              {primaryAction}
            </p>
            {afterAction && (
              <p className="mt-1 break-words text-xs font-bold opacity-95 sm:text-sm">
                Sau đó: {afterAction}
              </p>
            )}
            {levelChip.subNote && (
              <p className="mt-1 break-words text-xs font-semibold opacity-90">
                {levelChip.subNote}
              </p>
            )}
          </div>
          {canSpeak && (
            <button
              type="button"
              onClick={handleSpeakAction}
              aria-label="Nghe hành động"
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-bold leading-tight text-slate-900 hover:bg-slate-50"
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
        <VibrationToggle />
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
        <summary className="flex min-h-[44px] cursor-pointer select-none items-center break-words font-bold leading-tight">
          Xem chi tiết ({buildReasonStrip(alert)})
        </summary>
        <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-black/10 pt-2">
          <div>
            <dt className="text-xs opacity-75">Mép vùng gần nhất</dt>
            <dd className="font-mono font-semibold tabular-nums">{distChip.approx}</dd>
          </div>
          <div>
            <dt className="text-xs opacity-75">Tốc độ</dt>
            <dd className="font-mono font-semibold tabular-nums">{formatSpeedVi(alert.speedMps)}</dd>
          </div>
          <div>
            <dt className="text-xs opacity-75">GPS lệch</dt>
            <dd className="font-mono font-semibold tabular-nums">
              {accuracyText} · {signalText}
            </dd>
          </div>
          <div>
            <dt className="text-xs opacity-75">Cập nhật</dt>
            <dd className="font-mono font-semibold tabular-nums">
              {timestampLabel}
              {fixAgeSec !== null && ` (${fixAgeSec}s)`}
            </dd>
          </div>
          {alert.etaSec !== null && (
            <div className="col-span-2">
              <dt className="inline text-xs opacity-75">Thời gian ước lượng tới mép: </dt>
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
      <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-black/10 pt-2 text-xs font-semibold">
        <span className="opacity-80">Tin chính thức:</span>
        <a
          href="https://vndms.dmptc.gov.vn/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 break-words px-1.5 underline underline-offset-2"
        >
          VNDMS <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
        <a
          href="https://nchmf.gov.vn/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 break-words px-1.5 underline underline-offset-2"
        >
          KTTV <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
        <span className="opacity-75">· Ngưỡng đề xuất CHƯA ĐO</span>
      </div>
    </section>
  );
}
