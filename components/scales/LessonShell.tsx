"use client";

import type { ReactNode } from "react";
import styles from "./LessonShell.module.css";

interface LessonShellProps {
  n: number;
  title: string;
  done: boolean;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}

/** Collapsible card wrapping one lesson: numbered/checkmark badge, title,
 * and the lesson's own interactive content when expanded. */
export default function LessonShell({ n, title, done, open, onToggle, children }: LessonShellProps) {
  return (
    <div className={styles.card} data-done={done}>
      <button onClick={onToggle} className={styles.header} aria-expanded={open}>
        <span className={styles.badge} data-done={done}>
          {done ? "✓" : n}
        </span>
        <span className={styles.title}>{title}</span>
        <span className={styles.chevron}>{open ? "▾" : "▸"}</span>
      </button>
      {open && <div className={styles.body}>{children}</div>}
    </div>
  );
}
