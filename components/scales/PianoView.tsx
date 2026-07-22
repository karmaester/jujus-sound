"use client";

import { NOTE_NAMES } from "@/lib/scales/data";
import type { Scale } from "@/lib/scales/types";
import styles from "./PianoView.module.css";
import Unmappable from "./Unmappable";

interface PianoViewProps {
  scale: Scale;
  cents: number[];
  color: string;
  tonicMidi: number;
  activeIdx: number;
  onTap: (index: number) => void;
}

interface Mark {
  i: number;
  semi: number;
  off: number;
}

const WHITE_SEMIS = [0, 2, 4, 5, 7, 9, 11, 12];
const BLACK_SEMIS = [1, 3, 6, 8, 10];
const WW = 42;
const WH = 150;
const BW = 26;
const BH = 92;
const BLACK_X: Record<number, number> = { 1: WW - BW / 2, 3: 2 * WW - BW / 2, 6: 4 * WW - BW / 2, 8: 5 * WW - BW / 2, 10: 6 * WW - BW / 2 };

/** Maps each scale degree onto the nearest piano key, with a cents-offset
 * arrow when the degree lands between keys. Ported verbatim from the
 * original artifact's Piano component (keyboard geometry + cents rounding). */
export default function PianoView({ scale, cents, color, tonicMidi, activeIdx, onTap }: PianoViewProps) {
  if (scale.unmappable) return <Unmappable name={scale.name} instrument="piano" />;

  const marks: Mark[] = cents.map((c, i) => ({
    i,
    semi: Math.round(c / 100),
    off: Math.round(c - Math.round(c / 100) * 100),
  }));
  const markFor = (semi: number) => marks.find((m) => m.semi === semi);
  const hasOffKey = marks.some((m) => Math.abs(m.off) > 15);

  return (
    <div className={styles.wrap}>
      <svg viewBox={`0 -34 ${8 * WW + 2} ${WH + 40}`} className={styles.svg}>
        {WHITE_SEMIS.map((s, wi) => {
          const m = markFor(s);
          const isTonic = !!m && (m.i === 0 || cents[m.i] >= 1200);
          return (
            <g key={s} onClick={() => m && onTap(m.i)} className={m ? styles.keyActive : styles.keyInert}>
              <rect
                x={wi * WW} y={0} width={WW - 2} height={WH} rx="4"
                fill={m ? (activeIdx === m.i ? color : "var(--text)") : "var(--border)"}
                className={styles.whiteKey}
                opacity={m ? 1 : 0.35}
              />
              {m && (
                <>
                  <circle cx={wi * WW + WW / 2 - 1} cy={WH - 22} r="11" fill={isTonic ? color : "var(--bg)"} opacity="0.9" />
                  <text
                    x={wi * WW + WW / 2 - 1} y={WH - 18} textAnchor="middle" fontWeight="700"
                    className={styles.degreeLabel}
                    fill={isTonic ? "var(--bg)" : "var(--text)"}
                  >
                    {scale.labels[m.i]}
                  </text>
                  {Math.abs(m.off) > 15 && (
                    <text x={wi * WW + WW / 2 - 1} y={-16} textAnchor="middle" fontWeight="700" fill={color} className={styles.offsetLabel}>
                      {m.off > 0 ? "▲+" : "▼"}
                      {m.off}¢
                    </text>
                  )}
                </>
              )}
            </g>
          );
        })}
        {BLACK_SEMIS.map((s) => {
          const m = markFor(s);
          const x = BLACK_X[s];
          return (
            <g key={s} onClick={() => m && onTap(m.i)} className={m ? styles.keyActive : styles.keyInert}>
              <rect
                x={x} y={0} width={BW} height={BH} rx="3"
                fill={m ? (activeIdx === m.i ? color : "var(--raised)") : "var(--bg)"}
                className={styles.blackKey}
                opacity={m ? 1 : 0.5}
              />
              {m && (
                <>
                  <circle cx={x + BW / 2} cy={BH - 16} r="10" fill={color} opacity="0.92" />
                  <text x={x + BW / 2} y={BH - 12} textAnchor="middle" fontWeight="700" fill="var(--bg)" className={styles.degreeLabelSmall}>
                    {scale.labels[m.i]}
                  </text>
                  {Math.abs(m.off) > 15 && (
                    <text x={x + BW / 2} y={-16} textAnchor="middle" fontWeight="700" fill={color} className={styles.offsetLabel}>
                      {m.off > 0 ? "▲+" : "▼"}
                      {m.off}¢
                    </text>
                  )}
                </>
              )}
            </g>
          );
        })}
      </svg>
      <p className={styles.caption}>
        Teclado con tónica en {NOTE_NAMES[tonicMidi % 12]}.{" "}
        {hasOffKey
          ? "Las flechas marcan notas que viven entre las teclas: el piano solo puede aproximarlas."
          : "Todos los grados caen sobre teclas del piano."}
      </p>
    </div>
  );
}
