// Domain types for the World Scales explorer (Atlas de Escalas).

import type { PlayNoteFn } from "@/lib/audio-types";

export type FamilyId =
  | "western"
  | "pentatonic"
  | "blues"
  | "maqam"
  | "indian"
  | "eastasian"
  | "gamelan"
  | "other";

/** Categorical color + label for a scale family. Kept as a plain data-viz
 * constant (not a design token) — the hue carries meaning across the app. */
export interface Family {
  label: string;
  color: string;
}

/** One scale record: interval structure in cents plus historical/cultural context. */
export interface Scale {
  id: string;
  name: string;
  family: FamilyId;
  /** Interval structure in cents from the tonic (12-TET approximation). */
  cents: number[];
  /** Measured/historical "authentic" tuning, when it differs from 12-TET. */
  centsAuth?: number[];
  /** Label describing what `centsAuth` represents (e.g. "entonación justa"). */
  authLabel?: string;
  /** Degree labels shown on the wheel/piano/guitar (solfège or scale-degree numerals). */
  labels: string[];
  /** Approximate year the scale/theory was first codified (negative = BCE). */
  year: number;
  region: string;
  figures: string;
  story: string;
  teen: string;
  character: string;
  hear: string;
  /** True when real-world tuning varies by performer/tradition — values are representative. */
  tuningVaries?: boolean;
  /** True when the scale relies on microtones not expressible in 12-TET. */
  microtonal?: boolean;
  /** True when the scale can't be mapped onto piano/guitar at all (e.g. stretched octaves). */
  unmappable?: boolean;
}

export interface Tonic {
  label: string;
  midi: number;
}

export interface FeedbackState {
  ok: boolean;
  msg: string;
}

// Re-exported from the tool-neutral audio contracts so existing importers keep
// working; the definitions themselves are not scales-specific.
export type { PlayNoteFn, PlayNoteOptions } from "@/lib/audio-types";

/** Shared prop contract for the six ear-training lessons. */
export interface LessonProps {
  playNote: PlayNoteFn;
  onDone: () => void;
  goToScale?: (id: string) => void;
}
