// Pitch detection (autocorrelation, ACF2+).
// Ported verbatim from reference/melody-to-midi.jsx, with the RMS silence
// threshold parameterized (was a hardcoded 0.008) so it can be driven by
// Settings.rmsThreshold.

/**
 * Detect the fundamental frequency of a time-domain audio buffer using the
 * ACF2+ autocorrelation method. Returns -1 when no reliable pitch is found
 * (too quiet, too short, or out of the accepted vocal/instrument range).
 */
export function autoCorrelate(
  buf: Float32Array<ArrayBuffer>,
  sampleRate: number,
  rmsThreshold: number
): number {
  let SIZE = buf.length;
  let rms = 0;
  for (let i = 0; i < SIZE; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / SIZE);
  if (rms < rmsThreshold) return -1; // too quiet

  let r1 = 0,
    r2 = SIZE - 1;
  const thres = 0.2;
  for (let i = 0; i < SIZE / 2; i++)
    if (Math.abs(buf[i]) < thres) {
      r1 = i;
      break;
    }
  for (let i = 1; i < SIZE / 2; i++)
    if (Math.abs(buf[SIZE - i]) < thres) {
      r2 = SIZE - i;
      break;
    }
  const trimmed = buf.slice(r1, r2);
  SIZE = trimmed.length;
  if (SIZE < 32) return -1;

  const c = new Array(SIZE).fill(0);
  for (let i = 0; i < SIZE; i++)
    for (let j = 0; j < SIZE - i; j++) c[i] += trimmed[j] * trimmed[j + i];

  let d = 0;
  while (d < SIZE - 1 && c[d] > c[d + 1]) d++;
  let maxval = -1,
    maxpos = -1;
  for (let i = d; i < SIZE; i++) {
    if (c[i] > maxval) {
      maxval = c[i];
      maxpos = i;
    }
  }
  let T0 = maxpos;
  if (T0 <= 0) return -1;

  const x1 = c[T0 - 1],
    x2 = c[T0],
    x3 = c[T0 + 1] ?? x2;
  const a = (x1 + x3 - 2 * x2) / 2;
  const b = (x3 - x1) / 2;
  if (a) T0 = T0 - b / (2 * a);

  const freq = sampleRate / T0;
  if (freq < 55 || freq > 1800) return -1;
  return freq;
}

const NOTE_NAMES = [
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
];

/** Convert a frequency in Hz to a fractional MIDI note number. */
export function freqToMidiFloat(f: number): number {
  return 69 + 12 * Math.log2(f / 440);
}

/** Convert an integer MIDI note number to a note name, e.g. 69 -> "A4". */
export function midiToName(m: number): string {
  return NOTE_NAMES[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);
}
