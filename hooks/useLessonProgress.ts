"use client";

import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "melody-to-midi:scales-done-lessons";

/**
 * Tiny localStorage-backed external store for completed-lesson numbers.
 *
 * Modeled through `useSyncExternalStore` (rather than a `useEffect` that
 * calls `setState` on mount) so hydration is SSR-safe by construction: the
 * server snapshot is always an empty set, and React swaps in the real
 * client snapshot right after hydration — no derived-state effect needed.
 */
let cachedRaw: string | null = null;
let cachedSnapshot: ReadonlySet<number> = new Set();
const emptySnapshot: ReadonlySet<number> = new Set();
const listeners = new Set<() => void>();

function readFromStorage(): ReadonlySet<number> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedSnapshot;
    cachedRaw = raw;
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    cachedSnapshot = Array.isArray(parsed)
      ? new Set(parsed.filter((n): n is number => typeof n === "number"))
      : new Set();
  } catch {
    // localStorage unavailable (private mode, etc.) — no completed lessons.
    cachedSnapshot = new Set();
  }
  return cachedSnapshot;
}

function subscribe(callback: () => void): () => void {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function getSnapshot(): ReadonlySet<number> {
  return readFromStorage();
}

function getServerSnapshot(): ReadonlySet<number> {
  return emptySnapshot;
}

function write(next: ReadonlySet<number>): void {
  cachedSnapshot = next;
  cachedRaw = JSON.stringify([...next]);
  try {
    window.localStorage.setItem(STORAGE_KEY, cachedRaw);
  } catch {
    // Ignore — nothing to persist without storage.
  }
  listeners.forEach((listener) => listener());
}

export interface UseLessonProgressResult {
  doneLessons: ReadonlySet<number>;
  markDone: (n: number) => void;
  resetProgress: () => void;
}

export function useLessonProgress(): UseLessonProgressResult {
  const doneLessons = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const markDone = useCallback((n: number) => {
    if (doneLessons.has(n)) return;
    write(new Set(doneLessons).add(n));
  }, [doneLessons]);

  const resetProgress = useCallback(() => write(new Set()), []);

  return { doneLessons, markDone, resetProgress };
}
