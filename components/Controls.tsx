"use client";

import styles from "./Controls.module.css";

interface ControlsProps {
  listening: boolean;
  recording: boolean;
  playing: boolean;
  savedCount: number;
  elapsedMs: number;
  onEnableMic: () => void;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onPlayPreview: () => void;
  onStopPreview: () => void;
  onDownload: () => void;
  onClear: () => void;
  onToggleSettings: () => void;
  settingsOpen: boolean;
}

function formatElapsed(ms: number): string {
  const totalSeconds = ms / 1000;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = (totalSeconds % 60).toFixed(1).padStart(4, "0");
  return `${minutes}:${seconds}`;
}

/** Record / preview / export / clear controls, plus the recording timer. */
export default function Controls({
  listening,
  recording,
  playing,
  savedCount,
  elapsedMs,
  onEnableMic,
  onStartRecording,
  onStopRecording,
  onPlayPreview,
  onStopPreview,
  onDownload,
  onClear,
  onToggleSettings,
  settingsOpen,
}: ControlsProps) {
  return (
    <>
      <div className={styles.wrap}>
        {!listening && (
          <button className={`${styles.btn} ${styles.primary}`} onClick={onEnableMic}>
            Activar micrófono
          </button>
        )}
        {listening && !recording && (
          <button className={`${styles.btn} ${styles.primary}`} onClick={onStartRecording}>
            ● Grabar melodía
          </button>
        )}
        {recording && (
          <button className={`${styles.btn} ${styles.danger}`} onClick={onStopRecording}>
            ■ Detener
          </button>
        )}

        {playing ? (
          <button className={styles.btn} onClick={onStopPreview}>
            ■ Detener reproducción
          </button>
        ) : (
          <button
            className={styles.btn}
            onClick={onPlayPreview}
            disabled={!savedCount || recording}
          >
            ▶ Escuchar
          </button>
        )}

        <button
          className={styles.btn}
          onClick={onDownload}
          disabled={!savedCount || recording}
        >
          ↓ Descargar .mid
        </button>

        <button
          className={styles.btn}
          onClick={onClear}
          disabled={!savedCount || recording}
        >
          Borrar
        </button>

        <button
          className={styles.btn}
          onClick={onToggleSettings}
          aria-pressed={settingsOpen}
        >
          Configuración
        </button>
      </div>

      {recording && (
        <div className={styles.timer}>
          <span className={styles.dot} />
          <span>{formatElapsed(elapsedMs)}</span>
        </div>
      )}
    </>
  );
}
