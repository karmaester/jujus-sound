// Single source of truth for pitch-class names and MIDI/frequency conversion.
//
// Why this file exists: the same twelve note names and the same `midiFreq`
// formula used to live in three separate copies (`lib/pitch.ts`,
// `lib/scales/data.ts`, and the standalone chord-builder artifact). Any tool
// added later would have made a fourth. Keeping one definition here means a
// naming or tuning change happens in exactly one place; the old modules now
// re-export from here so no importer had to change.

/** Pitch-class names in English scientific notation (sharps only). */
export const NOTE_NAMES_EN = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
] as const;

/** Pitch-class names in Spanish solfège notation (sharps only). */
export const NOTE_NAMES_ES = [
  "Do",
  "Do♯",
  "Re",
  "Re♯",
  "Mi",
  "Fa",
  "Fa♯",
  "Sol",
  "Sol♯",
  "La",
  "La♯",
  "Si",
] as const;

/** Convert an (optionally fractional) MIDI note number to frequency in Hz. */
export const midiFreq = (m: number): number => 440 * Math.pow(2, (m - 69) / 12);

/**
 * Name a pitch class (0 = C). Accepts any integer — values outside 0-11,
 * including negatives, wrap into range.
 */
export function pcName(pc: number, lang: "en" | "es" = "es"): string {
  const index = ((pc % 12) + 12) % 12;
  return lang === "en" ? NOTE_NAMES_EN[index] : NOTE_NAMES_ES[index];
}
