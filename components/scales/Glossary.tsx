import { GLOSSARY } from "@/lib/scales/data";
import styles from "./Glossary.module.css";

/** Seven-term glossary, one plain-language sentence each. */
export default function Glossary() {
  return (
    <div className={styles.wrap}>
      {GLOSSARY.map(([term, def]) => (
        <p key={term} className={styles.entry}>
          <strong className={styles.term}>{term}</strong> — {def}
        </p>
      ))}
    </div>
  );
}
