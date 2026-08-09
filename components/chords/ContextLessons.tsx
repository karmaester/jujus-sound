import DeepDive from "../learn/DeepDive";
import LessonSection from "../learn/LessonSection";
import styles from "../learn/prose.module.css";

/**
 * Explanatory prose for the "En contexto" tab.
 *
 * Same contract as `Lessons`: no quizzes, no scoring, nothing to complete. The
 * player above is the exercise; this only supplies the understanding that makes
 * pressing play worthwhile.
 */
export default function ContextLessons() {
  return (
    <div>
      <LessonSection label="Un acorde no significa nada por sí solo">
        <p className={styles.prose}>
          Hasta ahora cada acorde ha sido un objeto aislado: unos intervalos apilados, un color, un
          ánimo. Pero pregúntale a un músico qué es un Sol mayor y la respuesta honesta es{" "}
          <em>depende</em>. En Do mayor, Sol es el acorde que tensa y empuja de vuelta a casa. En Sol
          mayor, ese mismísimo acorde <strong>es</strong> la casa. Las tres notas son idénticas; la
          función es opuesta.
        </p>
        <p className={styles.prose}>
          Eso que cambia se llama <strong>función armónica</strong>, y no vive dentro del acorde:
          vive en la relación entre el acorde y la tónica de la tonalidad. Por eso las progresiones
          de arriba no están escritas con nombres de notas sino con{" "}
          <strong>números romanos</strong>. El I es el acorde construido sobre el primer grado de la
          escala, el V sobre el quinto, y así. Cambia la tonalidad y cambian todos los nombres, pero
          la progresión sigue siendo la misma: prueba a mover la tonalidad con la misma progresión
          puesta y vas a oír exactamente la misma frase, solo que más grave o más aguda.
        </p>
        <p className={styles.prose}>
          Los romanos también te dicen el ánimo de un vistazo: en mayúscula el acorde es mayor (I,
          IV, V), en minúscula es menor (ii, iii, vi), y el circulito del iiø avisa de que ese es el
          semidisminuido. Es una taquigrafía de siglos, y es la razón de que un músico pueda leer
          una canción entera sin saber todavía en qué tonalidad la van a tocar.
        </p>
      </LessonSection>

      <LessonSection label="La cadencia: por qué el V quiere llegar al I">
        <p className={styles.prose}>
          Una <strong>cadencia</strong> es el final de una frase musical: el par de acordes con el
          que la música respira, se detiene o cierra. La más fuerte de todas es{" "}
          <strong>V → I</strong>, y no es una convención arbitraria — hay dos fuerzas físicas
          tirando.
        </p>
        <p className={styles.prose}>
          La primera es la <strong>sensible</strong>, la tercera del V, que queda a un solo semitono
          por debajo de la tónica. Un semitono es la distancia más corta que existe en este sistema,
          y el oído la trata como un escalón a medio subir: quiere el paso que falta. La segunda es
          el <strong>trítono</strong> del V7, entre su tercera y su séptima menor. Ya lo escuchaste
          en la pestaña del constructor: es inestable y resuelve moviendo sus dos notas en
          direcciones opuestas, cada una un semitono, justo hacia dos notas del I.
        </p>
        <p className={styles.prose}>
          Súmalo y tienes un acorde que no señala en cualquier dirección: señala a uno concreto. Eso
          explica el ii–V–I entero. El ii prepara sin tensión, el V la acumula, el I la descarga. Y
          explica también por qué la cadencia andaluza inquieta tanto: termina en el V y ahí se
          queda, con toda la tensión colgando y sin nadie que la recoja.
        </p>
      </LessonSection>

      <DeepDive title="¿Por qué el blues pone séptimas dominantes en todo?">
        <p className={styles.deepProse}>
          Si armonizas la escala mayor por terceras, sale un solo acorde de séptima dominante en toda
          la tonalidad: el que se construye sobre el quinto grado. Esa exclusividad es justamente su
          poder — el V7 es reconocible porque es el único que suena así, y por eso apunta a la
          tónica sin ambigüedad.
        </p>
        <p className={styles.deepProse}>
          El blues de 12 compases hace lo contrario: el I, el IV y el V son <strong>todos</strong>{" "}
          dominantes. Según la teoría diatónica eso no debería sostenerse. Con tres acordes
          gritando &laquo;resuélveme&raquo; a la vez, ninguno consigue ser el destino, y la tónica
          deja de sonar a reposo. El sistema pierde su gravedad.
        </p>
        <p className={styles.deepProse}>
          Y sin embargo funciona, porque el blues no salió de la armonía europea. Salió de melodías
          con <strong>notas de blues</strong> —terceras y séptimas cantadas más bajas que las del
          piano— sobre acordes mayores. Esa séptima rebajada de la voz choca con la tercera mayor
          del acorde, y el acompañamiento acabó incorporándola: convertir cada acorde en dominante
          fue la manera de que el piano y la guitarra dijeran lo mismo que ya decía el cantante.
        </p>
        <p className={styles.deepProse}>
          El resultado es una música que nunca descansa del todo. La tensión no se resuelve al final
          del compás doce; el V7 de ese último compás te devuelve al principio y la rueda arranca
          otra vez. No es teoría rota: es otra teoría, y de ella salieron el rock and roll, el R&amp;B
          y buena parte de lo que escuchas hoy.
        </p>
      </DeepDive>
    </div>
  );
}
