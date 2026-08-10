// Tool-neutral audio contracts.
//
// These types describe "play a frequency" and nothing about scales, chords, or
// any particular tool. They live outside `lib/scales/` so a second or third
// tool can depend on the contract without importing the scales domain.

/** Options accepted by the additive-synth `playNote`. */
export interface PlayNoteOptions {
  when?: number;
  dur?: number;
  bell?: boolean;
  gain?: number;
}

export type PlayNoteFn = (freq: number, options?: PlayNoteOptions) => void;
