// A/B chord comparison for the Chord Builder.
//
// Comparison is done by PITCH CLASS, not by raw semitone offset. Two reasons:
// a chord's identity is its set of pitch classes (add9's novena at +14 and
// sus2's segunda at +2 are the same note an octave apart, and comparing raw
// offsets would report them as two different tones), and pitch classes survive
// inversion, so the diff stays stable while the user re-voices either side.

import type { Interval } from "./types";

export interface ChordDiff {
  shared: number[];
  onlyA: number[];
  onlyB: number[];
}

/** Normalises into 0-11 and drops octave duplicates. */
export function pitchClassOf(semi: number): number {
  return ((semi % 12) + 12) % 12;
}

function pitchClasses(iv: readonly Interval[]): number[] {
  return [...new Set(iv.map(([semi]) => pitchClassOf(semi)))].sort((a, b) => a - b);
}

export function diffChords(a: readonly Interval[], b: readonly Interval[]): ChordDiff {
  const pcA = pitchClasses(a);
  const pcB = pitchClasses(b);
  const inA = new Set(pcA);
  const inB = new Set(pcB);

  return {
    shared: pcA.filter((pc) => inB.has(pc)),
    onlyA: pcA.filter((pc) => !inB.has(pc)),
    onlyB: pcB.filter((pc) => !inA.has(pc)),
  };
}

function count(n: number, singular: string, plural: string): string {
  return `${n} ${n === 1 ? singular : plural}`;
}

/** "3M (4 semitonos)" — the interval's own label plus its distance, so the
 * reader connects the shorthand to the number of keys it spans. */
function describeTone(iv: readonly Interval[], pc: number): string {
  const interval = iv.find(([semi]) => pitchClassOf(semi) === pc);
  if (!interval) return "una nota";
  const [semi, label] = interval;
  return `${label} (${count(semi, "semitono", "semitonos")})`;
}

/** Spanish sentence describing the difference. */
export function describeDiff(a: readonly Interval[], b: readonly Interval[]): string {
  const { onlyA, onlyB } = diffChords(a, b);

  if (onlyA.length === 0 && onlyB.length === 0) {
    return "Los dos acordes tienen exactamente las mismas notas.";
  }

  // The most instructive case, and the one this whole comparison exists for:
  // one tone slides and the chord's whole character changes.
  if (onlyA.length === 1 && onlyB.length === 1) {
    return `Una sola tecla se mueve: ${describeTone(a, onlyA[0])} → ${describeTone(b, onlyB[0])}.`;
  }

  if (onlyA.length === 0) {
    const verb = onlyB.length === 1 ? "Se añade" : "Se añaden";
    return `${verb} ${count(onlyB.length, "nota nueva", "notas nuevas")}; el resto se mantiene.`;
  }

  if (onlyB.length === 0) {
    const verb = onlyA.length === 1 ? "Se quita" : "Se quitan";
    return `${verb} ${count(onlyA.length, "nota", "notas")}; el resto se mantiene.`;
  }

  // Both sides changed and it is not a clean one-for-one swap, so the honest
  // summary is just how many tones are not shared.
  return `Cambian ${count(onlyA.length + onlyB.length, "nota", "notas")}.`;
}
