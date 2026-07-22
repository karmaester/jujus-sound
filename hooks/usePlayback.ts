"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Note } from "@/lib/types";

type WindowWithWebkitAudio = Window & {
  webkitAudioContext?: typeof AudioContext;
};

interface PlaybackState {
  ctx: AudioContext | null;
  timer: ReturnType<typeof setTimeout> | null;
  raf: number | null;
  t0: number; // ctx.currentTime at playback start
}

export interface UsePlaybackResult {
  playing: boolean;
  /** Playhead position in ms since playback started; 0 when idle. */
  currentTimeMs: number;
  play: (notes: Note[]) => void;
  stop: () => void;
}

/**
 * Oscillator-based preview playback, ported from the reference artifact's
 * `playPreview`: a triangle-wave oscillator per note with a short
 * attack/release envelope. Adds a cancellable stop() and a live playhead
 * time for the piano roll.
 */
export function usePlayback(): UsePlaybackResult {
  const [playing, setPlaying] = useState(false);
  const [currentTimeMs, setCurrentTimeMs] = useState(0);
  const stateRef = useRef<PlaybackState>({
    ctx: null,
    timer: null,
    raf: null,
    t0: 0,
  });

  const stop = useCallback(() => {
    const s = stateRef.current;
    if (s.timer) clearTimeout(s.timer);
    if (s.raf) cancelAnimationFrame(s.raf);
    if (s.ctx) {
      s.ctx.close();
    }
    stateRef.current = { ctx: null, timer: null, raf: null, t0: 0 };
    setPlaying(false);
    setCurrentTimeMs(0);
  }, []);

  useEffect(() => () => stop(), [stop]);

  const play = useCallback(
    (notes: Note[]) => {
      const clean = notes.filter((n) => !n.live);
      if (!clean.length || stateRef.current.ctx) return;

      const AudioContextCtor =
        window.AudioContext ||
        (window as WindowWithWebkitAudio).webkitAudioContext;
      if (!AudioContextCtor) return;

      const ctx = new AudioContextCtor();
      const t0 = ctx.currentTime + 0.05;
      stateRef.current.ctx = ctx;
      stateRef.current.t0 = t0;
      setPlaying(true);

      let end = 0;
      clean.forEach((n) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value = 440 * Math.pow(2, (n.midi - 69) / 12);
        const s = t0 + n.start / 1000;
        const e = s + n.duration / 1000;
        end = Math.max(end, e);
        g.gain.setValueAtTime(0, s);
        g.gain.linearRampToValueAtTime(0.25, s + 0.015);
        g.gain.setValueAtTime(0.25, Math.max(s + 0.015, e - 0.03));
        g.gain.linearRampToValueAtTime(0, e);
        osc.connect(g).connect(ctx.destination);
        osc.start(s);
        osc.stop(e + 0.05);
      });

      const tickPlayhead = () => {
        if (!stateRef.current.ctx) return;
        setCurrentTimeMs((ctx.currentTime - t0) * 1000);
        stateRef.current.raf = requestAnimationFrame(tickPlayhead);
      };
      stateRef.current.raf = requestAnimationFrame(tickPlayhead);

      stateRef.current.timer = setTimeout(
        () => {
          stop();
        },
        (end - ctx.currentTime) * 1000 + 200
      );
    },
    [stop]
  );

  return { playing, currentTimeMs, play, stop };
}
