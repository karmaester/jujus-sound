"use client";

import { useEffect, useRef } from "react";
import styles from "./OnboardingHint.module.css";

const STORAGE_KEY = "melody-to-midi:onboarding-dismissed";

/**
 * Dismissible first-load tip explaining how to use the app.
 *
 * Visibility is read from localStorage, which is only available on the
 * client. To keep the server-rendered and first-client-render markup
 * identical (no hydration mismatch) while still avoiding a setState call
 * inside an effect, the initial "already dismissed" check hides the hint by
 * mutating the DOM node directly post-mount instead of routing through
 * React state.
 */
export default function OnboardingHint() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    try {
      if (window.localStorage.getItem(STORAGE_KEY)) {
        el.style.display = "none";
      }
    } catch {
      // localStorage unavailable (private mode, etc.) — keep the hint visible.
    }
  }, []);

  const dismiss = () => {
    if (ref.current) ref.current.style.display = "none";
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore — nothing to persist without storage.
    }
  };

  return (
    <div className={styles.hint} ref={ref}>
      <div className={styles.text}>
        <strong>Cómo funciona:</strong> activa el micrófono, presiona grabar y canta, silba o
        toca una melodía monofónica cerca del micrófono. Cada nota se detecta automáticamente —
        una pausa breve o un cambio de tono empieza una nota nueva. Después puedes escuchar la
        vista previa, editar las notas en el piano roll o descargar el archivo .mid.
      </div>
      <button className={styles.close} onClick={dismiss} aria-label="Cerrar aviso">
        ×
      </button>
    </div>
  );
}
