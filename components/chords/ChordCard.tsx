import type { CSSProperties } from "react";
import { NOTE_NAMES_ES } from "@/lib/chords/data";
import { TENSION_LABELS, type Tension } from "@/lib/chords/tension";
import type { Inversion, VoicedTone } from "@/lib/chords/voicing";
import type { Chord } from "@/lib/chords/types";
import shared from "../shared.module.css";
import ChordKeyboard, { type KeyboardCompare } from "./ChordKeyboard";
import IntervalList from "./IntervalList";
import styles from "./ChordCard.module.css";

const INVERSION_LABEL_ID = "chord-inversion-label";

/** Short chip label plus the spelled-out name screen readers get. */
const INVERSIONS: readonly { label: string; aria: string }[] = [
  { label: "Fundamental", aria: "Posición fundamental" },
  { label: "1ª", aria: "Primera inversión" },
  { label: "2ª", aria: "Segunda inversión" },
  { label: "3ª", aria: "Tercera inversión" },
];

interface ChordCardProps {
  chord: Chord;
  rootPc: number;
  categoryLabel: string;
  color: string;
  voiced: readonly VoicedTone[];
  inversion: Inversion;
  tensions: readonly Tension[];
  compare: KeyboardCompare | null;
  activeSemis: ReadonlySet<number>;
  onInversionChange: (inversion: Inversion) => void;
  onPlayKey: (semi: number) => void;
  onPlayChordBlock: () => void;
  onPlayArpeggio: () => void;
  onPlayInterval: (semi: number) => void;
  onPlayTension: (tension: Tension) => void;
}

/** Presentational chord detail card; playback and selection state stay in the builder. */
export default function ChordCard({
  chord,
  rootPc,
  categoryLabel,
  color,
  voiced,
  inversion,
  tensions,
  compare,
  activeSemis,
  onInversionChange,
  onPlayKey,
  onPlayChordBlock,
  onPlayArpeggio,
  onPlayInterval,
  onPlayTension,
}: ChordCardProps) {
  const rootName = NOTE_NAMES_ES[rootPc];
  const noteAt = (semi: number) => NOTE_NAMES_ES[(rootPc + semi) % NOTE_NAMES_ES.length];
  const bassName = voiced.length > 0 ? noteAt(voiced[0].semi) : rootName;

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

      <p className={styles.inversionLabel} id={INVERSION_LABEL_ID}>
        INVERSIÓN
      </p>
      <div
        className={styles.inversionChips}
        role="group"
        aria-labelledby={INVERSION_LABEL_ID}
      >
        {INVERSIONS.map((option, index) => {
          const available = index <= chord.iv.length - 1;
          const active = inversion === index;
          return (
            <button
              key={option.label}
              type="button"
              className={shared.chip}
              data-active={active}
              aria-pressed={active}
              aria-label={option.aria}
              disabled={!available}
              onClick={() => onInversionChange(index as Inversion)}
              style={{ ["--accent-color" as string]: color }}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <div className={styles.keyboard}>
        <ChordKeyboard
          chord={chord}
          rootPc={rootPc}
          color={color}
          voiced={voiced}
          tensions={tensions}
          compare={compare}
          activeSemis={activeSemis}
          onPlayKey={onPlayKey}
        />
      </div>
      <p className={styles.keyboardCaption}>
        Dos octavas desde {rootName}. Toca cualquier tecla iluminada — las etiquetas indican el
        intervalo.{" "}
        {inversion === 0
          ? "En posición fundamental la nota más grave es la fundamental."
          : `En esta inversión la nota más grave es ${bassName}.`}
      </p>

      {tensions.length > 0 && (
        <p className={styles.tensionNote}>
          {/* Phrased as "in this voicing", not "in this chord": a maj7 only
              rubs once an inversion puts its seventh next to the root. */}
          {tensions.length === 1
            ? "En esta disposición hay una tensión:"
            : `En esta disposición hay ${tensions.length} tensiones:`}{" "}
          {tensions
            .map(
              (tension) =>
                `${TENSION_LABELS[tension.kind].toLocaleLowerCase("es")} entre ${noteAt(tension.a)} y ${noteAt(tension.b)}`
            )
            .join(" · ")}
          .
        </p>
      )}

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
        {/* Without a documented resolution there is nothing to resolve INTO,
            so the button would only play half the lesson. */}
        {chord.resolvesTo &&
          tensions.map((tension) => (
            <button
              key={`${tension.a}-${tension.b}`}
              type="button"
              onClick={() => onPlayTension(tension)}
              className={shared.btn}
              aria-label={`Escuchar la tensión entre ${noteAt(tension.a)} y ${noteAt(tension.b)} y su resolución`}
            >
              ♪ Escuchar la tensión: {noteAt(tension.a)} ↔ {noteAt(tension.b)}
            </button>
          ))}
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
