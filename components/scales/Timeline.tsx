"use client";

import { FAMILIES, fmtYear } from "@/lib/scales/data";
import type { Scale } from "@/lib/scales/types";
import styles from "./Timeline.module.css";

interface TimelineProps {
  scales: Scale[];
  onSelect: (id: string) => void;
}

/** Horizontally scrolling strip of scales sorted by codification year. */
export default function Timeline({ scales, onSelect }: TimelineProps) {
  return (
    <div className={styles.wrap}>
      <p className={styles.hint}>CUÁNDO CADA TRADICIÓN PUSO SU TEORÍA POR ESCRITO — TOCA PARA ABRIR</p>
      <div className={styles.strip}>
        {scales.map((s) => {
          const color = FAMILIES[s.family].color;
          return (
            <button
              key={s.id}
              onClick={() => onSelect(s.id)}
              className={styles.card}
              style={{ borderTopColor: color, ["--card-color" as string]: `${color}44` }}
            >
              <div className={styles.year} style={{ color }}>
                {fmtYear(s.year)}
              </div>
              <div className={styles.name}>{s.name}</div>
              <div className={styles.region}>{s.region}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
