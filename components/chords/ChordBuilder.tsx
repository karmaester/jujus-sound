"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import DeepDive from "@/components/learn/DeepDive";
import { useChordsAudio } from "@/hooks/useChordsAudio";
import { BASE_MIDI, CATS, CHORDS, NOTE_NAMES_ES, midiFreq } from "@/lib/chords/data";
import type { ChordCatId } from "@/lib/chords/types";
import shared from "../shared.module.css";
import ChordCard from "./ChordCard";
import styles from "./ChordBuilder.module.css";

const ROOT_LABEL_ID = "chord-root-label";
const catLabelId = (id: string) => `chord-cat-${id}`;

/** Seconds between arpeggio voices — slow enough that the ear separates each
 * interval instead of hearing one blurred chord. */
const ARPEGGIO_STEP = 0.3;
const BLOCK_DURATION = 1.6;
const INTERVAL_FLASH_MS = 700;
const KEY_FLASH_MS = 500;

/** Client orchestrator for the chord builder: root/chord selection, the
 * didactic card, and the polyphonic audio engine. Ported from the original
 * standalone `ConstructorAcordes` artifact. */
export default function ChordBuilder() {
  const [rootPc, setRootPc] = useState(0);
  const [chordId, setChordId] = useState("maj");
  const [activeSemis, setActiveSemis] = useState<ReadonlySet<number>>(() => new Set());
  const [playbackAnnouncement, setPlaybackAnnouncement] = useState({ note: "", sequence: 0 });
  const { playNote, playChord, stopAll } = useChordsAudio();
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const chord = useMemo(() => CHORDS.find((c) => c.id === chordId) ?? CHORDS[0], [chordId]);
  const cat = CATS[chord.cat];

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Silence anything still scheduled when the user navigates away.
  useEffect(() => stopAll, [stopAll]);

  const freqOf = useCallback((semi: number) => midiFreq(BASE_MIDI + rootPc + semi), [rootPc]);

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

  const preparePlayback = useCallback(() => {
    clearPendingTimers();
    stopAll();
    setActiveSemis(new Set());
  }, [clearPendingTimers, stopAll]);

  const announceSemi = useCallback(
    (semi: number) => {
      const note = NOTE_NAMES_ES[(rootPc + semi) % NOTE_NAMES_ES.length];
      setPlaybackAnnouncement((current) => ({ note, sequence: current.sequence + 1 }));
    },
    [rootPc]
  );

  const playChordBlock = useCallback(() => {
    preparePlayback();
    const semis = chord.iv.map(([semi]) => semi);
    playChord(semis.map(freqOf), { dur: BLOCK_DURATION });
    setActiveSemis(new Set(semis));
    announceSemi(semis[semis.length - 1]);
    schedule(() => setActiveSemis(new Set()), BLOCK_DURATION * 1000);
  }, [announceSemi, chord, freqOf, playChord, preparePlayback, schedule]);

  const playArpeggio = useCallback(() => {
    preparePlayback();
    chord.iv.forEach(([semi], i) => {
      playNote(freqOf(semi), { when: i * ARPEGGIO_STEP, dur: 1 });
      schedule(() => {
        setActiveSemis(new Set([semi]));
        announceSemi(semi);
      }, i * ARPEGGIO_STEP * 1000);
    });
    schedule(
      () => setActiveSemis(new Set()),
      chord.iv.length * ARPEGGIO_STEP * 1000 + 400
    );
  }, [announceSemi, chord, freqOf, playNote, preparePlayback, schedule]);

  const playInterval = useCallback(
    (semi: number) => {
      preparePlayback();
      playNote(freqOf(0), { dur: 1 });
      playNote(freqOf(semi), { when: 0.05, dur: 1 });
      setActiveSemis(new Set([semi]));
      announceSemi(semi);
      schedule(() => setActiveSemis(new Set()), INTERVAL_FLASH_MS);
    },
    [announceSemi, freqOf, playNote, preparePlayback, schedule]
  );

  const playKey = useCallback(
    (semi: number) => {
      preparePlayback();
      playNote(freqOf(semi), { dur: 0.8 });
      setActiveSemis(new Set([semi]));
      announceSemi(semi);
      schedule(() => setActiveSemis(new Set()), KEY_FLASH_MS);
    },
    [announceSemi, freqOf, playNote, preparePlayback, schedule]
  );

  const selectRoot = (pc: number) => {
    preparePlayback();
    setRootPc(pc);
  };

  const selectChord = (id: string) => {
    preparePlayback();
    setChordId(id);
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.eyebrow}>LOS ACORDES SON INTERVALOS APILADOS</div>
        <h1 className={styles.title}>Constructor de Acordes</h1>
        <p className={styles.subtitle}>
          ve cada acorde en el teclado · entiende sus intervalos · escúchalos por separado
        </p>
      </header>

      <div className={styles.wrap}>
        <DeepDive title="¿Qué es un intervalo? (30 segundos)">
          <p className={styles.introText}>
            Un <strong>intervalo</strong> es la distancia entre dos notas, medida en{" "}
            <strong>semitonos</strong> (teclas vecinas del piano). Un acorde no es más que 2, 3 o más
            intervalos sonando a la vez sobre una nota base — la <strong>fundamental</strong>. La
            tercera decide el ánimo (mayor = luz, menor = sombra), la quinta da estabilidad, y las
            séptimas y novenas añaden color y tensión. Por eso este constructor te deja escuchar{" "}
            <em>cada intervalo por separado</em>: ahí es donde el oído aprende.
          </p>
        </DeepDive>

        <p className={styles.selectorLabel} id={ROOT_LABEL_ID}>
          ELIGE LA FUNDAMENTAL
        </p>
        <div className={styles.rootChips} role="group" aria-labelledby={ROOT_LABEL_ID}>
          {NOTE_NAMES_ES.map((note, pc) => (
            <button
              key={note}
              type="button"
              onClick={() => selectRoot(pc)}
              className={shared.chip}
              data-active={rootPc === pc}
              aria-pressed={rootPc === pc}
            >
              {note}
            </button>
          ))}
        </div>

        <div className={styles.catList}>
          {(Object.entries(CATS) as [ChordCatId, (typeof CATS)[ChordCatId]][]).map(([cid, c]) => (
            <div
              key={cid}
              className={styles.catGroup}
              role="group"
              aria-labelledby={catLabelId(cid)}
            >
              <span className={styles.catLabel} id={catLabelId(cid)} style={{ color: c.color }}>
                {c.label.toUpperCase()}
              </span>
              {CHORDS.filter((ch) => ch.cat === cid).map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => selectChord(ch.id)}
                  className={shared.chip}
                  data-active={chordId === ch.id}
                  aria-pressed={chordId === ch.id}
                  style={{ ["--accent-color" as string]: c.color }}
                >
                  {ch.name}
                </button>
              ))}
            </div>
          ))}
        </div>

        <ChordCard
          chord={chord}
          rootPc={rootPc}
          categoryLabel={cat.label}
          color={cat.color}
          activeSemis={activeSemis}
          onPlayKey={playKey}
          onPlayChordBlock={playChordBlock}
          onPlayArpeggio={playArpeggio}
          onPlayInterval={playInterval}
        />

        <p className={shared.srOnly} aria-live="polite" aria-atomic="true">
          {playbackAnnouncement.note && (
            <span key={playbackAnnouncement.sequence}>
              Última nota reproducida: {playbackAnnouncement.note}.
            </span>
          )}
        </p>

        <p className={styles.footnote}>
          Consejo: compara Mayor ↔ Menor (una sola tecla cambia), luego sus4 → Mayor (siente la
          resolución), y termina escuchando el trítono escondido dentro de la Séptima dominante.
        </p>
      </div>
    </div>
  );
}
