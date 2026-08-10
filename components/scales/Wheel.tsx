"use client";

import type { Scale } from "@/lib/scales/types";
import styles from "./Wheel.module.css";

interface WheelProps {
  scale: Scale;
  cents: number[];
  color: string;
  activeIdx: number;
  onTap: (index: number) => void;
  compareCents?: number[] | null;
  compareColor?: string | null;
}

const round = (n: number) => Math.round(n * 1000) / 1000;

/** Circular interval map: each degree placed at its angle around a 1200¢
 * octave. Geometry ported verbatim from the original artifact's Wheel. */
export default function Wheel({ scale, cents, color, activeIdx, onTap, compareCents, compareColor }: WheelProps) {
  const R = 118;
  const C = 150;
  const pt = (c: number, r: number): [number, number] => {
    const a = (c / 1200) * Math.PI * 2 - Math.PI / 2;
    // Rounded, and not for tidiness: `Math.cos`/`Math.sin` are only specified
    // to be approximations, so Node and the browser can disagree in the last
    // bit and React reports that as a hydration mismatch. Three decimals is
    // finer than a 300-unit viewBox can render and identical on both sides.
    // Only visible since `/escalas?scale=…` server-renders the Explore tab.
    return [round(C + r * Math.cos(a)), round(C + r * Math.sin(a))];
  };

  return (
    <svg viewBox="0 0 300 300" className={styles.svg}>
      {Array.from({ length: 12 }, (_, i) => {
        const [x1, y1] = pt(i * 100, R - 6);
        const [x2, y2] = pt(i * 100, R + 6);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className={styles.tick} />;
      })}
      <circle cx={C} cy={C} r={R} className={styles.ring} />
      {compareCents &&
        compareCents.map((c, i) => {
          const cc = c >= 1200 ? c - 1200 : c;
          const [x, y] = pt(cc, R);
          const [cx2, cy2] = pt(cc, 40);
          return (
            <g key={`c${i}`} opacity="0.55">
              <line x1={cx2} y1={cy2} x2={x} y2={y} stroke={compareColor ?? undefined} strokeWidth="1.5" strokeDasharray="3 3" />
              <circle cx={x} cy={y} r="5" fill="none" stroke={compareColor ?? undefined} strokeWidth="2" />
            </g>
          );
        })}
      {cents.map((c, i) => {
        const cc = c >= 1200 ? c - 1200 : c;
        const [x, y] = pt(cc, R);
        const [ix, iy] = pt(cc, 40);
        const [lx, ly] = pt(cc, R + 20);
        const active = activeIdx === i;
        return (
          <g key={i} onClick={() => onTap(i)} className={styles.degree}>
            <line x1={ix} y1={iy} x2={x} y2={y} stroke={color} strokeWidth={active ? 3 : 1.5} opacity={active ? 1 : 0.7} />
            <circle cx={x} cy={y} r={active ? 10 : 7} fill={active ? color : "var(--surface)"} stroke={color} strokeWidth="2" />
            <text x={lx} y={ly + 4} textAnchor="middle" className={styles.label}>
              {scale.labels[i]}
            </text>
          </g>
        );
      })}
      <text x={C} y={C - 4} textAnchor="middle" className={styles.centerLabel}>
        1200¢
      </text>
      <text x={C} y={C + 12} textAnchor="middle" className={styles.centerSub}>
        = 360°
      </text>
    </svg>
  );
}
