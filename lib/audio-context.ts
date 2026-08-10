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

export interface AudioBusOptions {
  /**
   * Insert a brick-wall limiter between the master gain and the destination.
   *
   * Off by default so the bus is bit-transparent: a single melodic voice peaks
   * around -8 dBFS, so any threshold low enough to catch it would colour every
   * note. Only polyphonic callers, which can sum several voices at once, need
   * the safety net.
   */
  limiter?: boolean;
}

// Threshold sits just under 0 dBFS so the limiter is a clipping catch and not a
// tone control: the loudest six-voice chord peaks near -4 dBFS and passes
// through untouched, while anything that would actually clip gets held back.
const LIMITER_THRESHOLD_DB = -2;

/**
 * Lazily create (and keep resumed) the shared audio bus, storing it in the
 * caller's ref so each hook instance owns exactly one context.
 */
export function ensureAudioBus(
  ref: { current: AudioBus | null },
  options: AudioBusOptions = {}
): AudioBus {
  if (!ref.current) {
    const AudioContextCtor =
      window.AudioContext ?? (window as WindowWithWebkitAudio).webkitAudioContext;
    if (!AudioContextCtor) {
      throw new Error("Web Audio API no está disponible en este navegador.");
    }
    const ctx = new AudioContextCtor();

    const master = ctx.createGain();
    master.gain.value = 1;

    if (options.limiter) {
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = LIMITER_THRESHOLD_DB;
      limiter.knee.value = 0;
      limiter.ratio.value = 20;
      limiter.attack.value = 0.003;
      limiter.release.value = 0.12;
      master.connect(limiter).connect(ctx.destination);
    } else {
      master.connect(ctx.destination);
    }

    ref.current = { ctx, master };
  }
  // Resume synchronously (no await) so iOS Safari treats this as part of
  // the triggering user-gesture click handler, matching useAudioEngine.ts.
  if (ref.current.ctx.state === "suspended") ref.current.ctx.resume();
  return ref.current;
}
