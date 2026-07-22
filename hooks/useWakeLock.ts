"use client";

import { useEffect, useRef } from "react";

/**
 * Holds a screen wake lock while `active` is true, so the display doesn't
 * sleep mid-recording. Feature-detected (no-op on unsupported browsers),
 * released on stop and on document visibility change (a wake lock is
 * automatically released by the browser when the tab is hidden, so we
 * re-acquire it when the tab becomes visible again while still active).
 */
export function useWakeLock(active: boolean): void {
  const lockRef = useRef<WakeLockSentinel | null>(null);

  useEffect(() => {
    if (!("wakeLock" in navigator)) return;

    let cancelled = false;

    const acquire = async () => {
      try {
        const lock = await navigator.wakeLock.request("screen");
        if (cancelled) {
          lock.release().catch(() => {});
          return;
        }
        lockRef.current = lock;
      } catch {
        // Ignore — wake lock is a best-effort enhancement.
      }
    };

    const release = async () => {
      const lock = lockRef.current;
      lockRef.current = null;
      if (lock) {
        try {
          await lock.release();
        } catch {
          // Already released.
        }
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible" && active && !lockRef.current) {
        acquire();
      }
    };

    if (active) {
      acquire();
      document.addEventListener("visibilitychange", handleVisibility);
    }

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", handleVisibility);
      release();
    };
  }, [active]);
}
