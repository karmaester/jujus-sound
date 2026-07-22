// MIDI file builder (SMF format 0).
// Ported verbatim from reference/melody-to-midi.jsx, with TEMPO parameterized
// from a bpm argument instead of a hardcoded 500000 (120 bpm).

import type { Note } from "./types";

const TPQ = 480; // ticks per quarter

function vlq(n: number): number[] {
  const bytes = [n & 0x7f];
  n >>= 7;
  while (n > 0) {
    bytes.unshift((n & 0x7f) | 0x80);
    n >>= 7;
  }
  return bytes;
}

function u32(n: number): number[] {
  return [(n >> 24) & 0xff, (n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff];
}

function u16(n: number): number[] {
  return [(n >> 8) & 0xff, n & 0xff];
}

/** Build a Standard MIDI File (format 0) byte stream from a list of notes. */
export function buildMidi(notes: Note[], bpm: number): Uint8Array {
  const TEMPO = Math.round(60000000 / bpm); // µs per quarter
  const msToTicks = (ms: number) => Math.round((ms * TPQ) / (TEMPO / 1000));

  // Build absolute-time event list
  const events: { t: number; data: number[] }[] = [];
  notes.forEach((n) => {
    events.push({ t: msToTicks(n.start), data: [0x90, n.midi, 96] });
    events.push({ t: msToTicks(n.start + n.duration), data: [0x80, n.midi, 0] });
  });
  events.sort((a, b) => a.t - b.t);

  const track: number[] = [];
  // tempo meta event
  track.push(
    0x00,
    0xff,
    0x51,
    0x03,
    (TEMPO >> 16) & 0xff,
    (TEMPO >> 8) & 0xff,
    TEMPO & 0xff
  );
  let last = 0;
  events.forEach((ev) => {
    track.push(...vlq(ev.t - last), ...ev.data);
    last = ev.t;
  });
  track.push(0x00, 0xff, 0x2f, 0x00); // end of track

  const bytes = [
    0x4d,
    0x54,
    0x68,
    0x64,
    ...u32(6),
    ...u16(0),
    ...u16(1),
    ...u16(TPQ),
    0x4d,
    0x54,
    0x72,
    0x6b,
    ...u32(track.length),
    ...track,
  ];
  return new Uint8Array(bytes);
}

/** Filename for a downloaded MIDI file, e.g. "melody-120bpm.mid". */
export function midiFilename(bpm: number): string {
  return `melody-${bpm}bpm.mid`;
}
