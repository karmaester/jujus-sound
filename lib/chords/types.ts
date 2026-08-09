// Domain types for the Chord Builder (Constructor de Acordes).

export type ChordCatId = "triadas" | "sus" | "septimas" | "ext";

/** Categorical color + label for a chord family. Kept as a plain data-viz
 * constant (not a design token) — the hue carries meaning across the app. */
export interface ChordCat {
  label: string;
  color: string;
}

/** [semitones from root, short label, full Spanish name] */
export type Interval = readonly [number, string, string];

/** One chord record: interval structure plus the didactic prose that explains
 * what those intervals do to the ear. */
export interface Chord {
  id: string;
  cat: ChordCatId;
  name: string;
  /** Suffix appended to the root note name (e.g. "m7", "" for major). */
  suf: string;
  iv: readonly Interval[];
  formula: string;
  desc: string;
  mood: string;
  hear: string;
  /** Where this chord's tension wants to resolve. Used by PR 4. */
  resolvesTo?: { pcOffset: number; chordId: string };
}
