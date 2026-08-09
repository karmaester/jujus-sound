"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import DeepDive from "@/components/learn/DeepDive";
import { useChordsAudio } from "@/hooks/useChordsAudio";
import { BASE_MIDI, CATS, CHORDS, NOTE_NAMES_ES, midiFreq } from "@/lib/chords/data";
import { describeDiff, diffChords } from "@/lib/chords/compare";
import { findTensions, type Tension } from "@/lib/chords/tension";
import { invert, maxInversion, type Inversion } from "@/lib/chords/voicing";
import type { ChordCatId } from "@/lib/chords/types";
import shared from "../shared.module.css";
import ChordCard from "./ChordCard";
import CompareBar from "./CompareBar";
import ContextLessons from "./ContextLessons";
import Lessons from "./Lessons";
import ProgressionTab from "./ProgressionTab";
import type { KeyboardCompare } from "./ChordKeyboard";
import styles from "./ChordBuilder.module.css";

const ROOT_LABEL_ID = "chord-root-label";
const catLabelId = (id: string) => `chord-cat-${id}`;

/** `build` isolates one chord; `context` puts chords back into a key. Mirrors
 * the tab registry in `components/scales/WorldScales.tsx`. */
type Tab = "build" | "context";

const TABS: readonly [Tab, string][] = [
  ["build", "Constructor"],
  ["context", "En contexto"],
];

/** Seconds between arpeggio voices — slow enough that the ear separates each
 * interval instead of hearing one blurred chord. */
/** Hue for the compared chord's tones. Matches --accent-2 in globals.css and
 * is deliberately outside the four category colors. */
const COMPARE_B_COLOR = "#c084fc";

const ARPEGGIO_STEP = 0.3;
const BLOCK_DURATION = 1.6;
const INTERVAL_FLASH_MS = 700;
const KEY_FLASH_MS = 500;

/** Seconds between the three chords of an A↔B pass. Long enough to hold each
 * chord in memory, short enough to still hear them as one comparison. */
const AB_STEP = 0.9;
const AB_TAIL = 0.5;

/** The tension hangs for a beat and a half before it resolves: the point is to
 * feel the pull, which needs time to build. */
const TENSION_HOLD = 1.6;
const RESOLUTION_DURATION = 1.8;

/** Client orchestrator for the chord builder: root/chord selection, inversions,
 * A/B comparison, tension playback, the didactic card, and the polyphonic
 * audio engine. Ported from the original standalone `ConstructorAcordes`
 * artifact. */
export default function ChordBuilder() {
  const [tab, setTab] = useState<Tab>("build");
  const [rootPc, setRootPc] = useState(0);
  const [chordId, setChordId] = useState("maj");
  const [inversion, setInversion] = useState<Inversion>(0);
  const [compareId, setCompareId] = useState("");
  const [activeSemis, setActiveSemis] = useState<ReadonlySet<number>>(() => new Set());
  const [playbackAnnouncement, setPlaybackAnnouncement] = useState({ note: "", sequence: 0 });
  const { playNote, playChord, stopAll } = useChordsAudio();
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const chord = useMemo(() => CHORDS.find((c) => c.id === chordId) ?? CHORDS[0], [chordId]);
  const cat = CATS[chord.cat];

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Silence anything still scheduled when the user navigates away.
  useEffect(() => stopAll, [stopAll]);

  const voiced = useMemo(() => invert(chord.iv, inversion), [chord, inversion]);
  const voicedSemis = useMemo(() => voiced.map((tone) => tone.semi), [voiced]);
  const tensions = useMemo(() => findTensions(voicedSemis), [voicedSemis]);

  // A chord never compares against itself: the diff would be empty and the
  // A↔B pass would play the same thing three times.
  const compareChord = useMemo(
    () =>
      compareId && compareId !== chordId
        ? (CHORDS.find((c) => c.id === compareId) ?? null)
        : null,
    [compareId, chordId]
  );

  // B is voiced in the same inversion as A wherever it can be, so the two
  // sides are read at the same height instead of one jumping an octave.
  const compareVoiced = useMemo(
    () =>
      compareChord
        ? invert(
            compareChord.iv,
            Math.min(inversion, maxInversion(compareChord.iv)) as Inversion
          )
        : null,
    [compareChord, inversion]
  );

  const diff = useMemo(
    () => (compareChord ? diffChords(chord.iv, compareChord.iv) : null),
    [chord, compareChord]
  );

  const rootName = NOTE_NAMES_ES[rootPc];
  const nameA = `${rootName} ${chord.name}`;
  const nameB = compareChord ? `${rootName} ${compareChord.name}` : "";
  // The B side gets one fixed hue rather than its own category color: the two
  // chords being compared are often in the same category (Mayor vs Menor are
  // both triads), which would draw both sides' rings in the same gold and make
  // the hue carry no information at all.
  const compareColor = COMPARE_B_COLOR;

  const keyboardCompare: KeyboardCompare | null =
    diff && compareVoiced
      ? { diff, voiced: compareVoiced, color: compareColor, name: nameB }
      : null;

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

  /** Sound a voiced set as one block and light its keys for the duration. */
  const playVoicing = useCallback(
    (semis: readonly number[]) => {
      preparePlayback();
      playChord(semis.map(freqOf), { dur: BLOCK_DURATION });
      setActiveSemis(new Set(semis));
      announceSemi(semis[semis.length - 1]);
      schedule(() => setActiveSemis(new Set()), BLOCK_DURATION * 1000);
    },
    [announceSemi, freqOf, playChord, preparePlayback, schedule]
  );

  const playChordBlock = useCallback(() => playVoicing(voicedSemis), [playVoicing, voicedSemis]);

  const playCompareChord = useCallback(() => {
    if (!compareVoiced) return;
    playVoicing(compareVoiced.map((tone) => tone.semi));
  }, [compareVoiced, playVoicing]);

  const playCompareSequence = useCallback(() => {
    if (!compareVoiced) return;
    preparePlayback();
    const b = compareVoiced.map((tone) => tone.semi);
    // A, then B, then back to A: the return trip is what makes the difference
    // audible rather than just remembered.
    const pass: readonly (readonly number[])[] = [voicedSemis, b, voicedSemis];
    pass.forEach((semis, index) => {
      playChord(semis.map(freqOf), { when: index * AB_STEP, dur: AB_STEP + AB_TAIL });
      schedule(() => {
        setActiveSemis(new Set(semis));
        announceSemi(semis[semis.length - 1]);
      }, index * AB_STEP * 1000);
    });
    schedule(
      () => setActiveSemis(new Set()),
      (pass.length * AB_STEP + AB_TAIL) * 1000
    );
  }, [announceSemi, compareVoiced, freqOf, playChord, preparePlayback, schedule, voicedSemis]);

  const playTension = useCallback(
    (tension: Tension) => {
      const resolvesTo = chord.resolvesTo;
      if (!resolvesTo) return;
      const target = CHORDS.find((c) => c.id === resolvesTo.chordId);
      if (!target) return;

      preparePlayback();
      const pair = [tension.a, tension.b];
      playChord(pair.map(freqOf), { dur: TENSION_HOLD });
      setActiveSemis(new Set(pair));
      announceSemi(tension.b);

      // The resolution is voiced relative to the CURRENT root, offset by the
      // interval the catalogue says this tension wants to fall to.
      const resolution = target.iv.map(([semi]) => resolvesTo.pcOffset + semi);
      playChord(resolution.map(freqOf), { when: TENSION_HOLD, dur: RESOLUTION_DURATION });
      schedule(() => {
        setActiveSemis(new Set(resolution));
        announceSemi(resolution[0]);
      }, TENSION_HOLD * 1000);
      schedule(
        () => setActiveSemis(new Set()),
        TENSION_HOLD * 1000 + RESOLUTION_DURATION * 1000
      );
    },
    [announceSemi, chord, freqOf, playChord, preparePlayback, schedule]
  );

  const playArpeggio = useCallback(() => {
    preparePlayback();
    voicedSemis.forEach((semi, i) => {
      playNote(freqOf(semi), { when: i * ARPEGGIO_STEP, dur: 1 });
      schedule(() => {
        setActiveSemis(new Set([semi]));
        announceSemi(semi);
      }, i * ARPEGGIO_STEP * 1000);
    });
    schedule(
      () => setActiveSemis(new Set()),
      voicedSemis.length * ARPEGGIO_STEP * 1000 + 400
    );
  }, [announceSemi, freqOf, playNote, preparePlayback, schedule, voicedSemis]);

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

  /** Switching chords keeps the requested inversion where the new chord can
   * honour it: a power chord has no 2nd inversion to fall back to. */
  const applyChordId = useCallback((id: string) => {
    const next = CHORDS.find((c) => c.id === id) ?? CHORDS[0];
    setChordId(next.id);
    setInversion((current) => Math.min(current, maxInversion(next.iv)) as Inversion);
  }, []);

  const selectRoot = (pc: number) => {
    preparePlayback();
    setRootPc(pc);
  };

  const selectChord = (id: string) => {
    preparePlayback();
    applyChordId(id);
  };

  const selectInversion = (next: Inversion) => {
    preparePlayback();
    setInversion(next);
  };

  const selectCompare = (id: string) => {
    preparePlayback();
    setCompareId(id);
  };

  const selectPair = (nextChordId: string, nextCompareId: string) => {
    preparePlayback();
    applyChordId(nextChordId);
    setCompareId(nextCompareId);
  };

  /** A tab switch is a hard stop: the outgoing tab's audio and timers are the
   * one thing the incoming tab cannot clean up for itself. */
  const selectTab = (next: Tab) => {
    preparePlayback();
    setTab(next);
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

      <nav className={styles.tabs} aria-label="Secciones del constructor de acordes">
        {TABS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => selectTab(id)}
            className={shared.chip}
            data-active={tab === id}
            aria-pressed={tab === id}
          >
            {label}
          </button>
        ))}
      </nav>

      <div className={styles.wrap} hidden={tab !== "build"}>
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

        <CompareBar
          chordId={chordId}
          compareId={compareId}
          options={CHORDS.filter((c) => c.id !== chordId)}
          rootPc={rootPc}
          nameA={nameA}
          nameB={nameB}
          colorA={cat.color}
          colorB={compareColor}
          diff={diff}
          diffText={compareChord ? describeDiff(chord.iv, compareChord.iv) : ""}
          onCompareChange={selectCompare}
          onSelectPair={selectPair}
          onPlayA={playChordBlock}
          onPlayB={playCompareChord}
          onPlayAB={playCompareSequence}
        />

        <ChordCard
          chord={chord}
          rootPc={rootPc}
          categoryLabel={cat.label}
          color={cat.color}
          voiced={voiced}
          inversion={inversion}
          tensions={tensions}
          compare={keyboardCompare}
          activeSemis={activeSemis}
          onInversionChange={selectInversion}
          onPlayKey={playKey}
          onPlayChordBlock={playChordBlock}
          onPlayArpeggio={playArpeggio}
          onPlayInterval={playInterval}
          onPlayTension={playTension}
        />

        <p className={shared.srOnly} aria-live="polite" aria-atomic="true">
          {playbackAnnouncement.note && (
            <span key={playbackAnnouncement.sequence}>
              Última nota reproducida: {playbackAnnouncement.note}.
            </span>
          )}
        </p>

        <Lessons />

        <p className={styles.footnote}>
          Consejo: compara Mayor ↔ Menor (una sola tecla cambia), luego sus4 → Mayor (siente la
          resolución), y termina escuchando el trítono escondido dentro de la Séptima dominante.
        </p>
      </div>

      {/* The builder panel is hidden rather than unmounted so a trip to the
          other tab does not throw away the chord you had selected; its playback
          is the builder's own and `selectTab` already stopped it. The
          progression panel is unmounted instead, because it schedules its own
          timers and unmounting is the one cleanup nobody can forget. */}
      {tab === "context" && (
        <div className={styles.wrap}>
          <ProgressionTab playChord={playChord} stopAll={stopAll} />
          <ContextLessons />

          <p className={styles.footnote}>
            Consejo: elige el blues de 12 compases, escúchalo con la conducción de voces activada y
            vuelve a escucharlo sin ella. Son los mismos doce acordes; solo cambia por dónde pasa la
            mano.
          </p>
        </div>
      )}
    </div>
  );
}
