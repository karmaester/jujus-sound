"use client";

import { useState } from "react";
import type { FeedbackState, LessonProps } from "@/lib/scales/types";
import DeepDive from "../learn/DeepDive";
import Feedback from "./Feedback";
import LessonSection from "../learn/LessonSection";
import styles from "../learn/prose.module.css";
import shared from "../shared.module.css";

const LEVELS = [50, 25, 10];

/** Lesson 5 — same/different discrimination at shrinking cent thresholds. */
export default function Lesson5({ playNote, onDone, goToScale }: LessonProps) {
  const [level, setLevel] = useState(0);
  const [cur, setCur] = useState<boolean | null>(null);
  const [fb, setFb] = useState<FeedbackState | null>(null);
  const [passed, setPassed] = useState(false);

  const start = () => {
    const diff = Math.random() < 0.5;
    setCur(diff);
    setFb(null);
    playNote(330, { dur: 0.7 });
    playNote(330 * Math.pow(2, (diff ? LEVELS[level] : 0) / 1200), { when: 0.8, dur: 0.7 });
  };

  const guess = (g: boolean) => {
    if (cur === null) return;
    const ok = g === cur;
    setCur(null);
    if (ok) {
      if (level >= LEVELS.length - 1) {
        setFb({
          ok: true,
          msg: "Puedes distinguir 10 cents: más fino que la diferencia entre la tercera de un piano y la de un cantante de blues. Los microtonos ya son oficialmente tu territorio.",
        });
        setPassed(true);
        onDone();
      } else {
        setFb({ ok: true, msg: `¡Correcto! Subes de nivel: ahora la diferencia es de solo ${LEVELS[level + 1]}¢.` });
        setLevel(level + 1);
      }
    } else {
      setFb({
        ok: false,
        msg: cur
          ? "Eran diferentes: escucha una pequeña 'sombra' en la segunda nota."
          : "Eran idénticas. Tramposo, ¿no?",
      });
    }
  };

  return (
    <div>
      <LessonSection label="Desde cero">
        <p className={styles.prose}>
          Necesitamos una regla para medir distancias entre notas con precisión. Los semitonos —el paso entre
          dos teclas vecinas del piano— son demasiado gruesos, así que dividimos cada semitono en 100 partes
          iguales llamadas <strong>cents</strong>. Una octava tiene 1200 cents; un semitono, 100. Con esta
          regla fina podemos hablar de notas que viven <em>entre</em> las teclas del piano: los{" "}
          <strong>microtonos</strong>.
        </p>
      </LessonSection>

      <LessonSection label="La idea">
        <p className={styles.prose}>
          Un microtono no está &ldquo;desafinado&rdquo;: está afinado según otro mapa. Muchas de las músicas
          más ricas del mundo viven en estos espacios. La tercera neutra del maqam se ubica ~50¢ fuera de
          cualquier tecla del piano; la &ldquo;nota azul&rdquo; del blues se desliza ~20¢ por encima de la
          tercera menor (mediciones la ubican cerca de 319¢, no en 300¢; Cutting 2018). Tu oído es más fino de
          lo que crees: distingue diferencias de apenas 5 a 10 cents.
        </p>
      </LessonSection>

      <LessonSection label="Hazlo">
        <p className={styles.prose}>
          Suenan dos notas: di si son iguales o diferentes. Acierta una en cada nivel: 50¢ → 25¢ → 10¢.
        </p>
        <div className={styles.actions}>
          <button className={`${shared.btn} ${shared.btnPrimary} ${shared.btnGreen}`} onClick={start} disabled={passed}>
            {cur !== null ? "▶ Repetir" : passed ? "Dominado" : `▶ Ponme a prueba (nivel ${LEVELS[level]}¢)`}
          </button>
          <button className={shared.btn} onClick={() => guess(false)} disabled={cur === null}>
            Igual
          </button>
          <button className={shared.btn} onClick={() => guess(true)} disabled={cur === null}>
            Diferente
          </button>
        </div>
        <Feedback state={fb} />
      </LessonSection>

      <LessonSection label="¿Dónde sirve?">
        <ul className={styles.uses}>
          <li>
            <strong>Cantar con expresión:</strong> los grandes cantantes no clavan las notas en el centro de la
            tecla; las inflexionan un poco, y ahí vive buena parte de la emoción.
          </li>
          <li>
            <strong>Apreciar músicas no occidentales:</strong> el maqam árabe, el raga indio y el gamelán no se
            pueden escribir con las teclas de un piano; oír los cents es empezar a escucharlas de verdad.
          </li>
          <li>
            <strong>Afinar con precisión:</strong> los afinadores digitales trabajan en cents.
          </li>
          <li>
            <strong>Entender el blues:</strong> toda su tensión nace de esas notas que se deslizan entre las
            teclas.
          </li>
        </ul>
        {goToScale && (
          <div className={styles.exploreRow}>
            <button className={shared.btn} onClick={() => goToScale("bayati")}>
              Ver el Maqam Bayati (microtonos) en Explorar →
            </button>
          </div>
        )}
      </LessonSection>

      <DeepDive>
        <p className={styles.deepProse}>
          El oído humano promedio distingue cambios de unos 5 a 6 cents en notas sostenidas, y un músico
          entrenado baja a 1 o 2 cents en condiciones ideales; un oyente sin práctica suele necesitar 10 a 15.
          Por eso los ~50¢ de un maqam son un abismo audible, no un detalle. El sistema de cents lo formalizó
          Alexander Ellis en el siglo XIX, justamente para comparar con una sola regla afinaciones de culturas
          muy distintas sin declarar a ninguna &ldquo;la correcta&rdquo;. Es una herramienta de respeto además
          de medida.
        </p>
      </DeepDive>
    </div>
  );
}
