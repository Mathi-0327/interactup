"use client";

let sharedAudioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!sharedAudioCtx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtor) sharedAudioCtx = new AudioCtor();
    }
    if (sharedAudioCtx && sharedAudioCtx.state === "suspended") {
      void sharedAudioCtx.resume();
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

export function isSoundEnabled(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem("iu_sound_v1") === "true";
  } catch {
    return false;
  }
}

function playTone(freq: number, duration: number, type: OscillatorType = "sine", gainPeak = 0.055, delay = 0) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playGlassClick(force = false) {
  if (!force && !isSoundEnabled()) return;
  playTone(587.33, 0.11, "sine", 0.04); // D5 soft glass tap
  playTone(880, 0.14, "triangle", 0.02, 0.02);
}

export function playCountdownTick(force = false) {
  if (!force && !isSoundEnabled()) return;
  playTone(440, 0.09, "sine", 0.05);
}

export function playChimeSuccess(force = false) {
  if (!force && !isSoundEnabled()) return;
  playTone(523.25, 0.18, "sine", 0.045, 0);
  playTone(659.25, 0.22, "sine", 0.045, 0.08);
  playTone(783.99, 0.3, "triangle", 0.04, 0.16);
}

export function playRankCelebration(force = false) {
  if (!force && !isSoundEnabled()) return;
  playTone(523.25, 0.18, "triangle", 0.05, 0);
  playTone(659.25, 0.18, "triangle", 0.05, 0.07);
  playTone(783.99, 0.22, "triangle", 0.05, 0.14);
  playTone(1046.5, 0.4, "sine", 0.06, 0.22);
}
