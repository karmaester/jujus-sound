"use client";

import { NOTE_NAMES } from "@/lib/scales/data";
import type { Scale } from "@/lib/scales/types";
import styles from "./GuitarView.module.css";
import Unmappable from "./Unmappable";

interface GuitarViewProps {
  scale: Scale;
  cents: number[];
  color: string;
  tonicMidi: number;
  onTapFret: (dot: FretDot) => void;
}

export interface FretDot {
  si: number;
  f: number;
  di: number;
  bend: number;
  midi: number;
}

const OPEN = [64, 59, 55, 50, 45, 40];
const NFRETS = 12;
const FW = 52;
const SH = 26;
const NUT = 34;
const FRET_MARKERS = [3, 5, 7, 9, 12];
/** Fretted note is matched to a scale degree within this tolerance; beyond
 * it, the note is considered unreachable on this instrument. */
const BEND_TOLERANCE_CENTS = 55;

/** Standard-tuning fretboard: each fret/string combo is matched to the
 * nearest scale degree within a ≤55¢ tolerance, with the residual shown as a
 * bend indicator. Geometry and matching ported verbatim from the original
 * artifact's Guitar component. */
export default function GuitarView({ scale, cents, color, tonicMidi, onTapFret }: GuitarViewProps) {
  if (scale.unmappable) return <Unmappable name={scale.name} instrument="guitarra" />;

  const pcCents = cents.map((c) => ((c % 1200) + 1200) % 1200);
  const dots: FretDot[] = [];
  OPEN.forEach((open, si) => {
    for (let f = 0; f <= NFRETS; f++) {
      const rel = ((((open + f - tonicMidi) % 12) + 12) % 12) * 100;
      let bestD = Infinity;
      let bestDi = -1;
      let bestBend = 0;
      pcCents.forEach((pc, di) => {
        const d = Math.min(Math.abs(rel - pc), Math.abs(rel - pc + 1200), Math.abs(rel - pc - 1200));
        if (d <= BEND_TOLERANCE_CENTS && d < bestD) {
          bestD = d;
          bestDi = di;
          bestBend = Math.round(((pc - rel + 600) % 1200) - 600);
        }
      });
      if (bestDi !== -1) dots.push({ si, f, di: bestDi, bend: bestBend, midi: open + f });
    }
  });

  const width = NUT + NFRETS * FW;
  const hasBend = dots.some((d) => Math.abs(d.bend) > 15);

  return (
    <div className={styles.wrap}>
      <svg viewBox={`0 0 ${width + 10} ${6 * SH + 44}`} className={styles.svg}>
        <rect x={NUT - 5} y={10} width="5" height={5 * SH + 10} className={styles.nut} />
        {Array.from({ length: NFRETS }, (_, i) => (
          <line key={i} x1={NUT + (i + 1) * FW} y1={12} x2={NUT + (i + 1) * FW} y2={5 * SH + 18} className={styles.fret} />
        ))}
        {FRET_MARKERS.map((f) => (
          <text key={f} x={NUT + f * FW - FW / 2} y={6 * SH + 38} textAnchor="middle" className={styles.fretNumber}>
            {f}
          </text>
        ))}
        {OPEN.map((_, si) => (
          <line key={si} x1={NUT - 5} y1={15 + si * SH} x2={width} y2={15 + si * SH} className={styles.string} strokeWidth={1 + si * 0.3} />
        ))}
        {dots.map((d, k) => {
          const x = d.f === 0 ? NUT - 18 : NUT + d.f * FW - FW / 2;
          const y = 15 + d.si * SH;
          const isTonic = d.di === 0 || cents[d.di] >= 1200;
          return (
            <g key={k} onClick={() => onTapFret(d)} className={styles.dot}>
              <circle cx={x} cy={y} r="10" fill={isTonic ? color : "var(--surface)"} stroke={color} strokeWidth="2" />
              <text x={x} y={y + 3.5} textAnchor="middle" fontWeight="700" fill={isTonic ? "var(--bg)" : "var(--text-secondary)"} className={styles.dotLabel}>
                {scale.labels[d.di]}
              </text>
              {Math.abs(d.bend) > 15 && (
                <text x={x} y={y - 13} textAnchor="middle" fontWeight="700" fill={color} className={styles.bendLabel}>
                  ↷{d.bend > 0 ? "+" : ""}
                  {d.bend}¢
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <p className={styles.caption}>
        Afinación estándar, tónica = {NOTE_NAMES[tonicMidi % 12]}. Los puntos rellenos son la tónica.
        {hasBend && " ↷ marca notas alcanzadas doblando la cuerda (bending)."}
      </p>
    </div>
  );
}
