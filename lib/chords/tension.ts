// Dissonance detection for the Chord Builder.
//
// Two distances inside a chord are what the ear registers as instability: the
// tritone (6 semitones, the interval that splits the octave in half and refuses
// to sit still) and the minor second (1 semitone, the direct rub between
// neighbouring keys).

export type TensionKind = "tritono" | "segunda-menor";

export interface Tension {
  a: number;
  b: number;
  kind: TensionKind;
}

const KIND_BY_DISTANCE: Record<number, TensionKind> = {
  1: "segunda-menor",
  6: "tritono",
};

/**
 * Every unstable pair inside a voiced set, sorted low tone first.
 *
 * The distance is read literally off the voiced set (`% 12`, not folded to the
 * smaller of `d` and `12 - d`). That is deliberate: a major seventh between two
 * chord tones is a minor second in pitch-class terms, but on the keyboard those
 * two keys sit an octave apart and nothing actually rubs. It only becomes a
 * real semitone clash once an inversion places them a key apart — and then this
 * finds it, because the input is the voiced set, not the interval list.
 *
 * Against the catalogue this yields one tritone for `dom7` (4-10), `dim`,
 * `m7b5` and `m6`, and two for `dim7` (0-6 and 3-9) — the "simetría total" its
 * description claims.
 */
export function findTensions(semis: readonly number[]): Tension[] {
  const ascending = [...new Set(semis)].sort((x, y) => x - y);
  const tensions: Tension[] = [];

  for (let i = 0; i < ascending.length; i += 1) {
    for (let j = i + 1; j < ascending.length; j += 1) {
      const kind = KIND_BY_DISTANCE[(ascending[j] - ascending[i]) % 12];
      if (kind) tensions.push({ a: ascending[i], b: ascending[j], kind });
    }
  }

  return tensions;
}

/** Uppercase on-canvas label, so the meaning never depends on the hue or on
 * the dashes alone. */
export const TENSION_LABELS: Record<TensionKind, string> = {
  tritono: "TRÍTONO",
  "segunda-menor": "2ª MENOR",
};
