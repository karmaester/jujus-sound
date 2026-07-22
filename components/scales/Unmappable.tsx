import styles from "./Unmappable.module.css";

interface UnmappableProps {
  name: string;
  instrument: string;
}

/** Shown instead of the piano/guitar view for scales whose tuning can't be
 * fretted or keyed at all (e.g. slendro's stretched octave). */
export default function Unmappable({ name, instrument }: UnmappableProps) {
  return (
    <div className={styles.wrap}>
      <div className={styles.icon}>〰️</div>
      <p className={styles.text}>
        <strong className={styles.title}>
          {name} no vive en un {instrument}.
        </strong>
        <br />
        <span className={styles.detail}>
          Sus notas caen entre cada tecla y traste, y su octava se estira más allá de los 1200¢. La rueda
          muestra su forma real; el audio reproduce su afinación real. Esa es la lección.
        </span>
      </p>
    </div>
  );
}
