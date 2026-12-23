import type { AlertLevel } from '../types';

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => undefined);
  }
  return audioCtx;
}

export function playWarningChime(kind: 'caution' | 'danger' | 'rain'): void {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (kind === 'danger') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.setValueAtTime(880, now + 0.14);
      osc.frequency.setValueAtTime(660, now + 0.28);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      osc.start(now);
      osc.stop(now + 0.5);
    } else if (kind === 'rain') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523, now);
      osc.frequency.setValueAtTime(440, now + 0.18);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      osc.start(now);
      osc.stop(now + 0.38);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587, now);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.start(now);
      osc.stop(now + 0.25);
    }
  } catch {
    // Ignore autoplay restrictions
  }
}

export function playGameSound(kind: 'correct' | 'wrong' | 'win'): void {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const playTone = (freq: number, startOffset: number, dur: number, type: OscillatorType, vol = 0.06) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(vol, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + dur + 0.02);
    };

    if (kind === 'correct') {
      playTone(523.25, 0, 0.14, 'sine', 0.06);
      playTone(659.25, 0.09, 0.18, 'sine', 0.065);
    } else if (kind === 'win') {
      playTone(523.25, 0, 0.14, 'triangle', 0.06);
      playTone(659.25, 0.1, 0.14, 'triangle', 0.06);
      playTone(783.99, 0.2, 0.26, 'triangle', 0.07);
    } else {
      playTone(293.66, 0, 0.15, 'triangle', 0.05);
      playTone(246.94, 0.12, 0.18, 'triangle', 0.045);
    }
  } catch {
    // Ignore autoplay restrictions
  }
}

export function isVibrationSupported(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
}

export const VIBRATION_PATTERNS: Partial<Record<AlertLevel, number[]>> = {
  WARN: [120],
  STRONG: [200, 80, 200],
  DANGER_STOP: [300, 100, 300, 100, 300],
  UNKNOWN_GRAY: [80, 80, 80],
};

let didVibrate = false;

export function triggerAlertVibration(level: AlertLevel, enabled: boolean): boolean {
  if (!enabled || !isVibrationSupported()) return false;
  const pattern = VIBRATION_PATTERNS[level];
  if (!pattern) return false;
  try {
    const ok = navigator.vibrate(pattern);
    if (ok) didVibrate = true;
    return ok;
  } catch {
    return false;
  }
}

export function stopVibration(): void {
  if (!didVibrate || !isVibrationSupported()) return;
  try {
    navigator.vibrate(0);
    didVibrate = false;
  } catch {
    // Ignore errors
  }
}
