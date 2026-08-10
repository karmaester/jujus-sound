// Voicing helpers for the Chord Builder.
//
// An inversion does not change which notes a chord contains — it changes the
// order they are stacked in, which changes the bass note and therefore the
// feel. Every consumer (keyboard, audio, tension detection) reads the same
// voiced array so none of them has to re-derive the octave shifts.

import type { Interval } from "./types";

/** How many of the lowest chord tones are lifted one octave. */
export type Inversion = 0 | 1 | 2 | 3;

/** A chord tone placed at a concrete height, still carrying its interval
 * identity so labels can travel with the note. */
export interface VoicedTone {
  semi: number;
  interval: Interval;
}

/** Highest inversion a chord can actually be voiced in. Lifting *every* tone
 * would just transpose the whole chord an octave, not invert it, so a triad
 * tops out at the 2nd inversion and a dyad at the 1st. */
export function maxInversion(iv: readonly Interval[]): Inversion {
  return Math.min(3, Math.max(0, iv.length - 1)) as Inversion;
}

/** Voiced semitones for an inversion: the lowest `n` tones move up an octave. */
export function invert(iv: readonly Interval[], n: Inversion): VoicedTone[] {
  const ascending = [...iv].sort((a, b) => a[0] - b[0]);
  const lifted = ascending.map((interval, index) => ({
    semi: index < n ? interval[0] + 12 : interval[0],
    interval,
  }));
  // Re-sorted by height, not by interval number, so the keyboard's label pills
  // travel with the notes instead of staying on the root-position keys.
  return lifted.sort((a, b) => a.semi - b.semi);
}

/** Total distance every voiced tone would have to travel to reach its nearest
 * neighbour in `prev`. A crude but serviceable stand-in for real voice leading:
 * it measures how far the hand moves, which is what pianists optimise for. */
function travelCost(semis: readonly number[], prev: readonly number[]): number {
  return semis.reduce(
    (total, semi) =>
      total + Math.min(...prev.map((previous) => Math.abs(previous - semi))),
    0
  );
}

/** Pick the inversion whose voiced set moves least from `prev`. Used by PR 5. */
export function voiceLead(iv: readonly Interval[], prev: readonly number[]): number[] {
  const rootPosition = invert(iv, 0).map((tone) => tone.semi);
  if (prev.length === 0) return rootPosition;

  let best = rootPosition;
  let bestCost = travelCost(rootPosition, prev);

  for (let n = 1; n <= maxInversion(iv); n += 1) {
    const candidate = invert(iv, n as Inversion).map((tone) => tone.semi);
    const cost = travelCost(candidate, prev);
    // Strictly-less keeps root position on ties: when nothing is gained, the
    // plainest voicing is the least surprising one.
    if (cost < bestCost) {
      best = candidate;
      bestCost = cost;
    }
  }

  return best;
}
