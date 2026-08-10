"use client";

import { useCallback, useRef } from "react";
import { ensureAudioBus, type AudioBus } from "@/lib/audio-context";
import type { PlayNoteOptions } from "@/lib/audio-types";

export interface PlayChordOptions extends PlayNoteOptions {
  /** Seconds between consecutive voices — a slight strum so simultaneous
   * partials do not phase-cancel into a thin, metallic attack. */
  spread?: number;
}

export interface UseChordsAudioResult {
  playNote: (freq: number, options?: PlayNoteOptions) => void;
  playChord: (freqs: readonly number[], options?: PlayChordOptions) => void;
  stopAll: () => void;
}

/** Same partial set as the scales engine, so both tools share one timbre. */
const PARTIALS: [number, number][] = [
  [1, 1],
  [2, 0.32],
  [3, 0.14],
  [1.003, 0.5],
];

const DEFAULT_SPREAD = 0.012;

/** Fade applied by `stopAll`. Cutting oscillators dead mid-sustain pops. */
const STOP_FADE_SECONDS = 0.03;

/**
 * Polyphonic additive-synth engine for the chord builder.
 *
 * Differs from `useScalesAudio` in three ways that matter for chords:
 * it opts into the bus limiter (six voices can sum past 0 dBFS), it stages gain
 * by equal power so a 6-note chord is as loud as a 2-note one, and it keeps a
 * registry of live oscillators so long scheduled passages can be cut short.
 */
export function useChordsAudio(): UseChordsAudioResult {
  const busRef = useRef<AudioBus | null>(null);
  const voicesRef = useRef<Set<OscillatorNode>>(new Set());
  // Envelope nodes are tracked alongside the oscillators so `stopAll` can fade
  // them out instead of cutting the waveform mid-cycle.
  const envelopesRef = useRef<Set<GainNode>>(new Set());

  // `limiter: true` because several voices can overlap; the scales engine is
  // monophonic and stays bit-transparent without it.
  const ensure = useCallback((): AudioBus => ensureAudioBus(busRef, { limiter: true }), []);

  /** Schedule one pad-enveloped voice and register it for `stopAll`. */
  const voice = useCallback(
    (bus: AudioBus, freq: number, at: number, dur: number, level: number) => {
      const { ctx } = bus;
      const master = ctx.createGain();
      master.connect(bus.master);
      // Pad envelope: soft attack, then an exponential tail via setTargetAtTime
      // so long chords fade instead of dropping out at `dur`.
      master.gain.setValueAtTime(0, at);
      master.gain.linearRampToValueAtTime(level, at + 0.02);
      master.gain.setTargetAtTime(0.0001, at + dur * 0.55, dur * 0.25);
      envelopesRef.current.add(master);

      let live = PARTIALS.length;
      PARTIALS.forEach(([ratio, amp]) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq * ratio;
        g.gain.value = amp * 0.4;
        osc.connect(g).connect(master);
        osc.start(at);
        osc.stop(at + dur + 0.5);
        voicesRef.current.add(osc);
        osc.onended = () => {
          voicesRef.current.delete(osc);
          live -= 1;
          if (live === 0) {
            master.disconnect();
            envelopesRef.current.delete(master);
          }
        };
      });
    },
    []
  );

  const playNote = useCallback(
    (freq: number, options: PlayNoteOptions = {}) => {
      const { when = 0, dur = 0.9, gain = 0.4 } = options;
      const bus = ensure();
      voice(bus, freq, bus.ctx.currentTime + when, dur, gain);
    },
    [ensure, voice]
  );

  const playChord = useCallback(
    (freqs: readonly number[], options: PlayChordOptions = {}) => {
      if (freqs.length === 0) return;
      const { when = 0, dur = 1.6, gain = 0.4, spread = DEFAULT_SPREAD } = options;
      const bus = ensure();
      const start = bus.ctx.currentTime + when;
      // Equal-power staging: dividing linearly by voice count would make a
      // six-note chord quieter than a power chord, which is backwards.
      const perVoice = gain / Math.sqrt(freqs.length);
      freqs.forEach((freq, i) => {
        voice(bus, freq, start + i * spread, dur, perVoice);
      });
    },
    [ensure, voice]
  );

  const stopAll = useCallback(() => {
    const bus = busRef.current;
    if (!bus) return;
    const now = bus.ctx.currentTime;
    const end = now + STOP_FADE_SECONDS;

    // Fade first, then stop: silencing the envelopes over a few milliseconds
    // avoids the click a hard `osc.stop()` makes when it truncates a waveform
    // partway through a cycle.
    envelopesRef.current.forEach((envelope) => {
      envelope.gain.cancelScheduledValues(now);
      envelope.gain.setValueAtTime(envelope.gain.value, now);
      envelope.gain.linearRampToValueAtTime(0.0001, end);
    });
    voicesRef.current.forEach((osc) => {
      try {
        osc.stop(end);
      } catch {
        // Already stopped or never started — nothing left to cancel.
      }
    });
  }, []);

  return { playNote, playChord, stopAll };
}
