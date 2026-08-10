import type { CSSProperties } from "react";
import { NOTE_NAMES_ES } from "@/lib/chords/data";
import type { Chord } from "@/lib/chords/types";
import shared from "../shared.module.css";
import styles from "./IntervalList.module.css";

interface IntervalListProps {
  chord: Chord;
  rootPc: number;
  color: string;
  onPlayInterval: (semi: number) => void;
}

/** Didactic breakdown of every chord tone against the selected root. */
export default function IntervalList({
  chord,
  rootPc,
  color,
  onPlayInterval,
}: IntervalListProps) {
  const rootName = NOTE_NAMES_ES[rootPc];

  return (
    <section
      className={styles.list}
      aria-labelledby="interval-anatomy-title"
      style={{ ["--accent-color" as string]: color } as CSSProperties}
    >
      <h3 className={styles.title} id="interval-anatomy-title">
        ANATOMÍA — CADA INTERVALO CONTRA LA FUNDAMENTAL
      </h3>
      {chord.iv.map(([semi, shortLabel, fullName]) => {
        const noteName = NOTE_NAMES_ES[(rootPc + semi) % NOTE_NAMES_ES.length];
        return (
          <div className={styles.row} key={semi}>
            <span className={styles.pill}>{shortLabel}</span>
            <span className={styles.description}>
              {fullName}
              <span className={styles.details}>
                {" "}· {semi} semitono{semi === 1 ? "" : "s"} · {noteName}
              </span>
            </span>
            {semi !== 0 && (
              <button
                type="button"
                className={`${shared.btn} ${styles.listenButton}`}
                onClick={() => onPlayInterval(semi)}
                aria-label={`Escuchar ${noteName}, ${fullName.toLocaleLowerCase("es")}, contra la fundamental ${rootName}`}
              >
                ▶ Escuchar
              </button>
            )}
          </div>
        );
      })}
    </section>
  );
}
