import type { CSSProperties } from "react";
import { NOTE_NAMES_ES } from "@/lib/chords/data";
import type { Chord } from "@/lib/chords/types";
import shared from "../shared.module.css";
import ChordKeyboard from "./ChordKeyboard";
import IntervalList from "./IntervalList";
import styles from "./ChordCard.module.css";

interface ChordCardProps {
  chord: Chord;
  rootPc: number;
  categoryLabel: string;
  color: string;
  activeSemis: ReadonlySet<number>;
  onPlayKey: (semi: number) => void;
  onPlayChordBlock: () => void;
  onPlayArpeggio: () => void;
  onPlayInterval: (semi: number) => void;
}

/** Presentational chord detail card; playback and selection state stay in the builder. */
export default function ChordCard({
  chord,
  rootPc,
  categoryLabel,
  color,
  activeSemis,
  onPlayKey,
  onPlayChordBlock,
  onPlayArpeggio,
  onPlayInterval,
}: ChordCardProps) {
  const rootName = NOTE_NAMES_ES[rootPc];

  return (
    <section
      className={styles.card}
      style={{ ["--accent-color" as string]: color } as CSSProperties}
      aria-labelledby="current-chord-name"
    >
      <div className={styles.cardHeader}>
        <div>
          <span className={styles.catEyebrow}>{categoryLabel.toUpperCase()}</span>
          <h2 className={styles.chordName} id="current-chord-name">
            {rootName}
            {chord.suf && <span className={styles.suffix}> {chord.suf}</span>} — {chord.name}
          </h2>
        </div>
        <div className={styles.formula}>{chord.formula}</div>
      </div>

      <p className={styles.desc}>{chord.desc}</p>
      <p className={styles.character}>
        <em>{chord.mood}</em>
        <span className={styles.hear}> — escúchalo en: {chord.hear}</span>
      </p>

      <div className={styles.keyboard}>
        <ChordKeyboard
          chord={chord}
          rootPc={rootPc}
          color={color}
          activeSemis={activeSemis}
          onPlayKey={onPlayKey}
        />
      </div>
      <p className={styles.keyboardCaption}>
        Dos octavas desde {rootName}. Toca cualquier tecla iluminada — las etiquetas indican el
        intervalo.
      </p>

      <div className={styles.actions}>
        <button
          type="button"
          onClick={onPlayChordBlock}
          className={`${shared.btn} ${shared.btnPrimary}`}
          style={{ ["--accent-color" as string]: color } as CSSProperties}
          aria-label={`Tocar el acorde ${rootName} ${chord.name}`}
        >
          ▶ Tocar acorde
        </button>
        <button
          type="button"
          onClick={onPlayArpeggio}
          className={`${shared.btn} ${shared.btnPrimary}`}
          style={{ ["--accent-color" as string]: color } as CSSProperties}
          aria-label={`Tocar ${rootName} ${chord.name} como arpegio`}
        >
          ♪ Arpegio
        </button>
      </div>

      <IntervalList
        chord={chord}
        rootPc={rootPc}
        color={color}
        onPlayInterval={onPlayInterval}
      />
    </section>
  );
}
