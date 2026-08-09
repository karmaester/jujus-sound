"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BASE_MIDI, NOTE_NAMES_ES, midiFreq } from "@/lib/chords/data";
import { PROGRESSIONS, stepChord, stepName, type Progression } from "@/lib/chords/progressions";
import { invert, voiceLead } from "@/lib/chords/voicing";
import type { UseChordsAudioResult } from "@/hooks/useChordsAudio";
import shared from "../shared.module.css";
import styles from "./ProgressionTab.module.css";

const PROGRESSION_LABEL_ID = "progression-picker-label";
const KEY_LABEL_ID = "progression-key-label";
const TEMPO_INPUT_ID = "progression-tempo";

const MIN_BPM = 50;
const MAX_BPM = 180;
const BPM_STEP = 2;

/** No bar is sounding. */
const NO_BAR = -1;

const OCTAVE = 12;

/**
 * Every chord is anchored one octave below the tab's base register, and the
 * base is raised by the same octave to compensate.
 *
 * This is not cosmetic. `voiceLead` chooses among inversions, and an inversion
 * only ever lifts notes: a chord whose root position already sits above the
 * previous voicing has nowhere to go, so the toggle would change nothing. Put
 * the chord at the bottom of its range instead and the candidate inversions
 * span the previous chord from below, which is when picking one starts to mean
 * something. Root position lands in the same register as the builder either way.
 */
const ROOT_ANCHOR = -OCTAVE;
const PROGRESSION_BASE_MIDI = BASE_MIDI + OCTAVE;

type ProgressionTabProps = Pick<UseChordsAudioResult, "playChord" | "stopAll">;

/**
 * Semitones from the tab's base note for every chord of a progression.
 *
 * `voiceLead` reasons inside one chord's own space (semitones above *its*
 * root), so the previous voicing is translated into that space before the
 * comparison and the winner is translated back out. With `leading` off every
 * chord is voiced in root position, which is exactly the point: the same
 * harmony, played by a hand that refuses to move.
 */
function buildVoicings(progression: Progression, leading: boolean): number[][] {
  const chain: number[][] = [];
  for (const step of progression.degrees) {
    const chord = stepChord(step);
    const anchor = step.pc + ROOT_ANCHOR;
    const previous = chain[chain.length - 1] ?? [];
    const local = leading
      ? voiceLead(
          chord.iv,
          previous.map((semi) => semi - anchor)
        )
      : invert(chord.iv, 0).map((tone) => tone.semi);
    chain.push(local.map((semi) => semi + anchor));
  }
  return chain;
}

const sameVoicings = (a: readonly number[][], b: readonly number[][]) =>
  a.length === b.length &&
  a.every((chord, i) => chord.length === b[i].length && chord.every((semi, j) => semi === b[i][j]));

/**
 * The "En contexto" tab: a progression player that puts chords back where they
 * came from — a key.
 *
 * Audio is not owned here. `playChord`/`stopAll` come down from `ChordBuilder`
 * so both tabs share one AudioContext and one registry of live voices; a second
 * `useChordsAudio()` instance would open a second context that the builder's
 * `stopAll` could never silence. Timers, on the other hand, are local: they
 * belong to this sequence and die with it. The builder unmounts this tab on a
 * tab switch precisely so that cleanup is not something anyone has to remember.
 */
export default function ProgressionTab({ playChord, stopAll }: ProgressionTabProps) {
  const [progressionId, setProgressionId] = useState(PROGRESSIONS[0].id);
  const [keyPc, setKeyPc] = useState(0);
  const [bpm, setBpm] = useState(PROGRESSIONS[0].bpm);
  const [leading, setLeading] = useState(true);
  const [activeBar, setActiveBar] = useState(NO_BAR);
  const [playing, setPlaying] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const progression = useMemo(
    () => PROGRESSIONS.find((p) => p.id === progressionId) ?? PROGRESSIONS[0],
    [progressionId]
  );

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Leaving the tab must not leave a scheduled progression playing on.
  useEffect(() => stopAll, [stopAll]);

  const rootVoicings = useMemo(() => buildVoicings(progression, false), [progression]);
  const ledVoicings = useMemo(() => buildVoicings(progression, true), [progression]);
  const voicings = leading ? ledVoicings : rootVoicings;

  // Descending progressions such as the Andalusian cadence are already their
  // own shortest path, so the toggle genuinely changes nothing there. Saying so
  // beats letting the user conclude the button is broken.
  const leadingIsMoot = useMemo(
    () => sameVoicings(rootVoicings, ledVoicings),
    [rootVoicings, ledVoicings]
  );

  const freqOf = useCallback(
    (semi: number) => midiFreq(PROGRESSION_BASE_MIDI + keyPc + semi),
    [keyPc]
  );

  const clearPendingTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  const schedule = useCallback((callback: () => void, delayMs: number) => {
    const timer = setTimeout(() => {
      timers.current = timers.current.filter((candidate) => candidate !== timer);
      callback();
    }, delayMs);
    timers.current.push(timer);
  }, []);

  /** Same discipline as the builder's `preparePlayback`: kill the timers, kill
   * the sound, then reset everything the timers were going to touch. */
  const stopSequence = useCallback(() => {
    clearPendingTimers();
    stopAll();
    setActiveBar(NO_BAR);
    setPlaying(false);
  }, [clearPendingTimers, stopAll]);

  const play = useCallback(() => {
    stopSequence();
    const secPerChord = (60 / bpm) * progression.beatsPerChord;
    voicings.forEach((semis, index) => {
      playChord(semis.map(freqOf), { when: index * secPerChord, dur: secPerChord });
      schedule(() => setActiveBar(index), index * secPerChord * 1000);
    });
    schedule(() => {
      setActiveBar(NO_BAR);
      setPlaying(false);
    }, voicings.length * secPerChord * 1000);
    setPlaying(true);
  }, [bpm, freqOf, playChord, progression, schedule, stopSequence, voicings]);

  /** Each progression carries the tempo it actually breathes at, so switching
   * one in also resets the slider instead of playing a blues at ballad speed. */
  const selectProgression = (id: string) => {
    stopSequence();
    const next = PROGRESSIONS.find((p) => p.id === id) ?? PROGRESSIONS[0];
    setProgressionId(next.id);
    setBpm(next.bpm);
  };

  const selectKey = (pc: number) => {
    stopSequence();
    setKeyPc(pc);
  };

  const selectBpm = (next: number) => {
    stopSequence();
    setBpm(next);
  };

  const toggleLeading = () => {
    stopSequence();
    setLeading((current) => !current);
  };

  const keyName = NOTE_NAMES_ES[keyPc];
  const modeName = progression.mode === "major" ? "mayor" : "menor";

  return (
    <div className={styles.wrap}>
      <p className={styles.intro}>
        Un acorde aislado no dice nada todavía. El mismo Fa mayor es reposo en una canción y tensión
        en otra: lo que cambia no es el acorde, es la tonalidad en la que cae. Aquí los acordes dejan
        de ser fichas sueltas y se convierten en frases.
      </p>

      <p className={styles.selectorLabel} id={PROGRESSION_LABEL_ID}>
        ELIGE UNA PROGRESIÓN
      </p>
      <div className={styles.chipRow} role="group" aria-labelledby={PROGRESSION_LABEL_ID}>
        {PROGRESSIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            className={shared.chip}
            data-active={option.id === progression.id}
            aria-pressed={option.id === progression.id}
            onClick={() => selectProgression(option.id)}
          >
            {option.name}
          </button>
        ))}
      </div>

      <p className={styles.selectorLabel} id={KEY_LABEL_ID}>
        ELIGE LA TONALIDAD
      </p>
      <div className={styles.chipRow} role="group" aria-labelledby={KEY_LABEL_ID}>
        {NOTE_NAMES_ES.map((note, pc) => (
          <button
            key={note}
            type="button"
            className={shared.chip}
            data-active={keyPc === pc}
            aria-pressed={keyPc === pc}
            onClick={() => selectKey(pc)}
          >
            {note}
          </button>
        ))}
      </div>

      <section className={styles.player} aria-label={`Reproductor de ${progression.name}`}>
        <header className={styles.playerHead}>
          <h3 className={styles.playerTitle}>{progression.name}</h3>
          <p className={styles.playerKey}>
            en {keyName} {modeName}
          </p>
        </header>

        <ol className={styles.bars}>
          {progression.degrees.map((step, index) => (
            <li
              key={`${index}-${step.pc}-${step.chordId}`}
              className={styles.bar}
              data-active={index === activeBar}
              aria-current={index === activeBar ? "step" : undefined}
            >
              <span className={styles.roman}>{progression.roman[index]}</span>
              <span className={styles.chordName}>{stepName(keyPc, step)}</span>
            </li>
          ))}
        </ol>

        <div className={styles.transport}>
          <button type="button" className={`${shared.btn} ${shared.btnPrimary}`} onClick={play}>
            ▶ Tocar
          </button>
          <button
            type="button"
            className={shared.btn}
            onClick={stopSequence}
            disabled={!playing}
          >
            ■ Parar
          </button>

          <label className={styles.tempo} htmlFor={TEMPO_INPUT_ID}>
            <span className={styles.tempoLabel}>Tempo</span>
            <input
              id={TEMPO_INPUT_ID}
              type="range"
              min={MIN_BPM}
              max={MAX_BPM}
              step={BPM_STEP}
              value={bpm}
              onChange={(event) => selectBpm(Number(event.target.value))}
              className={styles.tempoRange}
            />
            {/* The range input already announces its value, so the visible
                read-out is decoration for the eye only. */}
            <span className={styles.tempoValue} aria-hidden="true">
              {bpm} bpm
            </span>
          </label>

          <button
            type="button"
            className={shared.chip}
            data-active={leading}
            aria-pressed={leading}
            onClick={toggleLeading}
          >
            Conducción de voces
          </button>
        </div>

        <p className={styles.hint}>
          {leading
            ? "Conducción de voces ACTIVADA: cada acorde se invierte para quedar lo más cerca posible del anterior, así que las notas comunes se quedan quietas y solo se mueve lo justo. Es lo que hace un pianista sin pensarlo."
            : "Conducción de voces DESACTIVADA: todos los acordes van en posición fundamental y la mano salta de uno a otro. Son exactamente los mismos acordes que con el interruptor puesto — actívalo y vuelve a tocar."}
          {leadingIsMoot && (
            <>
              {" "}
              <strong>
                En esta progresión concreta no vas a oír ninguna diferencia: sus acordes ya bajan
                paso a paso, así que la posición fundamental es el camino más corto. Invertir no
                siempre hace falta.
              </strong>
            </>
          )}
        </p>

        <p className={shared.srOnly} aria-live="polite" aria-atomic="true">
          {activeBar !== NO_BAR && (
            <span key={activeBar}>
              Acorde {activeBar + 1} de {progression.degrees.length}:{" "}
              {stepName(keyPc, progression.degrees[activeBar])}.
            </span>
          )}
        </p>
      </section>

      <section className={styles.notes}>
        <p className={styles.desc}>{progression.desc}</p>
        <p className={styles.hear}>
          <span className={styles.hearLabel}>DÓNDE SE OYE</span> {progression.hear}
        </p>
        <Link className={styles.scaleLink} href={`/escalas?scale=${progression.scaleId}`}>
          Escuchar la escala de la que salen estos acordes →
        </Link>
      </section>
    </div>
  );
}
