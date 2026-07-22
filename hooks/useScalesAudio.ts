"use client";

import { useCallback, useRef } from "react";
import type { PlayNoteFn, PlayNoteOptions } from "@/lib/scales/types";

// Minimal window augmentation for the Safari-prefixed AudioContext (mirrors hooks/useAudioEngine.ts).
type WindowWithWebkitAudio = Window & {
  webkitAudioContext?: typeof AudioContext;
};

interface DroneState {
  gain: GainNode;
  oscs: OscillatorNode[];
}

export interface UseScalesAudioResult {
  playNote: PlayNoteFn;
  setDrone: (on: boolean, tonicFreq: number) => void;
}

/**
 * Additive-synth audio engine for the scales explorer: plain sine partials
 * for regular notes, an inharmonic "bell" partial set for gamelan scales,
 * and a crossfading drone (tonic + fifth + octave) for tanpura-against-melody
 * listening. Ported verbatim from the original artifact's `useAudio` hook.
 */
export function useScalesAudio(): UseScalesAudioResult {
  const ctxRef = useRef<AudioContext | null>(null);
  const droneRef = useRef<DroneState | null>(null);

  const ensure = useCallback((): AudioContext => {
    if (!ctxRef.current) {
      const AudioContextCtor =
        window.AudioContext || (window as WindowWithWebkitAudio).webkitAudioContext;
      if (!AudioContextCtor) {
        throw new Error("Web Audio API no está disponible en este navegador.");
      }
      ctxRef.current = new AudioContextCtor();
    }
    // Resume synchronously (no await) so iOS Safari treats this as part of
    // the triggering user-gesture click handler, matching useAudioEngine.ts.
    if (ctxRef.current.state === "suspended") ctxRef.current.resume();
    return ctxRef.current;
  }, []);

  const playNote = useCallback<PlayNoteFn>(
    (freq, options: PlayNoteOptions = {}) => {
      const { when = 0, dur = 0.55, bell = false, gain = 0.5 } = options;
      const ctx = ensure();
      const t = ctx.currentTime + when;
      const master = ctx.createGain();
      master.connect(ctx.destination);
      master.gain.setValueAtTime(0, t);
      master.gain.linearRampToValueAtTime(gain, t + 0.012);
      master.gain.exponentialRampToValueAtTime(0.001, t + dur + (bell ? 0.9 : 0.3));
      const partials: [number, number][] = bell
        ? [[1, 1], [2.76, 0.45], [5.4, 0.2], [8.93, 0.08]]
        : [[1, 1], [2, 0.32], [3, 0.14], [1.003, 0.5]];
      partials.forEach(([ratio, amp]) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine";
        o.frequency.value = freq * ratio;
        g.gain.value = amp * 0.4;
        o.connect(g).connect(master);
        o.start(t);
        o.stop(t + dur + (bell ? 1 : 0.4));
      });
    },
    [ensure]
  );

  const setDrone = useCallback(
    (on: boolean, tonicFreq: number) => {
      const ctx = ensure();
      if (droneRef.current) {
        droneRef.current.gain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.3);
        const old = droneRef.current;
        setTimeout(() => old.oscs.forEach((o) => o.stop()), 400);
        droneRef.current = null;
      }
      if (on) {
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.07, ctx.currentTime + 0.6);
        gain.connect(ctx.destination);
        const oscs = [tonicFreq, tonicFreq * 1.5, tonicFreq * 2].map((f, i) => {
          const o = ctx.createOscillator();
          o.type = i === 0 ? "triangle" : "sine";
          o.frequency.value = f;
          const g = ctx.createGain();
          g.gain.value = i === 0 ? 1 : 0.5;
          o.connect(g).connect(gain);
          o.start();
          return o;
        });
        droneRef.current = { gain, oscs };
      }
    },
    [ensure]
  );

  return { playNote, setDrone };
}
