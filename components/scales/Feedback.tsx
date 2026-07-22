import type { FeedbackState } from "@/lib/scales/types";
import styles from "./Feedback.module.css";

interface FeedbackProps {
  state: FeedbackState | null;
}

/** Inline correct/incorrect message shown below a lesson's answer buttons. */
export default function Feedback({ state }: FeedbackProps) {
  if (!state) return null;
  return <p className={styles.msg} data-ok={state.ok}>{state.msg}</p>;
}
