"use client";

import type { LivePitch } from "@/lib/types";
import styles from "./Tuner.module.css";

interface TunerProps {
  live: LivePitch | null;
  listening: boolean;
}

/** Live pitch readout with an animated cents needle. */
export default function Tuner({ live, listening }: TunerProps) {
  const cents = live?.cents ?? 0;
  const inTune = !!live && Math.abs(cents) <= 10;
  const needleOffsetPct = Math.max(-50, Math.min(50, (cents / 50) * 50));

  return (
    <div className={styles.tuner}>
      <div
        className={styles.readout}
        data-live={!!live}
        data-in-tune={inTune}
      >
        {live ? live.name : "· ·"}
      </div>
      <div className={styles.meta}>
        {live
          ? `${live.freq} Hz · ${cents > 0 ? "+" : ""}${cents}¢`
          : listening
            ? "escuchando…"
            : "micrófono apagado"}
      </div>
      <div className={styles.needleTrack}>
        <div className={styles.needleCenter} />
        {live && (
          <div
            className={styles.needle}
            data-in-tune={inTune}
            style={{ left: `calc(50% + ${needleOffsetPct}%)` }}
          />
        )}
      </div>
    </div>
  );
}
