'use client';

// 基于 Web Audio API 的轻量合成音效引擎
// 支持豌豆发射、答对叮咚、收集阳光、连击升调、护盾受损、通关号角等反馈

let audioCtx: AudioContext | null = null;
let muted = false;

export function setSoundMuted(value: boolean) {
  muted = value;
}

export function isSoundMuted(): boolean {
  return muted;
}

function getContext(): AudioContext | null {
  if (typeof window === 'undefined' || muted) return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  frequency: number,
  endFrequency: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.14,
  delay = 0
) {
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  osc.frequency.exponentialRampToValueAtTime(
    Math.max(endFrequency, 40),
    start + duration
  );
  gain.gain.setValueAtTime(0.001, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playClick() {
  const ctx = getContext();
  if (!ctx) return;
  playTone(ctx, 520, 620, 0.07, 'triangle', 0.08);
}

export function playPeaShoot() {
  const ctx = getContext();
  if (!ctx) return;
  // 清脆的“噗！”豌豆发射音
  playTone(ctx, 320, 140, 0.09, 'triangle', 0.18, 0);
  playTone(ctx, 640, 260, 0.07, 'sine', 0.12, 0.01);
}

export function playCorrect(streak = 1) {
  const ctx = getContext();
  if (!ctx) return;
  // 连击越高音阶越欢快
  const boost = Math.min(streak - 1, 5) * 45;
  playPeaShoot();
  playTone(ctx, 523.25 + boost, 523.25 + boost, 0.12, 'sine', 0.14, 0.16);
  playTone(ctx, 659.25 + boost, 659.25 + boost, 0.14, 'sine', 0.14, 0.25);
  playTone(ctx, 783.99 + boost, 783.99 + boost, 0.24, 'triangle', 0.15, 0.34);
}

export function playSunCollect() {
  const ctx = getContext();
  if (!ctx) return;
  playTone(ctx, 880, 1174.66, 0.12, 'sine', 0.1, 0);
  playTone(ctx, 1318.51, 1567.98, 0.18, 'triangle', 0.1, 0.07);
}

export function playWrong() {
  const ctx = getContext();
  if (!ctx) return;
  // 护盾受击低沉提示音（柔和不刺耳）
  playTone(ctx, 220, 155, 0.18, 'sawtooth', 0.08, 0);
  playTone(ctx, 175, 110, 0.28, 'triangle', 0.14, 0.12);
}

export function playVictory() {
  const ctx = getContext();
  if (!ctx) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => {
    playTone(ctx, n, n, 0.22, 'triangle', 0.14, idx * 0.11);
  });
  playTone(ctx, 1046.5, 1046.5, 0.48, 'sine', 0.15, 0.48);
}

export function playDefeat() {
  const ctx = getContext();
  if (!ctx) return;
  const notes = [392.0, 349.23, 311.13, 261.63];
  notes.forEach((n, idx) => {
    playTone(ctx, n, n * 0.96, 0.24, 'triangle', 0.12, idx * 0.14);
  });
}
