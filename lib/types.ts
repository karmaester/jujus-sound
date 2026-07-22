// Shared domain types used across hooks and components.

/** A captured or in-progress note in the piano roll timeline. */
export interface Note {
  /** MIDI note number (0-127). */
  midi: number;
  /** Start time in milliseconds, relative to recording start. */
  start: number;
  /** Duration in milliseconds. */
  duration: number;
  /** True while the note is still being sung/played (not yet closed). */
  live?: boolean;
}

/** Live pitch readout shown in the tuner while listening. */
export interface LivePitch {
  /** Note name, e.g. "A4". */
  name: string;
  /** Deviation from the nearest semitone, in cents (-50..50). */
  cents: number;
  /** Detected frequency in Hz, rounded. */
  freq: number;
}

/** User-configurable capture/export settings. */
export interface Settings {
  /** Export tempo in beats per minute. */
  bpm: number;
  /** Microphone sensitivity: RMS threshold below which a frame is "silence". Lower = more sensitive. */
  rmsThreshold: number;
  /** Minimum note duration in milliseconds; shorter blips are discarded. */
  minNoteDurationMs: number;
}

export const DEFAULT_SETTINGS: Settings = {
  bpm: 120,
  rmsThreshold: 0.008,
  minNoteDurationMs: 80,
};

/** A Note with a stable UI-only identity, used by the piano roll for
 * selection and editing (transpose / resize / delete). Not persisted to
 * MIDI — stripped before export. */
export interface EditableNote extends Note {
  id: number;
}
