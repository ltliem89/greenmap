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

