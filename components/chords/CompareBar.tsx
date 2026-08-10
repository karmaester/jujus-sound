"use client";

import type { CSSProperties } from "react";
import { NOTE_NAMES_ES } from "@/lib/chords/data";
import type { ChordDiff } from "@/lib/chords/compare";
import type { Chord } from "@/lib/chords/types";
import shared from "../shared.module.css";
import styles from "./CompareBar.module.css";

const TITLE_ID = "chord-compare-title";

/** One-tap pairs that set both sides at once — the three comparisons that
 * teach the most per click. */
const PRESETS: readonly { label: string; a: string; b: string }[] = [
  { label: "Mayor ↔ Menor", a: "maj", b: "min" },
  { label: "sus4 → Mayor", a: "sus4", b: "maj" },
  { label: "maj7 ↔ 7", a: "maj7", b: "dom7" },
];

interface CompareBarProps {
  chordId: string;
  compareId: string;
  options: readonly Chord[];
  rootPc: number;
  nameA: string;
  nameB: string;
  colorA: string;
  colorB: string;
  diff: ChordDiff | null;
  diffText: string;
  onCompareChange: (id: string) => void;
  onSelectPair: (chordId: string, compareId: string) => void;
  onPlayA: () => void;
  onPlayB: () => void;
  onPlayAB: () => void;
}

const noteList = (rootPc: number, pcs: readonly number[]) =>
  pcs.length === 0
    ? "ninguna"
    : pcs.map((pc) => NOTE_NAMES_ES[(rootPc + pc) % NOTE_NAMES_ES.length]).join(" · ");

/** A/B chord comparison controls plus the plain-language read-out of what
 * actually differs between the two. */
export default function CompareBar({
  chordId,
  compareId,
  options,
  rootPc,
  nameA,
  nameB,
  colorA,
  colorB,
  diff,
  diffText,
  onCompareChange,
  onSelectPair,
  onPlayA,
  onPlayB,
  onPlayAB,
}: CompareBarProps) {
  const comparing = diff !== null;

  return (
    <section className={styles.bar} aria-labelledby={TITLE_ID}>
      <h3 className={styles.title} id={TITLE_ID}>
        COMPARA DOS ACORDES
      </h3>

      <div className={styles.row}>
        <select
          className={shared.select}
          value={compareId}
          onChange={(event) => onCompareChange(event.target.value)}
          aria-label="Comparar el acorde actual con otro acorde"
        >
          <option value="">comparar con…</option>
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>

        <button
          type="button"
          className={shared.btn}
          onClick={onPlayA}
          disabled={!comparing}
          aria-label={`Tocar ${nameA}`}
        >
          A ▶
        </button>
        <button
          type="button"
          className={shared.btn}
          onClick={onPlayB}
          disabled={!comparing}
          aria-label={`Tocar ${nameB}`}
        >
          B ▶
        </button>
        <button
          type="button"
          className={shared.btn}
          onClick={onPlayAB}
          disabled={!comparing}
          aria-label={`Tocar ${nameA}, luego ${nameB} y volver a ${nameA}`}
        >
          A↔B ▶
        </button>
      </div>

      <div className={styles.presets}>
        <span className={styles.presetLabel}>ATAJOS</span>
        {PRESETS.map((preset) => {
          const active = chordId === preset.a && compareId === preset.b;
          return (
            <button
              key={preset.label}
              type="button"
              className={shared.chip}
              data-active={active}
              aria-pressed={active}
              onClick={() => onSelectPair(preset.a, preset.b)}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {diff && (
        <>
          <p className={styles.diffText}>{diffText}</p>
          <ul className={styles.legend}>
            <li>
              <span className={styles.swatchFilled} aria-hidden="true" />
              <strong>Relleno</strong> — en los dos acordes: {noteList(rootPc, diff.shared)}
            </li>
            <li>
              <span
                className={styles.swatchRing}
                style={{ ["--swatch-color" as string]: colorA } as CSSProperties}
                aria-hidden="true"
              />
              <strong>Anillo</strong> — solo en {nameA}: {noteList(rootPc, diff.onlyA)}
            </li>
            <li>
              <span
                className={styles.swatchRing}
                style={{ ["--swatch-color" as string]: colorB } as CSSProperties}
                aria-hidden="true"
              />
              <strong>Anillo</strong> — solo en {nameB}: {noteList(rootPc, diff.onlyB)}
            </li>
          </ul>
        </>
      )}
    </section>
  );
}
