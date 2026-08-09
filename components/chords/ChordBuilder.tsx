"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import DeepDive from "@/components/learn/DeepDive";
import { useChordsAudio } from "@/hooks/useChordsAudio";
import { BASE_MIDI, CATS, CHORDS, NOTE_NAMES_ES, midiFreq } from "@/lib/chords/data";
import type { ChordCatId } from "@/lib/chords/types";
import shared from "../shared.module.css";
import styles from "./ChordBuilder.module.css";

const ROOT_LABEL_ID = "chord-root-label";
const catLabelId = (id: string) => `chord-cat-${id}`;

/** Seconds between arpeggio voices — slow enough that the ear separates each
 * interval instead of hearing one blurred chord. */
const ARPEGGIO_STEP = 0.3;

/** Client orchestrator for the chord builder: root/chord selection, the
 * didactic card, and the polyphonic audio engine. Ported from the original
 * standalone `ConstructorAcordes` artifact. */
export default function ChordBuilder() {
  const [rootPc, setRootPc] = useState(0);
  const [chordId, setChordId] = useState("maj");
  const { playNote, playChord, stopAll } = useChordsAudio();

  const chord = useMemo(() => CHORDS.find((c) => c.id === chordId) ?? CHORDS[0], [chordId]);
  const cat = CATS[chord.cat];
  const rootName = NOTE_NAMES_ES[rootPc];

  // Silence anything still scheduled when the user navigates away.
  useEffect(() => stopAll, [stopAll]);

  const freqOf = useCallback((semi: number) => midiFreq(BASE_MIDI + rootPc + semi), [rootPc]);

  const playFullChord = () => {
    stopAll();
    playChord(chord.iv.map(([semi]) => freqOf(semi)));
  };

  const playArpeggio = () => {
    stopAll();
    chord.iv.forEach(([semi], i) => {
      playNote(freqOf(semi), { when: i * ARPEGGIO_STEP, dur: 1 });
    });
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
              onClick={() => setRootPc(pc)}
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
                  onClick={() => setChordId(ch.id)}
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

        <div className={styles.card} style={{ borderTopColor: cat.color }}>
          <div className={styles.cardHeader}>
            <div>
              <span className={styles.catEyebrow} style={{ color: cat.color }}>
                {cat.label.toUpperCase()}
              </span>
              <h2 className={styles.chordName}>
                {rootName}
                {chord.suf && <span style={{ color: cat.color }}> {chord.suf}</span>} — {chord.name}
              </h2>
            </div>
            <div className={styles.formula} style={{ color: cat.color }}>
              {chord.formula}
            </div>
          </div>

          <p className={styles.desc}>{chord.desc}</p>
          <p className={styles.character}>
            <em style={{ color: cat.color }}>{chord.mood}</em>
            <span className={styles.hear}> — escúchalo en: {chord.hear}</span>
          </p>

          {/* PR 3 slots the keyboard and the interval anatomy in here. */}

          <div className={styles.actions}>
            <button
              type="button"
              onClick={playFullChord}
              className={`${shared.btn} ${shared.btnPrimary}`}
              style={{ ["--accent-color" as string]: cat.color }}
            >
              ▶ Tocar acorde
            </button>
            <button
              type="button"
              onClick={playArpeggio}
              className={`${shared.btn} ${shared.btnPrimary}`}
              style={{ ["--accent-color" as string]: cat.color }}
            >
              ♪ Arpegio
            </button>
          </div>
        </div>

        <p className={styles.footnote}>
          Consejo: compara Mayor ↔ Menor (una sola tecla cambia), luego sus4 → Mayor (siente la
          resolución), y termina escuchando el trítono escondido dentro de la Séptima dominante.
        </p>
      </div>
    </div>
  );
}
