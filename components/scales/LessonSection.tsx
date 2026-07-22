import type { ReactNode } from "react";
import styles from "./LessonSection.module.css";

interface LessonSectionProps {
  /** Short typographic label, e.g. "Desde cero" or "¿Dónde sirve?". */
  label: string;
  children: ReactNode;
}

/** A labeled content block inside a lesson: a small typographic heading over
 * its prose, giving every lesson the same didactic rhythm
 * (Desde cero → La idea → Hazlo → ¿Dónde sirve?). Purely presentational. */
export default function LessonSection({ label, children }: LessonSectionProps) {
  return (
    <section className={styles.section}>
      <h4 className={styles.heading}>{label}</h4>
      {children}
    </section>
  );
}
