"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { autoCorrelate, freqToMidiFloat, midiToName } from "@/lib/pitch";
import type { LivePitch, Note, Settings } from "@/lib/types";

// Minimal window augmentation for the Safari-prefixed AudioContext.
type WindowWithWebkitAudio = Window & {
  webkitAudioContext?: typeof AudioContext;
};

interface AudioState {
  ctx: AudioContext;
  analyser: AnalyserNode;
  stream: MediaStream;
  raf: number;
}

interface RecState {
  recording: boolean;
  startTime: number;
  current: { midi: number; start: number } | null;
  pending: number | null;
  pendingCount: number;
  silence: number;
  notes: Note[];
}

const STABLE_FRAMES = 4; // frames of stable new pitch before starting a note
const SILENCE_FRAMES = 6; // frames of silence before closing a note

export interface UseAudioEngineResult {
  listening: boolean;
  recording: boolean;
  error: string;
  live: LivePitch | null;
  notes: Note[];
  elapsedMs: number;
  startMic: () => Promise<void>;
  startRecording: () => Promise<void>;
  stopRecording: () => void;
  clearAll: () => void;
  stopMic: () => void;
}

/**
 * Owns the microphone lifecycle, the pitch-detection tick loop, and the
 * note-segmentation state machine (ported from the reference artifact's
 * `recRef` logic: 4-frame pitch stability to start a note, 6-frame silence
 * to close one, and a minimum note duration below which a note is dropped).
 */
export function useAudioEngine(settings: Settings): UseAudioEngineResult {
  const [listening, setListening] = useState(false);
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState("");
  const [live, setLive] = useState<LivePitch | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [elapsedMs, setElapsedMs] = useState(0);

  const audioRef = useRef<AudioState | null>(null);
  // Explicit ArrayBuffer generic: bare `Float32Array` defaults to the
  // broader `ArrayBufferLike`, which `AnalyserNode.getFloatTimeDomainData`
  // does not accept (TS 5.7+ typed-array generics).
  const bufRef = useRef<Float32Array<ArrayBuffer> | null>(null);
  const settingsRef = useRef(settings);
  const recRef = useRef<RecState>({
    recording: false,
    startTime: 0,
    current: null,
    pending: null,
    pendingCount: 0,
    silence: 0,
    notes: [],
  });

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  const stopMic = useCallback(() => {
    const a = audioRef.current;
    if (a) {
      cancelAnimationFrame(a.raf);
      a.stream.getTracks().forEach((t) => t.stop());
      a.ctx.close();
      audioRef.current = null;
    }
    setListening(false);
    setRecording(false);
    setLive(null);
  }, []);

  useEffect(() => () => stopMic(), [stopMic]);

  const closeCurrent = useCallback((now: number) => {
    const r = recRef.current;
    if (r.current) {
      const dur = now - r.current.start;
      if (dur >= settingsRef.current.minNoteDurationMs) {
        r.notes.push({
          midi: r.current.midi,
          start: r.current.start - r.startTime,
          duration: dur,
        });
      }
      r.current = null;
    }
  }, []);

  // The tick loop recurses via requestAnimationFrame. Referencing the
  // useCallback-memoized `tick` binding from inside its own body would be a
  // self-reference before initialization, so the next frame is scheduled
  // through this ref instead (kept in sync by the effect below).
  const tickRef = useRef<() => void>(() => {});

  const tick = useCallback(() => {
    const a = audioRef.current;
    if (!a || !bufRef.current) return;
    a.analyser.getFloatTimeDomainData(bufRef.current);
    const freq = autoCorrelate(
      bufRef.current,
      a.ctx.sampleRate,
      settingsRef.current.rmsThreshold
    );
    const now = performance.now();
    const r = recRef.current;

    if (freq > 0) {
      const mf = freqToMidiFloat(freq);
      const midi = Math.round(mf);
      const cents = Math.round((mf - midi) * 100);
      setLive({ name: midiToName(midi), cents, freq: Math.round(freq) });

      if (r.recording) {
        r.silence = 0;
        if (!r.current) {
          r.current = { midi, start: now };
          r.pending = null;
          r.pendingCount = 0;
        } else if (midi !== r.current.midi) {
          if (r.pending === midi) r.pendingCount++;
          else {
            r.pending = midi;
            r.pendingCount = 1;
          }
          if (r.pendingCount >= STABLE_FRAMES) {
            closeCurrent(now);
            r.current = { midi, start: now };
            r.pending = null;
            r.pendingCount = 0;
          }
        } else {
          r.pending = null;
          r.pendingCount = 0;
        }
      }
    } else {
      setLive(null);
      if (r.recording && r.current) {
        r.silence++;
        if (r.silence >= SILENCE_FRAMES) {
          closeCurrent(now);
          r.silence = 0;
        }
      }
    }

    if (r.recording) {
      setNotes([
        ...r.notes,
        ...(r.current
          ? [
              {
                midi: r.current.midi,
                start: r.current.start - r.startTime,
                duration: now - r.current.start,
                live: true,
              },
            ]
          : []),
      ]);
      setElapsedMs(now - r.startTime);
    }
    a.raf = requestAnimationFrame(() => tickRef.current());
  }, [closeCurrent]);

  useEffect(() => {
    tickRef.current = tick;
  }, [tick]);

  const startMic = useCallback(async () => {
    setError("");

    if (!window.isSecureContext) {
      setError(
        "El micrófono requiere una conexión segura (HTTPS o localhost)."
      );
      return;
    }

    const AudioContextCtor =
      window.AudioContext ||
      (window as WindowWithWebkitAudio).webkitAudioContext;
    if (!AudioContextCtor || !navigator.mediaDevices?.getUserMedia) {
      setError("Tu navegador no soporta la captura de audio necesaria.");
      return;
    }

    // Construct and resume the AudioContext synchronously within this
    // gesture handler — iOS Safari starts contexts suspended if they are
    // created or resumed only after an `await`.
    const ctx = new AudioContextCtor();
    ctx.resume();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      src.connect(analyser);
      bufRef.current = new Float32Array(analyser.fftSize);
      audioRef.current = { ctx, analyser, stream, raf: 0 };
      setListening(true);
      audioRef.current.raf = requestAnimationFrame(tick);
    } catch (e) {
      ctx.close();
      const err = e as DOMException;
      if (
        err.name === "NotAllowedError" ||
        err.name === "PermissionDeniedError" ||
        err.name === "SecurityError"
      ) {
        setError(
          "Permiso de micrófono denegado. Habilitalo en la configuración del navegador."
        );
      } else if (
        err.name === "NotFoundError" ||
        err.name === "DevicesNotFoundError"
      ) {
        setError("No se encontró ningún micrófono disponible.");
      } else {
        setError("No se pudo acceder al micrófono. Intentá de nuevo.");
      }
    }
  }, [tick]);

  const startRecording = useCallback(async () => {
    if (!audioRef.current) await startMic();
    if (!audioRef.current) return;
    const r = recRef.current;
    r.recording = true;
    r.startTime = performance.now();
    r.current = null;
    r.pending = null;
    r.pendingCount = 0;
    r.silence = 0;
    r.notes = [];
    setNotes([]);
    setElapsedMs(0);
    setRecording(true);
  }, [startMic]);

  const stopRecording = useCallback(() => {
    const r = recRef.current;
    closeCurrent(performance.now());
    r.recording = false;
    setRecording(false);
    setNotes([...r.notes]);
  }, [closeCurrent]);

  const clearAll = useCallback(() => {
    recRef.current.notes = [];
    setNotes([]);
    setElapsedMs(0);
  }, []);

  return {
    listening,
    recording,
    error,
    live,
    notes,
    elapsedMs,
    startMic,
    startRecording,
    stopRecording,
    clearAll,
    stopMic,
  };
}
