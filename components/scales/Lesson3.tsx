"use client";

import { useState } from "react";
import type { LessonProps } from "@/lib/scales/types";
import DeepDive from "../learn/DeepDive";
import LessonSection from "../learn/LessonSection";
import styles from "../learn/prose.module.css";
import shared from "../shared.module.css";

/** Lesson 3 — build the major pentatonic by stacking fifths, folded into an octave. */
export default function Lesson3({ playNote, onDone, goToScale }: LessonProps) {
  const [stack, setStack] = useState<number[]>([0]);
  const full = stack.length >= 5;

  const addFifth = () => {
    if (full) return;
    const next = (stack[stack.length - 1] + 700) % 1200;
    const s = [...stack, next];
    setStack(s);
    playNote(220 * Math.pow(2, next / 1200), { dur: 0.6 });
    if (s.length >= 5) onDone();
  };

  const sorted = [...stack].sort((a, b) => a - b);
  const playIt = () => [...sorted, 1200].forEach((c, i) => playNote(220 * Math.pow(2, c / 1200), { when: i * 0.32 }));

  return (
    <div>
      <LessonSection label="Desde cero">
        <p className={styles.prose}>
          Una <strong>escala</strong> es una colección pequeña de notas —normalmente de cinco a siete— elegidas
          dentro de una octava, que una música usa como su paleta. ¿De dónde salen esas notas? No se eligen al
          azar. Una de las recetas más antiguas y extendidas usa una sola herramienta: la quinta justa que
          escuchaste en la lección anterior.
        </p>
      </LessonSection>

      <LessonSection label="La idea">
        <p className={styles.prose}>
          Empieza en cualquier nota y sube una quinta justa (700¢). Sube otra. Y otra. Cada vez que te pasas de
          la octava, &ldquo;pliegas&rdquo; la nota de vuelta hacia abajo restando 1200¢. Tras cuatro quintas
          apiladas y plegadas obtienes cinco notas: la <strong>pentatónica mayor</strong>. Es la misma receta
          que usaron China (método <em>sanfen sunyi</em>) y Grecia hace más de 2500 años.
        </p>
      </LessonSection>

      <LessonSection label="Hazlo">
        <p className={styles.prose}>Apila quintas una por una y escucha cómo nace tu escala.</p>
        <div className={styles.actions}>
          <button className={`${shared.btn} ${shared.btnPrimary} ${shared.btnGreen}`} onClick={addFifth} disabled={full}>
            {full ? "¡5 notas, listo!" : `+ Apila una quinta (${stack.length}/5)`}
          </button>
          {full && (
            <button className={`${shared.btn} ${shared.btnPrimary} ${shared.btnGreen}`} onClick={playIt}>
              ▶ Toca TU escala
            </button>
          )}
        </div>
        <div className={styles.stack}>{sorted.map((c) => c + "¢").join(" · ")}</div>
        {full && (
          <p className={styles.completion}>
            Felicitaciones: acabas de derivar la <strong>pentatónica mayor</strong>, la escala que la humanidad
            no deja de redescubrir.
          </p>
        )}
      </LessonSection>

      <LessonSection label="¿Dónde sirve?">
        <ul className={styles.uses}>
          <li>
            <strong>Improvisar sin miedo:</strong> la pentatónica es &ldquo;la que no falla&rdquo;. Como no
            tiene semitonos, ninguna nota choca fuerte; puedes tocarlas en cualquier orden sobre muchísimas
            canciones y sonará bien. Es lo primero que aprende medio guitarrista del mundo.
          </li>
          <li>
            <strong>Entender de dónde vienen las escalas:</strong> casi todas las escalas occidentales son
            extensiones de esta misma idea de apilar quintas.
          </li>
          <li>
            <strong>Reconocer lo universal:</strong> pueblos que nunca se cruzaron —los Andes, Escocia, África
            occidental, China— llegaron a esta escala por separado.
          </li>
        </ul>
        {goToScale && (
          <div className={styles.exploreRow}>
            <button className={shared.btn} onClick={() => goToScale("gong")}>
              Ver el modo Gong de China en Explorar →
            </button>
          </div>
        )}
      </LessonSection>

      <DeepDive>
        <p className={styles.deepProse}>
          Si sigues apilando quintas justas nunca vuelves exactamente a la nota de partida: doce quintas quedan
          un poquito por encima de siete octavas, un desajuste llamado la <strong>coma pitagórica</strong>.
          Durante siglos, afinar un instrumento fue elegir dónde esconder ese error. La solución moderna
          occidental —el <strong>temperamento igual</strong>— reparte el error en partes iguales entre las doce
          notas: ninguna quinta queda perfecta, pero todas quedan igual de aceptables, y por eso un piano puede
          tocar en cualquier tonalidad. Es un acuerdo, no una verdad natural.
        </p>
      </DeepDive>
    </div>
  );
}
