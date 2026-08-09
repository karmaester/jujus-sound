"use client";

import { useState } from "react";
import { SCALES } from "@/lib/scales/data";
import type { FeedbackState, LessonProps } from "@/lib/scales/types";
import DeepDive from "../learn/DeepDive";
import Feedback from "./Feedback";
import LessonSection from "../learn/LessonSection";
import styles from "../learn/prose.module.css";
import shared from "../shared.module.css";

const POOL = ["major", "blues", "rast", "slendro", "hirajoshi", "bhairav"];
// Simplified region bucket per quiz scale — deliberately coarser than each
// scale's own `region` field (e.g. slendro's record says "Java y Bali", the
// quiz says "Indonesia"), ported verbatim from the original artifact.
const REGION: Record<string, string> = {
  major: "Europa",
  blues: "Sur de Estados Unidos",
  rast: "Medio Oriente",
  slendro: "Indonesia",
  hirajoshi: "Japón",
  bhairav: "India",
};
const TOTAL = 4;
const PASS_SCORE = 2;

/** Lesson 6 — final "world tour" quiz: hear a scale, guess its home region. */
export default function Lesson6({ playNote, onDone, goToScale }: LessonProps) {
  const [cur, setCur] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(0);
  const [fb, setFb] = useState<FeedbackState | null>(null);

  const start = () => {
    const id = POOL[Math.floor(Math.random() * POOL.length)];
    setCur(id);
    setFb(null);
    const s = SCALES.find((x) => x.id === id);
    if (!s) return;
    s.cents.forEach((c, i) => playNote(261.6 * Math.pow(2, c / 1200), { when: i * 0.3, bell: s.family === "gamelan" }));
  };

  const guess = (region: string) => {
    if (!cur) return;
    const ok = REGION[cur] === region;
    const s = SCALES.find((x) => x.id === cur);
    setFb({ ok, msg: ok ? `¡Sí! Era ${s?.name}.` : `Era ${s?.name} (${REGION[cur]}).` });
    const ns = score + (ok ? 1 : 0);
    const nr = round + 1;
    setScore(ns);
    setRound(nr);
    setCur(null);
    if (nr >= TOTAL && ns >= PASS_SCORE) onDone();
  };

  const restart = () => {
    setRound(0);
    setScore(0);
    setFb(null);
  };

  const regions = [...new Set(Object.values(REGION))];

  return (
    <div>
      <LessonSection label="Desde cero">
        <p className={styles.prose}>
          Ya tienes todas las piezas. Toda escala del mundo empieza con la misma materia prima —una octava
          dividida en pasos— pero cada cultura la dividió distinto: cuántos pasos, de qué tamaño y dónde poner
          el peso emocional. No hay una división &ldquo;correcta&rdquo;; hay muchas respuestas a la misma
          pregunta.
        </p>
      </LessonSection>

      <LessonSection label="La idea">
        <p className={styles.prose}>
          Occidente partió la octava en 12 pasos iguales y eligió 7 para su escala mayor. China y los Andes se
          quedaron en 5 (la pentatónica). El maqam árabe metió pasos entre las teclas. El gamelán de Java hasta
          estiró la octava. Cada solución es una manera completa de organizar el sonido, con siglos de música
          detrás.
        </p>
      </LessonSection>

      <LessonSection label="Hazlo">
        <p className={styles.prose}>
          Prueba final: escucha una escala misteriosa y adivina su región de origen. 2/4 aprueba, algunas son
          realmente difíciles.
        </p>
        <button className={`${shared.btn} ${shared.btnPrimary} ${shared.btnGreen}`} onClick={start} disabled={round >= TOTAL}>
          {cur ? "▶ Repetir escala misteriosa" : round >= TOTAL ? "Listo" : `▶ Ronda ${round + 1}/${TOTAL}`}
        </button>
        <div className={styles.actionsTop}>
          {regions.map((r) => (
            <button key={r} className={shared.btn} onClick={() => guess(r)} disabled={!cur}>
              {r}
            </button>
          ))}
        </div>
        <div className={styles.scoreLabel}>
          puntaje {score}/{TOTAL}
        </div>
        <Feedback state={fb} />
        {round >= TOTAL && (
          <p className={styles.result} data-ok={score >= PASS_SCORE}>
            {score >= PASS_SCORE
              ? "Viaje completo: ya eres oficialmente peligroso en la pestaña Explorar."
              : "¡Ronda difícil! Reinicia abajo."}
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
            <strong>Escuchar con oídos abiertos:</strong> cuando una escala te suene &ldquo;rara&rdquo;, ya
            sabes que no está mal, solo divide la octava distinto.
          </li>
          <li>
            <strong>Viajar por la música del mundo sin prejuicio:</strong> reconocer que cada tradición tomó
            decisiones válidas es el primer paso para disfrutarlas.
          </li>
          <li>
            <strong>Seguir explorando:</strong> usa la pestaña Explorar para escuchar y comparar las escalas
            del atlas, con su historia y su afinación real.
          </li>
        </ul>
        {goToScale && (
          <div className={styles.exploreRow}>
            <button className={shared.btn} onClick={() => goToScale("rast")}>
              Ver un maqam (Medio Oriente) en Explorar →
            </button>
            <button className={shared.btn} onClick={() => goToScale("slendro")}>
              Ver el gamelán slendro (Indonesia) en Explorar →
            </button>
          </div>
        )}
      </LessonSection>

      <DeepDive>
        <p className={styles.deepProse}>
          Ninguna de estas afinaciones es un capricho: casi todas parten de la octava (2:1) y la quinta (3:2)
          que aprendiste al principio, y a partir de ahí cada cultura negoció el resto según sus instrumentos y
          su estética. Los valores microtonales del atlas siguen mediciones publicadas —Sethares (2005) para el
          gamelán, Cutting (2018) para las notas azules, Surjodiningrat (1972) para el pelog, las posiciones
          shruti de Bhatkhande para la India—, no aproximaciones inventadas. Los caracteres emocionales
          (&ldquo;alegre&rdquo;, &ldquo;solemne&rdquo;) son asociaciones culturales, no leyes universales.
        </p>
      </DeepDive>
    </div>
  );
}
