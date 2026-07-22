"use client";

import type { Settings } from "@/lib/types";
import styles from "./SettingsPanel.module.css";

interface SettingsPanelProps {
  settings: Settings;
  onChange: (settings: Settings) => void;
}

const RMS_MIN = 0.002;
const RMS_MAX = 0.03;

/** BPM, mic sensitivity, and minimum note length controls. */
export default function SettingsPanel({ settings, onChange }: SettingsPanelProps) {
  return (
    <div className={styles.panel}>
      <div className={styles.row}>
        <div className={styles.labelRow}>
          <label htmlFor="bpm">Tempo de exportación (BPM)</label>
          <span className={styles.value}>{settings.bpm}</span>
        </div>
        <input
          id="bpm"
          className={styles.number}
          type="number"
          min={40}
          max={300}
          step={1}
          value={settings.bpm}
          onChange={(e) => {
            const bpm = Math.min(300, Math.max(40, Number(e.target.value) || 120));
            onChange({ ...settings, bpm });
          }}
        />
      </div>

      <div className={styles.row}>
        <div className={styles.labelRow}>
          <label htmlFor="sensitivity">Sensibilidad del micrófono</label>
          <span className={styles.value}>{settings.rmsThreshold.toFixed(3)}</span>
        </div>
        <input
          id="sensitivity"
          className={styles.range}
          type="range"
          min={RMS_MIN}
          max={RMS_MAX}
          step={0.001}
          // Inverted: a lower RMS threshold means the mic picks up quieter
          // sounds, i.e. higher sensitivity — so the slider runs high→low.
          value={RMS_MAX + RMS_MIN - settings.rmsThreshold}
          onChange={(e) => {
            const inverted = Number(e.target.value);
            const rmsThreshold = RMS_MAX + RMS_MIN - inverted;
            onChange({ ...settings, rmsThreshold });
          }}
        />
        <div className={styles.scaleLabels}>
          <span>Muy sensible</span>
          <span>Exigente</span>
        </div>
      </div>

      <div className={styles.row}>
        <div className={styles.labelRow}>
          <label htmlFor="minDuration">Duración mínima de nota</label>
          <span className={styles.value}>{settings.minNoteDurationMs} ms</span>
        </div>
        <input
          id="minDuration"
          className={styles.range}
          type="range"
          min={20}
          max={300}
          step={10}
          value={settings.minNoteDurationMs}
          onChange={(e) => {
            onChange({ ...settings, minNoteDurationMs: Number(e.target.value) });
          }}
        />
      </div>
    </div>
  );
}
