"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLessonProgress } from "@/hooks/useLessonProgress";
import { useScalesAudio } from "@/hooks/useScalesAudio";
import { FAMILIES, SCALES, fmtYear, melodyPattern, midiFreq } from "@/lib/scales/data";
import type { LessonProps } from "@/lib/scales/types";
import type { FretDot } from "./GuitarView";
import Glossary from "./Glossary";
import Lesson1 from "./Lesson1";
import Lesson2 from "./Lesson2";
import Lesson3 from "./Lesson3";
import Lesson4 from "./Lesson4";
import Lesson5 from "./Lesson5";
import Lesson6 from "./Lesson6";
import LessonShell from "./LessonShell";
import ScaleCard, { type ScaleView } from "./ScaleCard";
import shared from "../shared.module.css";
import Timeline from "./Timeline";
import styles from "./WorldScales.module.css";

type Tab = "learn" | "explore" | "timeline";

const TABS: [Tab, string][] = [
  ["learn", "Aprender"],
  ["explore", "Explorar"],
  ["timeline", "Línea de tiempo"],
];

const LESSONS: { n: number; title: string; Component: React.ComponentType<LessonProps> }[] = [
  { n: 1, title: "El sonido es velocidad: conoce la octava", Component: Lesson1 },
  { n: 2, title: "La quinta mágica", Component: Lesson2 },
  { n: 3, title: "Construye tu propia escala (como en el 500 a. C.)", Component: Lesson3 },
  { n: 4, title: "Alegre vs. triste: el interruptor de ánimo", Component: Lesson4 },
  { n: 5, title: "Entre las teclas: entrena tu oído para microtonos", Component: Lesson5 },
  { n: 6, title: "Vuelta al mundo: adivina el origen de la escala", Component: Lesson6 },
];

export interface WorldScalesProps {
  /** Scale selected on first render. An id no longer in `SCALES` is ignored so
   * a stale link opens the atlas instead of breaking it. */
  initialScaleId?: string;
  /** Tab shown on first render. */
  initialTab?: Tab;
}

/** Client orchestrator for the whole scales explorer: tab switching,
 * selection/tonic/compare/drone state, the additive-synth audio engine, and
 * lesson-progress persistence. Logic ported verbatim from the original
 * artifact's top-level `WorldScales` component.
 *
 * Both props default to what the route used to hard-code, so `/escalas` with no
 * query string behaves exactly as before; `/escalas?scale=…` is what makes them
 * worth having (see `app/escalas/page.tsx`). They seed initial state only —
 * navigating within the app afterwards is the user's business, not the URL's. */
export default function WorldScales({
  initialScaleId = "major",
  initialTab = "learn",
}: WorldScalesProps) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const [selId, setSelId] = useState(() =>
    SCALES.some((s) => s.id === initialScaleId) ? initialScaleId : "major"
  );
  const [view, setView] = useState<ScaleView>("wheel");
  const [tonicMidi, setTonicMidi] = useState(57);
  const [authentic, setAuthentic] = useState(false);
  const [drone, setDroneState] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [compareId, setCompareId] = useState("");
  const [glossOpen, setGlossOpen] = useState(false);
  const [openLesson, setOpenLesson] = useState(1);
  const { playNote, setDrone } = useScalesAudio();
  const { doneLessons, markDone, resetProgress } = useLessonProgress();
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const scale = useMemo(() => SCALES.find((s) => s.id === selId) ?? SCALES[0], [selId]);
  const fam = FAMILIES[scale.family];
  const cents = authentic && scale.centsAuth ? scale.centsAuth : scale.cents;
  const compareScale = compareId ? (SCALES.find((s) => s.id === compareId) ?? null) : null;
  const tonicFreq = midiFreq(tonicMidi);
  const isBell = scale.family === "gamelan";

  useEffect(() => {
    setDrone(drone, tonicFreq);
  }, [drone, tonicFreq, setDrone]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Selecting a scale that has no authentic-tuning variant also turns the
  // authentic toggle off — handled here, at the point selId changes, rather
  // than via a derived effect (see original artifact's `selId` effect).
  const selectScale = useCallback((id: string) => {
    setSelId(id);
    const next = SCALES.find((s) => s.id === id);
    if (next && !next.centsAuth) setAuthentic(false);
  }, []);

  const freqOf = useCallback((c: number) => tonicFreq * Math.pow(2, c / 1200), [tonicFreq]);

  const tapDegree = (i: number) => {
    playNote(freqOf(cents[i]), { bell: isBell });
    setActiveIdx(i);
    timers.current.push(setTimeout(() => setActiveIdx(-1), 450));
  };

  const runSeq = (indices: number[], step: number) => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    indices.forEach((di, i) => {
      playNote(freqOf(cents[di]), { when: i * step, bell: isBell, dur: step + 0.25 });
      timers.current.push(setTimeout(() => setActiveIdx(di), i * step * 1000));
    });
    timers.current.push(setTimeout(() => setActiveIdx(-1), indices.length * step * 1000 + 300));
  };

  const playScale = () => runSeq(cents.map((_, i) => i), 0.34);
  const playMelody = () => runSeq(melodyPattern(cents.length), 0.27);

  const abCompare = () => {
    if (!scale.centsAuth) return;
    let t = 0;
    scale.cents.forEach((c, i) => {
      const ca = scale.centsAuth?.[i];
      if (ca === undefined) return;
      if (Math.abs(ca - c) > 5) {
        playNote(freqOf(c), { when: t, dur: 0.4 });
        t += 0.45;
        playNote(freqOf(ca), { when: t, dur: 0.4 });
        t += 0.6;
      }
    });
  };

  const tapFret = (d: FretDot) => {
    let f = midiFreq(d.midi);
    if (authentic && Math.abs(d.bend) > 15) f *= Math.pow(2, d.bend / 1200);
    playNote(f, { bell: false });
  };

  const goToScale = (id: string) => {
    selectScale(id);
    setTab("explore");
  };

  const timelineScales = useMemo(() => [...SCALES].sort((a, b) => a.year - b.year), []);

  const compareCents = compareScale ? (authentic && compareScale.centsAuth ? compareScale.centsAuth : compareScale.cents) : null;
  const compareColor = compareScale ? FAMILIES[compareScale.family].color : null;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.eyebrow}>CADA CULTURA DIVIDIÓ LA OCTAVA</div>
        <h1 className={styles.title}>Atlas de Escalas</h1>
        <p className={styles.subtitle}>aprende la física, escucha la historia, toca el mundo</p>
      </header>

      <nav className={styles.tabs}>
        {TABS.map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={shared.chip}
            data-active={tab === id}
          >
            {id === "learn" ? `${label} ${doneLessons.size}/6` : label}
          </button>
        ))}
      </nav>

      {tab === "learn" && (
        <div className={styles.learnWrap}>
          <div className={styles.progressTrack}>
            <div className={styles.progressFill} style={{ width: `${(doneLessons.size / 6) * 100}%` }} />
          </div>
          <p className={styles.progressLabel}>
            {doneLessons.size === 0
              ? "SEIS LECCIONES CORTAS: CADA UNA ES ALGO QUE HACES, NO QUE LEES"
              : doneLessons.size < 6
                ? `${doneLessons.size}/6 COMPLETAS — SIGUE ASÍ`
                : "LAS 6 COMPLETAS — LA PESTAÑA EXPLORAR ES TUYA 🏆"}
          </p>

          <div className={styles.learnIntro}>
            <p>
              Seis lecciones cortas que van desde lo más básico —qué es una nota— hasta escuchar las escalas de
              todo el mundo. Cada lección enseña un concepto desde cero, te deja escucharlo con tu propio oído y
              te muestra dónde se vuelve útil en la música real.
            </p>
            <p>
              No hace falta saber leer música ni tocar ningún instrumento: solo tu oído y unos botones. Al
              terminar vas a distinguir lo alegre de lo triste, oír notas que un piano no puede tocar y entender
              por qué cada cultura afina distinto.
            </p>
          </div>

          {LESSONS.map(({ n, title, Component }) => (
            <LessonShell
              key={n}
              n={n}
              title={title}
              done={doneLessons.has(n)}
              open={openLesson === n}
              onToggle={() => setOpenLesson(openLesson === n ? 0 : n)}
            >
              <Component playNote={playNote} onDone={() => markDone(n)} goToScale={goToScale} />
            </LessonShell>
          ))}

          <div className={styles.learnFooterRow}>
            <button onClick={() => setGlossOpen(!glossOpen)} className={`${shared.btn} ${styles.glossaryToggle}`}>
              {glossOpen ? "▾" : "▸"} Palabras para conocer (7 términos, una frase cada uno)
            </button>
            {doneLessons.size > 0 && (
              <button onClick={resetProgress} className={shared.btn}>
                Reiniciar progreso
              </button>
            )}
          </div>
          {glossOpen && <Glossary />}
        </div>
      )}

      {tab === "timeline" && <Timeline scales={timelineScales} onSelect={goToScale} />}

      {tab === "explore" && (
        <div className={styles.exploreWrap}>
          <div className={styles.familyChips}>
            {Object.entries(FAMILIES).map(([fid, f]) => (
              <div key={fid} className={styles.familyGroup}>
                {SCALES.filter((s) => s.family === fid).map((s) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      selectScale(s.id);
                      setActiveIdx(-1);
                    }}
                    className={shared.chip}
                    data-active={selId === s.id}
                    style={{ ["--accent-color" as string]: f.color }}
                  >
                    {s.name.replace(/ \(.*\)/, "")}
                  </button>
                ))}
              </div>
            ))}
          </div>

          <ScaleCard
            scale={scale}
            family={fam}
            cents={cents}
            fmtYear={fmtYear}
            compareScale={compareScale}
            compareCents={compareCents}
            compareColor={compareColor}
            compareId={compareId}
            onCompareChange={setCompareId}
            compareOptions={SCALES.filter((s) => s.id !== selId)}
            activeIdx={activeIdx}
            onTapDegree={tapDegree}
            onTapFret={tapFret}
            view={view}
            onViewChange={setView}
            tonicMidi={tonicMidi}
            onTonicChange={setTonicMidi}
            authentic={authentic}
            onToggleAuthentic={() => setAuthentic(!authentic)}
            drone={drone}
            onToggleDrone={() => setDroneState(!drone)}
            onPlayScale={playScale}
            onPlayMelody={playMelody}
            onAbCompare={abCompare}
          />

          <p className={styles.footnote}>
            Los valores microtonales siguen mediciones publicadas (Sethares 2005 · Cutting 2018 · Surjodiningrat
            1972 · posiciones shruti de Bhatkhande). Los caracteres emocionales son asociaciones culturales, no
            universales. Toca cualquier nota, tecla o traste para escucharla.
          </p>
        </div>
      )}
    </div>
  );
}
