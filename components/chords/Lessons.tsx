import DeepDive from "../learn/DeepDive";
import LessonSection from "../learn/LessonSection";
import styles from "../learn/prose.module.css";

/**
 * Explanatory prose for the chord builder.
 *
 * Deliberately quiz-free: the /escalas route already teaches by drilling and
 * scoring. Here the tool itself is the exercise — you invert a chord and hear
 * it — so this section only supplies the understanding that makes the buttons
 * worth pressing. No questions, no progress, nothing to complete.
 */
export default function Lessons() {
  return (
    <div>
      <LessonSection label="Inversiones — la misma identidad, otro peso">
        <p className={styles.prose}>
          Un acorde no es una <em>secuencia</em> de notas: es un <strong>conjunto</strong>. Do–Mi–Sol,
          Mi–Sol–Do y Sol–Do–Mi son el mismo acorde de Do mayor, porque contienen las mismas tres
          alturas. Lo único que cambia es cuál queda abajo, y eso no es un detalle: la nota más grave
          es la que el oído usa como suelo.
        </p>
        <p className={styles.prose}>
          Con la fundamental en el bajo el acorde suena <strong>asentado</strong>, como algo que llegó
          a su sitio. Con la tercera abajo (primera inversión) se vuelve <strong>móvil</strong>: sigue
          siendo el mismo acorde, pero pide seguir caminando. Con la quinta abajo (segunda inversión){" "}
          <strong>flota</strong>; en la música clásica ese acorde casi nunca es un destino, es el
          escalón justo antes de una cadencia. Prueba las tres arriba con el mismo acorde y escucha
          cómo cambia el peso sin que cambie el nombre.
        </p>
        <p className={styles.prose}>
          Y esta es la razón práctica por la que los pianistas invierten todo el tiempo:{" "}
          <strong>conducción de voces</strong>. Si tocas Do mayor y después Fa mayor los dos en
          posición fundamental, la mano salta. Si tocas el Fa en segunda inversión, dos de las tres
          notas ya estaban ahí y solo una se mueve un poco. Menos movimiento suena más ligado, y de
          paso se toca mejor.
        </p>
      </LessonSection>

      <LessonSection label="Tensión — el trítono y hacia dónde tira">
        <p className={styles.prose}>
          El <strong>trítono</strong> son seis semitonos: exactamente la mitad de la octava. Esa
          simetría es su problema y su gracia. Cualquier otro intervalo tiene un lado grave y un lado
          agudo bien definidos; el trítono parte la octava en dos mitades idénticas, así que el oído
          no consigue decidir cuál de las dos notas manda. Queda suspendido, y lo que está suspendido
          quiere caer.
        </p>
        <p className={styles.prose}>
          Cuando cae, cae de una forma muy concreta: las dos notas del trítono se mueven en
          direcciones opuestas, cada una un semitono, y aterrizan en un intervalo estable. En una
          séptima dominante el trítono vive entre la tercera y la séptima menor — por eso el acorde de
          séptima dominante <em>empuja</em> hacia el acorde siguiente en lugar de quedarse quieto. Es
          el motor de casi toda la armonía occidental.
        </p>
        <p className={styles.prose}>
          El caso extremo es el <strong>disminuido séptima</strong>. Está construido apilando terceras
          menores exactas, así que contiene <strong>dos trítonos a la vez</strong> (los verás
          marcados con dos corchetes sobre el teclado). Con dos tensiones cruzadas, cualquiera de sus
          cuatro notas puede comportarse como fundamental, y el acorde puede resolver hacia cuatro
          destinos distintos con la misma lógica. Por eso en el cine y en el jazz funciona como
          comodín: te lleva a donde quiera el compositor y siempre suena inevitable.
        </p>
        <p className={styles.prose}>
          El otro rótulo que puede aparecer sobre el teclado es{" "}
          <strong>2ª menor</strong>: dos teclas vecinas sonando juntas. Es una tensión más áspera y
          más local — no tira hacia otro acorde, roza. Suele asomar cuando inviertes un maj7 y la
          séptima queda pegada a la fundamental.
        </p>
      </LessonSection>

      <DeepDive title="Un detalle honesto sobre los nombres de las notas">
        <p className={styles.deepProse}>
          Esta app escribe las doce alturas con <strong>sostenidos</strong> y solo con sostenidos:
          Do♯, Re♯, Fa♯, Sol♯, La♯. Es una tabla de doce nombres, no un sistema de escritura musical.
          La consecuencia es visible: si eliges Re♭ como fundamental verás <strong>Do♯</strong>, y
          dentro de un acorde de Re♭ mayor verás <strong>Fa♯</strong> donde la teoría escribiría{" "}
          <strong>Sol♭</strong>.
        </p>
        <p className={styles.deepProse}>
          En el piano es la misma tecla y suena idéntico —a eso se le llama{" "}
          <strong>enarmonía</strong>—, pero no es lo mismo sobre el papel. La ortografía correcta
          depende del grado que ocupa la nota en la escala: en Re♭ mayor la tercera tiene que
          llamarse Fa, y la quinta Sol♭, para que cada letra aparezca una sola vez. Un Fa♯ ahí dentro
          diría que hay dos notas Fa y ninguna Sol, que es justo lo que la notación intenta evitar.
        </p>
        <p className={styles.deepProse}>
          Es una limitación real de esta herramienta, no un atajo pedagógico. Para el oído y para el
          teclado no cambia nada; para leer o escribir una partitura, sí. Si estás escribiendo,
          quédate con el sonido que oyes aquí y usa la ortografía que pida la tonalidad.
        </p>
      </DeepDive>
    </div>
  );
}
