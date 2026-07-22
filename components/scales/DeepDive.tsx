"use client";

import { useState, type ReactNode } from "react";
import styles from "./DeepDive.module.css";

interface DeepDiveProps {
  /** Toggle label; defaults to "Saber más". */
  title?: string;
  children: ReactNode;
}

/** Collapsible "Saber más" panel for optional, research-backed depth inside a
 * lesson. Mirrors LessonShell's expand pattern (button + chevron) but scoped to
 * a single block with its own local open state. */
export default function DeepDive({ title = "Saber más", children }: DeepDiveProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className={styles.wrap}>
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className={styles.chevron}>{open ? "▾" : "▸"}</span>
        {title}
      </button>
      {open && <div className={styles.body}>{children}</div>}
    </div>
  );
}
