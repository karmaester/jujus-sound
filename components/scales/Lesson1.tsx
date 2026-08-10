"use client";

import { useState } from "react";
import type { FeedbackState, LessonProps } from "@/lib/scales/types";
import DeepDive from "../learn/DeepDive";
import Feedback from "./Feedback";
import LessonSection from "../learn/LessonSection";
import styles from "../learn/prose.module.css";
import shared from "../shared.module.css";

/** Lesson 1 — the octave: two frequency pairs, one a 2:1 ratio. */
export default function Lesson1({ playNote, onDone, goToScale }: LessonProps) {
  const [fb, setFb] = useState<FeedbackState | null>(null);

  const pairA = () => {
    playNote(220, { dur: 0.6 });
    playNote(440, { when: 0.65, dur: 0.6 });
  };
  const pairB = () => {
    playNote(220, { dur: 0.6 });
    playNote(311, { when: 0.65, dur: 0.6 });
  };
  const guess = (isA: boolean) => {
    if (isA) {
      setFb({
        ok: true,
        msg: "¡Exacto! 440 es exactamente 2× 220: esa sensación de 'la misma pero más aguda' es la octava. Todas las culturas de la Tierra la perciben.",
      });
      onDone();
    } else {
      setFb({
        ok: false,
        msg: "Casi — ese segundo par aterriza en un lugar nuevo. Busca el par donde la segunda nota se sienta como la MISMA nota, solo que más aguda.",
      });
    }
  };

  return (
    <div>
      <LessonSection label="Desde cero">
        <p className={styles.prose}>
          Todo sonido es aire que vibra. Cuando algo vibra —una cuerda, tus cuerdas vocales, un parlante—
          empuja el aire en pulsos rápidos y tu oído los cuenta. A cuántos pulsos por segundo llamamos{" "}
          <strong>frecuencia</strong>, y se mide en hercios (Hz): 220 Hz son 220 vibraciones por segundo.
          Más vibraciones por segundo = nota más aguda; menos = más grave. Eso es todo lo que hay detrás de
          &ldquo;agudo&rdquo; y &ldquo;grave&rdquo;.
        </p>
      </LessonSection>

      <LessonSection label="La idea">
        <p className={styles.prose}>
          Si duplicas la frecuencia —de 220 Hz a 440 Hz, exactamente el doble— pasa algo especial: suena como
          la misma nota, solo que más arriba. A esa relación 2:1 la llamamos <strong>octava</strong>. Es tan
          estable que casi toda cultura del planeta la reconoce como &ldquo;la misma nota&rdquo;.
        </p>
      </LessonSection>

      <LessonSection label="Hazlo">
        <p className={styles.prose}>Escucha ambos pares y luego responde cuál es la octava.</p>
        <div className={styles.actions}>
          <button className={shared.btn} onClick={pairA}>
            ▶ Par A
          </button>
          <button className={shared.btn} onClick={pairB}>
            ▶ Par B
          </button>
        </div>
        <p className={styles.question}>¿Qué par es &ldquo;la misma nota, pero más aguda&rdquo;?</p>
        <div className={styles.actions}>
          <button className={`${shared.btn} ${shared.btnPrimary} ${shared.btnGreen}`} onClick={() => guess(true)}>
            Par A
          </button>
          <button className={`${shared.btn} ${shared.btnPrimary} ${shared.btnGreen}`} onClick={() => guess(false)}>
            Par B
          </button>
        </div>
        <Feedback state={fb} />
      </LessonSection>

      <LessonSection label="¿Dónde sirve?">
        <ul className={styles.uses}>
          <li>
            <strong>Cantar acompañado:</strong> cuando una voz grave y una aguda cantan &ldquo;la misma&rdquo;
            melodía, muchas veces están a una octava de distancia y suena perfecto.
          </li>
          <li>
            <strong>Entender los instrumentos:</strong> cada vez que subes una octava en un piano o una
            guitarra repites la misma nota más arriba; por eso los nombres se repiten (Do, Re, Mi… y otra vez Do).
          </li>
          <li>
            <strong>Afinar:</strong> reconocer la octava es lo primero que hace tu oído para ubicarse.
          </li>
        </ul>
        {goToScale && (
          <div className={styles.exploreRow}>
            <button className={shared.btn} onClick={() => goToScale("maj-pent")}>
              Ver la pentatónica mayor en Explorar →
            </button>
          </div>
        )}
      </LessonSection>

      <DeepDive>
        <p className={styles.deepProse}>
          La octava es la base de casi todos los sistemas de afinación registrados: de la antigua China a
          Grecia, de la India a Java, todos parten de la relación 2:1. La razón es física: cuando una
          frecuencia es exactamente el doble de otra, sus ondas se alinean con la mayor simpleza posible y casi
          no producen <strong>batido</strong> (ese pulso áspero que oyes cuando dos notas están casi iguales
          pero no del todo). El gamelán de Java es la excepción curiosa: estira ligeramente la octava (~1208¢
          en lugar de 1200) para casar con el brillo metálico de sus instrumentos —una decisión de gusto, no un
          error.
        </p>
      </DeepDive>
    </div>
  );
}
