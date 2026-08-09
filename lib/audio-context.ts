// Shared AudioContext lifecycle and master bus.
//
// Extracted from hooks/useScalesAudio.ts so every tool that makes sound goes
// through the same context and the same output stage instead of each one
// wiring its own nodes straight to `ctx.destination`.

// Minimal window augmentation for the Safari-prefixed AudioContext (mirrors hooks/useAudioEngine.ts).
type WindowWithWebkitAudio = Window & {
  webkitAudioContext?: typeof AudioContext;
};

/** The shared context plus the single node every voice should connect to. */
export interface AudioBus {
  ctx: AudioContext;
  master: GainNode;
}

/**
 * Lazily create (and keep resumed) the shared audio bus, storing it in the
 * caller's ref so each hook instance owns exactly one context.
 */
export function ensureAudioBus(ref: { current: AudioBus | null }): AudioBus {
  if (!ref.current) {
    const AudioContextCtor =
      window.AudioContext ?? (window as WindowWithWebkitAudio).webkitAudioContext;
    if (!AudioContextCtor) {
      throw new Error("Web Audio API no está disponible en este navegador.");
    }
    const ctx = new AudioContextCtor();

    const master = ctx.createGain();
    master.gain.value = 0.9;

    // Clipping safety net, not a sound-design choice: several voices stacking
    // (chord + drone + melody) can sum past 0 dBFS, and the compressor keeps
    // that from turning into digital distortion.
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -8;
    limiter.knee.value = 6;
    limiter.ratio.value = 12;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.12;

    master.connect(limiter).connect(ctx.destination);

    ref.current = { ctx, master };
  }
  // Resume synchronously (no await) so iOS Safari treats this as part of
  // the triggering user-gesture click handler, matching useAudioEngine.ts.
  if (ref.current.ctx.state === "suspended") ref.current.ctx.resume();
  return ref.current;
}
