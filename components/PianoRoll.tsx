"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { midiToName } from "@/lib/pitch";
import type { EditableNote } from "@/lib/types";
import styles from "./PianoRoll.module.css";

interface PianoRollProps {
  notes: EditableNote[];
  editable: boolean;
  bpm: number;
  /** Playhead position in ms (recording elapsed time or preview playback time), or null when idle. */
  playheadMs: number | null;
  onNotesChange?: (notes: EditableNote[]) => void;
}

const GUTTER = 44;
const MIN_PX_PER_MS = 0.02;
const MAX_PX_PER_MS = 1.2;
const DEFAULT_PX_PER_MS = 0.15;
const RESIZE_HANDLE_PX = 8;
const MIN_NOTE_DURATION_MS = 20;

const SILVER_A = "#f4f4f8";
const SILVER_B = "#b9b7c4";

const SHARP_PITCH_CLASSES = new Set([1, 3, 6, 8, 10]);
const isSharp = (midi: number) => SHARP_PITCH_CLASSES.has(((midi % 12) + 12) % 12);

type DragMode = "transpose" | "resize";

interface DragState {
  pointerId: number;
  mode: DragMode;
  noteId: number;
  startX: number;
  startY: number;
  startMidi: number;
  startDuration: number;
  rowH: number;
  pxPerMs: number;
}

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}

/**
 * Canvas piano roll: pitch gutter, beat/second grid, note rects, live
 * playhead, and pointer-based note editing (select / transpose / resize /
 * delete). Zoom is implemented by transforming the time→x mapping, not by
 * scaling the canvas element.
 */
export default function PianoRoll({
  notes,
  editable,
  bpm,
  playheadMs,
  onNotesChange,
}: PianoRollProps) {
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<DragState | null>(null);

  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const [pxPerMs, setPxPerMs] = useState(DEFAULT_PX_PER_MS);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // Track container size with ResizeObserver for crisp, responsive canvas sizing.
  useEffect(() => {
    const el = scrollAreaRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      setContainerSize({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Wheel-to-zoom: attach a native, non-passive listener so preventDefault
  // works reliably for the ctrl+wheel / trackpad-pinch gesture, while plain
  // wheel/trackpad-swipe still falls through to native horizontal scroll.
  useEffect(() => {
    const el = scrollAreaRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      setPxPerMs((p) => clamp(p * (1 - e.deltaY * 0.01), MIN_PX_PER_MS, MAX_PX_PER_MS));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const selectedNote = notes.find((n) => n.id === selectedId) ?? null;

  const hitTest = useCallback(
    (x: number, y: number, layout: { lo: number; hi: number; rowH: number; H: number }) => {
      const { lo, rowH, H } = layout;
      for (let i = notes.length - 1; i >= 0; i--) {
        const n = notes[i];
        if (n.live) continue;
        const nx = GUTTER + n.start * pxPerMs;
        const nw = Math.max(3, n.duration * pxPerMs);
        const ny = H - (n.midi - lo + 1) * rowH + 1;
        const nh = Math.max(3, rowH - 2);
        if (x >= nx && x <= nx + nw && y >= ny && y <= ny + nh) {
          const onEdge = x >= nx + nw - RESIZE_HANDLE_PX;
          return { note: n, mode: onEdge ? ("resize" as const) : ("transpose" as const) };
        }
      }
      return null;
    },
    [notes, pxPerMs]
  );

  const computeLayout = useCallback(() => {
    const H = containerSize.height || 220;
    if (!notes.length) return { lo: 60, hi: 72, rowH: H / 13, H, totalMs: 2000 };
    const midis = notes.map((n) => n.midi);
    const lo = Math.min(...midis) - 2;
    const hi = Math.max(...midis) + 2;
    const rowH = H / (hi - lo + 1);
    const lastEnd = Math.max(0, ...notes.map((n) => n.start + n.duration));
    const totalMs = Math.max(2000, lastEnd, playheadMs ?? 0);
    return { lo, hi, rowH, H, totalMs };
  }, [notes, containerSize.height, playheadMs]);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!editable || !onNotesChange) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const layout = computeLayout();
      const hit = hitTest(x, y, layout);
      if (!hit) {
        setSelectedId(null);
        return;
      }
      setSelectedId(hit.note.id);
      dragRef.current = {
        pointerId: e.pointerId,
        mode: hit.mode,
        noteId: hit.note.id,
        startX: x,
        startY: y,
        startMidi: hit.note.midi,
        startDuration: hit.note.duration,
        rowH: layout.rowH,
        pxPerMs,
      };
      canvas.setPointerCapture(e.pointerId);
    },
    [editable, onNotesChange, computeLayout, hitTest, pxPerMs]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== e.pointerId || !onNotesChange) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (drag.mode === "resize") {
        const deltaMs = (x - drag.startX) / drag.pxPerMs;
        const newDuration = Math.max(MIN_NOTE_DURATION_MS, drag.startDuration + deltaMs);
        onNotesChange(
          notes.map((n) => (n.id === drag.noteId ? { ...n, duration: newDuration } : n))
        );
      } else {
        const deltaY = y - drag.startY;
        const semitoneDelta = -Math.round(deltaY / drag.rowH);
        const newMidi = clamp(drag.startMidi + semitoneDelta, 0, 127);
        onNotesChange(
          notes.map((n) => (n.id === drag.noteId ? { ...n, midi: newMidi } : n))
        );
      }
    },
    [notes, onNotesChange]
  );

  const handlePointerUp = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (drag && drag.pointerId === e.pointerId) {
      dragRef.current = null;
      canvasRef.current?.releasePointerCapture(e.pointerId);
    }
  }, []);

  const deleteSelected = useCallback(() => {
    if (selectedId === null || !onNotesChange) return;
    onNotesChange(notes.filter((n) => n.id !== selectedId));
    setSelectedId(null);
  }, [selectedId, notes, onNotesChange]);

  // Draw.
  useEffect(() => {
    const canvas = canvasRef.current;
    const scrollArea = scrollAreaRef.current;
    if (!canvas || !scrollArea) return;

    const styleEl = getComputedStyle(scrollArea);
    const colors = {
      surface: styleEl.getPropertyValue("--surface").trim() || "#15131d",
      raised: styleEl.getPropertyValue("--raised").trim() || "#1d1a28",
      border: styleEl.getPropertyValue("--border").trim() || "#2e2b3b",
      accent: styleEl.getPropertyValue("--accent").trim() || "#8b5cf6",
      accent2: styleEl.getPropertyValue("--accent-2").trim() || "#c084fc",
      textSecondary: styleEl.getPropertyValue("--text-secondary").trim() || "#9b98a8",
      green: styleEl.getPropertyValue("--green").trim() || "#4ade80",
    };
    // Canvas `font` cannot reference var(...) — resolve the literal
    // font-family stack that next/font wrote into the custom property.
    const monoFamily = styleEl.getPropertyValue("--font-mono").trim() || "monospace";

    const H = containerSize.height || 220;
    const { lo, hi, rowH, totalMs } = computeLayout();
    const contentWidth = Math.max(
      containerSize.width || 0,
      GUTTER + totalMs * pxPerMs + 60
    );

    const dpr = window.devicePixelRatio || 1;
    canvas.style.width = `${contentWidth}px`;
    canvas.style.height = `${H}px`;
    canvas.width = Math.round(contentWidth * dpr);
    canvas.height = Math.round(H * dpr);

    const g = canvas.getContext("2d");
    if (!g) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, contentWidth, H);
    g.fillStyle = colors.surface;
    g.fillRect(0, 0, contentWidth, H);

    if (!notes.length) {
      g.fillStyle = colors.textSecondary;
      g.font = `13px ${monoFamily}`;
      g.textAlign = "center";
      g.fillText("Las notas capturadas aparecen aquí", contentWidth / 2, H / 2);
      return;
    }

    // Row shading: alternating white-key tint, darker stripes for sharps.
    for (let m = lo; m <= hi; m++) {
      const y = H - (m - lo + 1) * rowH;
      const sharp = isSharp(m);
      g.fillStyle = sharp ? colors.raised : (m - lo) % 2 === 0 ? colors.surface : "rgba(255,255,255,0.02)";
      g.fillRect(GUTTER, y, contentWidth - GUTTER, rowH);
      if (sharp) {
        g.fillStyle = "rgba(0,0,0,0.18)";
        g.fillRect(GUTTER, y, contentWidth - GUTTER, rowH);
      }
    }

    // Pitch gutter.
    g.fillStyle = colors.raised;
    g.fillRect(0, 0, GUTTER, H);
    g.strokeStyle = colors.border;
    g.beginPath();
    g.moveTo(GUTTER, 0);
    g.lineTo(GUTTER, H);
    g.stroke();
    if (rowH >= 11) {
      g.font = `10px ${monoFamily}`;
      g.textAlign = "left";
      for (let m = lo; m <= hi; m++) {
        const y = H - (m - lo + 1) * rowH;
        g.fillStyle = isSharp(m) ? colors.textSecondary : "#e5e4ec";
        g.fillText(midiToName(m), 4, y + rowH / 2 + 3);
      }
    }

    // Beat grid + second markers.
    const beatMs = 60000 / bpm;
    g.strokeStyle = "rgba(255,255,255,0.06)";
    g.lineWidth = 1;
    for (let t = 0; t <= totalMs; t += beatMs) {
      const x = GUTTER + t * pxPerMs;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, H);
      g.stroke();
    }
    g.strokeStyle = "rgba(255,255,255,0.14)";
    g.font = `10px ${monoFamily}`;
    g.textAlign = "left";
    for (let t = 0; t <= totalMs; t += 1000) {
      const x = GUTTER + t * pxPerMs;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, H);
      g.stroke();
      g.fillStyle = colors.textSecondary;
      g.fillText(`${(t / 1000).toFixed(0)}s`, x + 3, 11);
    }

    // Notes.
    notes.forEach((n) => {
      const x = GUTTER + n.start * pxPerMs;
      const w = Math.max(3, n.duration * pxPerMs);
      const y = H - (n.midi - lo + 1) * rowH;
      const h = Math.max(3, rowH - 2);
      const sounding =
        playheadMs != null && playheadMs >= n.start && playheadMs <= n.start + n.duration;

      const grad = g.createLinearGradient(x, 0, x + w, 0);
      if (n.live) {
        grad.addColorStop(0, colors.accent2);
        grad.addColorStop(1, colors.accent);
      } else {
        grad.addColorStop(0, colors.accent);
        grad.addColorStop(1, colors.accent2);
      }
      g.fillStyle = grad;
      g.globalAlpha = sounding ? 1 : n.live ? 0.85 : 0.9;
      g.beginPath();
      g.roundRect(x, y + 1, w, h, 3);
      g.fill();
      g.globalAlpha = 1;

      if (sounding) {
        g.save();
        g.shadowColor = colors.accent2;
        g.shadowBlur = 12;
        g.strokeStyle = colors.green;
        g.lineWidth = 1.5;
        g.beginPath();
        g.roundRect(x, y + 1, w, h, 3);
        g.stroke();
        g.restore();
      }

      if (n.id === selectedId) {
        const silverGrad = g.createLinearGradient(x, y, x, y + h);
        silverGrad.addColorStop(0, SILVER_A);
        silverGrad.addColorStop(1, SILVER_B);
        g.strokeStyle = silverGrad;
        g.lineWidth = 2;
        g.beginPath();
        g.roundRect(x, y + 1, w, h, 3);
        g.stroke();
      }
    });

    // Playhead.
    if (playheadMs != null) {
      const x = GUTTER + playheadMs * pxPerMs;
      g.strokeStyle = colors.accent2;
      g.lineWidth = 2;
      g.shadowColor = colors.accent2;
      g.shadowBlur = 8;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, H);
      g.stroke();
      g.shadowBlur = 0;
    }

    // Auto-follow the playhead while recording (editable === false) so newly
    // captured notes stay on screen. Idle/preview scrolling is left to the user.
    if (!editable && playheadMs != null) {
      const playheadX = GUTTER + playheadMs * pxPerMs;
      const maxScroll = scrollArea.scrollWidth - scrollArea.clientWidth;
      scrollArea.scrollLeft = clamp(playheadX - scrollArea.clientWidth * 0.65, 0, maxScroll);
    }
  }, [notes, containerSize, pxPerMs, bpm, playheadMs, selectedId, computeLayout, editable]);

  const savedCount = notes.filter((n) => !n.live).length;

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <span>PIANO ROLL</span>
        <span>
          {savedCount} nota{savedCount === 1 ? "" : "s"} capturada{savedCount === 1 ? "" : "s"}
        </span>
      </div>
      <div className={styles.scrollArea} ref={scrollAreaRef}>
        <canvas
          ref={canvasRef}
          className={styles.canvas}
          data-editable={editable}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        />
      </div>
      {editable && selectedNote && (
        <div className={styles.selectionBar}>
          <span>
            {midiToName(selectedNote.midi)} · {Math.round(selectedNote.duration)} ms
          </span>
          <button className={styles.deleteBtn} onClick={deleteSelected}>
            Borrar nota
          </button>
        </div>
      )}
      {editable && (
        <p className={styles.hint}>
          Toca una nota para seleccionarla, arrastra verticalmente para transportarla, o desde el
          borde derecho para cambiar su duración. Ctrl + rueda (o pellizcar) para hacer zoom.
        </p>
      )}
    </div>
  );
}
