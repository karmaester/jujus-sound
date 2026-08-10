"use client";

import { useState } from "react";
import type { FeedbackState, LessonProps } from "@/lib/scales/types";
import DeepDive from "../learn/DeepDive";
import Feedback from "./Feedback";
import LessonSection from "../learn/LessonSection";
import styles from "../learn/prose.module.css";
import shared from "../shared.module.css";

const TOTAL = 5;
const PASS_SCORE = 3;

/** Lesson 4 — hear major third (400¢, bright) vs. minor third (300¢, dark). */
export default function Lesson4({ playNote, onDone, goToScale }: LessonProps) {
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [cur, setCur] = useState<boolean | null>(null);
  const [fb, setFb] = useState<FeedbackState | null>(null);

  const start = () => {
    const isMajor = Math.random() < 0.5;
    setCur(isMajor);
    setFb(null);
    playNote(261.6, { dur: 0.8 });
    playNote(261.6 * Math.pow(2, (isMajor ? 400 : 300) / 1200), { when: 0.15, dur: 0.8 });
  };

  const guess = (g: boolean) => {
    if (cur === null) return;
    const ok = g === cur;
    const ns = score + (ok ? 1 : 0);
    const nr = round + 1;
    setScore(ns);
    setRound(nr);
    setCur(null);
    setFb({ ok, msg: ok ? "¡Correcto!" : `Era ${cur ? "mayor" : "menor"}.` });
    if (nr >= TOTAL && ns >= PASS_SCORE) onDone();
  };

  const restart = () => {
    setRound(0);
    setScore(0);
    setFb(null);
  };

  return (
    <div>
      <LessonSection label="Desde cero">
        <p className={styles.prose}>
          Dentro de una escala, cada nota tiene un &ldquo;trabajo&rdquo;. La <strong>tercera</strong> —la nota
          a mitad de camino entre la tónica (la nota base) y la quinta— es la que decide el ánimo. Hay dos
          versiones muy cercanas: una un poco más alta y otra un poco más baja. Esa pequeña diferencia lo
          cambia todo.
        </p>
      </LessonSection>

      <LessonSection label="La idea">
        <p className={styles.prose}>
          La <em>tercera mayor</em> mide 400¢ (cuatro semitonos) y suena luminosa, alegre. La{" "}
          <em>tercera menor</em> mide 300¢ (tres semitonos) y suena oscura, melancólica. Misma canción, misma
          letra: cambia solo esa nota y pasa de &ldquo;feliz&rdquo; a &ldquo;triste&rdquo;. Es la palanca
          emocional más grande de la música occidental, y tu oído ya lo sabe.
        </p>
      </LessonSection>

      <LessonSection label="Hazlo">
        <p className={styles.prose}>Escucha cada par y di si la tercera es mayor o menor. Acierta 3/5 para aprobar.</p>
        <div className={styles.actions}>
          <button className={`${shared.btn} ${shared.btnPrimary} ${shared.btnGreen}`} onClick={start} disabled={round >= TOTAL}>
            {cur !== null ? "▶ Repetir" : round >= TOTAL ? "Listo" : `▶ Ronda ${round + 1}/${TOTAL}`}
          </button>
          <button className={shared.btn} onClick={() => guess(true)} disabled={cur === null}>
            Mayor (luminosa)
          </button>
          <button className={shared.btn} onClick={() => guess(false)} disabled={cur === null}>
            Menor (oscura)
          </button>
          <span className={styles.scoreLabel}>
            puntaje {score}/{TOTAL}
          </span>
        </div>
        <Feedback state={fb} />
        {round >= TOTAL && (
          <p className={styles.result} data-ok={score >= PASS_SCORE}>
            {score >= PASS_SCORE
              ? "¡Aprobado! Tu oído está calibrado."
              : "Menos de 3 — toca Ronda 1 de nuevo para otro intento, ya lo vas a lograr."}
          </p>
        )}
        {round >= TOTAL && score < PASS_SCORE && (
          <button className={`${shared.btn} ${styles.restartBtn}`} onClick={restart}>
            Reiniciar
          </button>
        )}
      </LessonSection>

      <LessonSection label="¿Dónde sirve?">
        <ul className={styles.uses}>
          <li>
            <strong>Componer con intención:</strong> elegir mayor o menor es elegir el color emocional antes de
            escribir una sola melodía.
          </li>
          <li>
            <strong>Entender por qué una versión &ldquo;suena triste&rdquo;:</strong> cuando una canción alegre
            se vuelve desgarradora en una versión lenta, casi siempre alguien cambió las terceras de mayor a
            menor.
          </li>
          <li>
            <strong>Escuchar mejor:</strong> una vez que distingues las dos terceras, empiezas a oírlas en
            todas partes.
          </li>
        </ul>
        {goToScale && (
          <div className={styles.exploreRow}>
            <button className={shared.btn} onClick={() => goToScale("rast")}>
              Ver el Maqam Rast (tercera neutra) en Explorar →
            </button>
          </div>
        )}
      </LessonSection>

      <DeepDive>
        <p className={styles.deepProse}>
          El piano miente un poco: su tercera mayor de 400¢ es más ancha que la tercera pura de la naturaleza
          (la proporción 5:4, que son 386¢). Esos ~14¢ de más son el precio del temperamento igual, y por eso
          las terceras de un piano baten levemente si prestas atención. Y hay algo más: entre la tercera mayor
          (400¢) y la menor (300¢) existe un punto intermedio, la <strong>tercera neutra</strong> (~350¢). El
          piano no puede tocarla, pero es el corazón del maqam árabe: una tercera que no es ni alegre ni triste,
          sino algo propio. Escúchala en el Maqam Rast.
        </p>
      </DeepDive>
    </div>
  );
}
