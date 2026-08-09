// Chord progressions for the "En contexto" tab of the Chord Builder.
//
// A chord on its own is only a stack of intervals. What turns it into music is
// the key it sits in and the chord that follows it, so this catalogue stores
// each progression as explicit degree pairs — a semitone offset above the key
// root plus a chord id from `CHORDS`.
//
// Explicit pairs rather than a diatonic generator, on purpose: a generator can
// only produce the seven chords a scale harmonises to, and the three most
// instructive progressions here are the ones that break that rule. The 12-bar
// blues makes every degree a dominant seventh, the Andalusian cadence borrows
// its ♭VII and ♭VI from the natural minor, and the minor ii-V takes the major
// third of its V from the harmonic minor. Written out, they are just data;
// derived, they would each need their own exception.

import { CHORDS, NOTE_NAMES_ES } from "./data";
import type { Chord } from "./types";

/** One chord of a progression: `pc` semitones above the key root. */
export interface ProgressionStep {
  pc: number;
  chordId: string;
}

export interface Progression {
  id: string;
  name: string;
  /** Roman numerals, one per entry in `degrees` and in the same order. */
  roman: string[];
  degrees: ProgressionStep[];
  mode: "major" | "minor";
  /** Scale in `lib/scales/data.ts` this progression lives inside. */
  scaleId: string;
  desc: string;
  hear: string;
  bpm: number;
  beatsPerChord: number;
}

/** Every chord id below is present in `CHORDS`; `stepChord` falls back to the
 * major triad so a future typo degrades to a wrong chord, never a crash. */
export const PROGRESSIONS: readonly Progression[] = [
  {
    id: "I-V-vi-IV",
    name: "La de las cuatro (I–V–vi–IV)",
    roman: ["I", "V", "vi", "IV"],
    degrees: [
      { pc: 0, chordId: "maj" },
      { pc: 7, chordId: "maj" },
      { pc: 9, chordId: "min" },
      { pc: 5, chordId: "maj" },
    ],
    mode: "major",
    scaleId: "major",
    desc: "Sale de casa (I), se aleja al V, cae en el relativo menor (vi) y vuelve por el IV. Nunca cierra del todo: el último acorde deja la puerta abierta para repetir el ciclo, y por eso funciona tan bien en canciones con estribillo.",
    hear: "Medio catálogo del pop de los últimos treinta años",
    bpm: 96,
    beatsPerChord: 4,
  },
  {
    id: "I-vi-IV-V",
    name: "La de los años 50 (I–vi–IV–V)",
    roman: ["I", "vi", "IV", "V"],
    degrees: [
      { pc: 0, chordId: "maj" },
      { pc: 9, chordId: "min" },
      { pc: 5, chordId: "maj" },
      { pc: 7, chordId: "maj" },
    ],
    mode: "major",
    scaleId: "major",
    desc: "Los mismos cuatro acordes que la anterior en otro orden, y suena a otra década. Aquí el vi entra enseguida como una sombra pasajera, el IV prepara el terreno y el V empuja de vuelta al I. Mismo material, distinta historia: el orden es la composición.",
    hear: "Doo-wop · baladas de los cincuenta · boleros",
    bpm: 88,
    beatsPerChord: 4,
  },
  {
    id: "ii-V-I",
    name: "Cadencia de jazz (ii–V–I)",
    roman: ["ii7", "V7", "Imaj7"],
    degrees: [
      { pc: 2, chordId: "m7" },
      { pc: 7, chordId: "dom7" },
      { pc: 0, chordId: "maj7" },
    ],
    mode: "major",
    scaleId: "major",
    desc: "La célula mínima del jazz. El ii prepara sin tensión, el V7 la crea con su trítono y el Imaj7 la resuelve. Tres acordes que se pueden pegar uno detrás de otro en cualquier tonalidad, y esa es justamente la razón de que un estándar pueda cambiar de centro cada pocos compases.",
    hear: "Cualquier estándar de jazz · bossa nova",
    bpm: 120,
    beatsPerChord: 4,
  },
  {
    id: "ii-V-i",
    name: "Cadencia menor (iiø–V7–i)",
    roman: ["iiø", "V7", "i"],
    degrees: [
      { pc: 2, chordId: "m7b5" },
      { pc: 7, chordId: "dom7" },
      { pc: 0, chordId: "min" },
    ],
    mode: "minor",
    scaleId: "harm-minor",
    desc: "La misma lógica en menor y con más drama. El semidisminuido ocupa el lugar del ii y el V toma su tercera mayor prestada de la menor armónica: esa nota alterada es la sensible, la que queda a un semitono de la tónica y hace que la caída al i se sienta inevitable.",
    hear: "Jazz en tonalidad menor · tango · bandas sonoras",
    bpm: 108,
    beatsPerChord: 4,
  },
  {
    id: "blues12",
    name: "Blues de 12 compases",
    roman: ["I7", "I7", "I7", "I7", "IV7", "IV7", "I7", "I7", "V7", "IV7", "I7", "V7"],
    degrees: [
      { pc: 0, chordId: "dom7" },
      { pc: 0, chordId: "dom7" },
      { pc: 0, chordId: "dom7" },
      { pc: 0, chordId: "dom7" },
      { pc: 5, chordId: "dom7" },
      { pc: 5, chordId: "dom7" },
      { pc: 0, chordId: "dom7" },
      { pc: 0, chordId: "dom7" },
      { pc: 7, chordId: "dom7" },
      { pc: 5, chordId: "dom7" },
      { pc: 0, chordId: "dom7" },
      { pc: 7, chordId: "dom7" },
    ],
    mode: "major",
    scaleId: "blues",
    desc: "Doce compases, tres grados y todos con séptima menor. La teoría diatónica dice que solo el V puede ser dominante; aquí lo son los tres, así que la tensión nunca se apaga del todo y el último compás vuelve a empujar hacia el principio. No es un error de análisis: es el género.",
    hear: "Blues entero · rock and roll · R&B temprano",
    bpm: 112,
    beatsPerChord: 4,
  },
  {
    id: "andaluza",
    name: "Cadencia andaluza (i–♭VII–♭VI–V)",
    roman: ["i", "♭VII", "♭VI", "V"],
    degrees: [
      { pc: 0, chordId: "min" },
      { pc: 10, chordId: "maj" },
      { pc: 8, chordId: "maj" },
      { pc: 7, chordId: "maj" },
    ],
    mode: "minor",
    scaleId: "phrygian",
    desc: "Cuatro acordes que descienden por grados hasta el V y se quedan ahí, sin resolver al i. El ♭VII y el ♭VI vienen de la escala menor natural; el V es mayor porque toma su tercera de la menor armónica. Esa mezcla es lo que la aleja del pop en menor y la acerca al flamenco.",
    hear: "Flamenco · rock español · Hit the Road Jack",
    bpm: 92,
    beatsPerChord: 4,
  },
  {
    id: "canon",
    name: "Canon de Pachelbel (I–V–vi–iii–IV–I–IV–V)",
    roman: ["I", "V", "vi", "iii", "IV", "I", "IV", "V"],
    degrees: [
      { pc: 0, chordId: "maj" },
      { pc: 7, chordId: "maj" },
      { pc: 9, chordId: "min" },
      { pc: 4, chordId: "min" },
      { pc: 5, chordId: "maj" },
      { pc: 0, chordId: "maj" },
      { pc: 5, chordId: "maj" },
      { pc: 7, chordId: "maj" },
    ],
    mode: "major",
    scaleId: "major",
    desc: "Ocho acordes cuyo bajo baja por la escala casi nota a nota. Ningún acorde llama la atención por sí mismo: lo que engancha es la línea descendente que dibujan entre todos, una melodía escondida debajo de la armonía. Trescientos años después sigue sosteniendo baladas enteras.",
    hear: "Pachelbel · baladas pop · bandas sonoras de graduación",
    bpm: 84,
    beatsPerChord: 2,
  },
];

/** The catalogue entry a step points at. */
export function stepChord(step: ProgressionStep): Chord {
  return CHORDS.find((chord) => chord.id === step.chordId) ?? CHORDS[0];
}

/** The step's concrete chord name in a key, e.g. `Sol7` for V7 in Do. */
export function stepName(keyPc: number, step: ProgressionStep): string {
  const note = NOTE_NAMES_ES[(keyPc + step.pc) % NOTE_NAMES_ES.length];
  return `${note}${stepChord(step).suf}`;
}
