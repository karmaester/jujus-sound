"use client";

import { useState } from "react";
import type { FeedbackState, LessonProps } from "@/lib/scales/types";
import DeepDive from "../learn/DeepDive";
import Feedback from "./Feedback";
import LessonSection from "../learn/LessonSection";
import styles from "../learn/prose.module.css";
import shared from "../shared.module.css";

/** Lesson 2 — the perfect fifth (3:2) vs. a clashing tritone. */
export default function Lesson2({ playNote, onDone, goToScale }: LessonProps) {
  const [fb, setFb] = useState<FeedbackState | null>(null);

  const smooth = () => {
    playNote(220, { dur: 1.1 });
    playNote(330, { dur: 1.1 }); // 3:2 fifth
  };
  const rough = () => {
    playNote(220, { dur: 1.1 });
    playNote(311.1, { dur: 1.1 }); // tritone
  };
  const guess = (isSmooth: boolean) => {
    if (isSmooth) {
      setFb({
        ok: true,
        msg: "Esa es la quinta justa: 3:2, el intervalo más suave después de la octava. Casi todas las escalas del planeta la contienen.",
      });
      onDone();
    } else {
      setFb({
        ok: false,
        msg: "Esa zumba: sus vibraciones chocan. Prueba con la que suene calma, como dos voces poniéndose de acuerdo.",
      });
    }
  };

  return (
    <div>
      <LessonSection label="Desde cero">
        <p className={styles.prose}>
          Un <strong>intervalo</strong> es la distancia entre dos notas: qué tan separadas están en altura.
          Cuando suenan dos notas a la vez, sus vibraciones se combinan. Si sus frecuencias forman una
          proporción simple —números chicos, como 2:1 o 3:2— las ondas se alinean seguido y el resultado suena
          limpio y estable: lo llamamos <strong>consonancia</strong>. Si la proporción es complicada, las ondas
          chocan y producen un zumbido áspero: <strong>disonancia</strong>.
        </p>
      </LessonSection>

      <LessonSection label="La idea">
        <p className={styles.prose}>
          Después de la octava (2:1), la proporción más simple es 3:2: por cada dos vibraciones de la nota
          grave, la aguda hace tres. Ese intervalo es la <strong>quinta justa</strong>, tan sólida que aparece
          en casi todas las escalas del mundo. Su opuesto es el <strong>tritono</strong> (una proporción fea,
          cercana a 45:32): el intervalo que zumba.
        </p>
      </LessonSection>

      <LessonSection label="Hazlo">
        <p className={styles.prose}>Escucha ambas combinaciones. ¿Cuál suena suave y abierta?</p>
        <div className={styles.actions}>
          <button className={shared.btn} onClick={smooth}>
            ▶ Combinación 1
          </button>
          <button className={shared.btn} onClick={rough}>
            ▶ Combinación 2
          </button>
        </div>
        <div className={styles.actionsTop}>
          <button className={`${shared.btn} ${shared.btnPrimary} ${shared.btnGreen}`} onClick={() => guess(true)}>
            La combinación 1 es más suave
          </button>
          <button className={`${shared.btn} ${shared.btnPrimary} ${shared.btnGreen}`} onClick={() => guess(false)}>
            La combinación 2 es más suave
          </button>
        </div>
        <Feedback state={fb} />
      </LessonSection>

      <LessonSection label="¿Dónde sirve?">
        <ul className={styles.uses}>
          <li>
            <strong>Armonizar:</strong> cuando dos personas cantan y una hace una segunda voz que &ldquo;pega&rdquo;,
            muchas veces está a una tercera o una quinta de la otra.
          </li>
          <li>
            <strong>Entender los acordes:</strong> los acordes que suenan firmes están construidos sobre
            quintas; el <em>power chord</em> del rock es, literalmente, una quinta justa.
          </li>
          <li>
            <strong>Afinar de oído:</strong> violinistas y guitarristas afinan cuerda contra cuerda escuchando
            la quinta justa —cuando el zumbido desaparece, está afinado.
          </li>
        </ul>
        {goToScale && (
          <div className={styles.exploreRow}>
            <button className={shared.btn} onClick={() => goToScale("min-pent")}>
              Ver la pentatónica menor en Explorar →
            </button>
          </div>
        )}
      </LessonSection>

      <DeepDive>
        <p className={styles.deepProse}>
          Pitágoras, hace unos 2500 años, notó que las cuerdas cuyas longitudes forman proporciones simples
          suenan bien juntas: 2:1 la octava, 3:2 la quinta, 4:3 la cuarta. No era mística, era física:
          proporción simple = menos batido. El tritono, en cambio, dividía la octava de una forma tan inestable
          que la teoría medieval europea lo apodó <em>diabolus in musica</em>, &ldquo;el diablo en la
          música&rdquo;. Hoy sabemos que la consonancia también depende del <strong>timbre</strong> del
          instrumento (Sethares, 2005): en un gamelán, con su espectro metálico, &ldquo;suena bien&rdquo;
          significa algo distinto que en un violín.
        </p>
      </DeepDive>
    </div>
  );
}
