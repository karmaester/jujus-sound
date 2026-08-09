"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { NOTE_NAMES_ES } from "@/lib/chords/data";
import type { Chord, Interval } from "@/lib/chords/types";
import styles from "./ChordKeyboard.module.css";

const BLACK_PITCH_CLASSES = new Set([1, 3, 6, 8, 10]);
const WHITE_WIDTH = 34;
const WHITE_HEIGHT = 132;
const BLACK_WIDTH = 21;
const BLACK_HEIGHT = 82;
const MIN_KEYBOARD_WIDTH = 480;

const isBlackKey = (semi: number) => BLACK_PITCH_CLASSES.has(semi % 12);

export const keyboardSpan = (semis: readonly number[]) =>
  Math.max(25, Math.max(...semis) + 3);

interface ChordKeyboardProps {
  chord: Chord;
  rootPc: number;
  color: string;
  activeSemis: ReadonlySet<number>;
  onPlayKey: (semi: number) => void;
}

/** Accessible, controlled SVG keyboard rooted at the selected chord tonic. */
export default function ChordKeyboard({
  chord,
  rootPc,
  color,
  activeSemis,
  onPlayKey,
}: ChordKeyboardProps) {
  const semis = chord.iv.map(([semi]) => semi);
  const span = keyboardSpan(semis);
  const allSemis = Array.from({ length: span }, (_, semi) => semi);
  const whiteSemis = allSemis.filter((semi) => !isBlackKey(semi));
  const blackSemis = allSemis.filter(isBlackKey);
  const firstChordSemi = Math.min(...semis);
  const lastChordSemi = Math.max(...semis);
  const keyRefs = useRef<Map<number, SVGGElement>>(new Map());
  // The roving tab stop lives in state, not in a DOM mutation: the parent
  // re-renders on every played note, and React would reapply the JSX tabIndex
  // and wipe an imperatively assigned one.
  const [rovingSemi, setRovingSemi] = useState<number | null>(null);
  // Falls back to the root whenever the remembered key is gone, which happens
  // when the chord changes under us and the span shrinks.
  const tabStopSemi =
    rovingSemi !== null && rovingSemi < span ? rovingSemi : firstChordSemi;

  const whiteX: Record<number, number> = {};
  whiteSemis.forEach((semi, index) => {
    whiteX[semi] = index * WHITE_WIDTH;
  });

  const blackXOf = (semi: number) => {
    let previous = semi - 1;
    while (isBlackKey(previous)) previous -= 1;
    return whiteX[previous] + WHITE_WIDTH - BLACK_WIDTH / 2;
  };

  const intervalFor = (semi: number): Interval | undefined =>
    chord.iv.find(([intervalSemi]) => intervalSemi === semi);

  const focusKey = (semi: number) => {
    setRovingSemi(semi);
    keyRefs.current.get(semi)?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<SVGGElement>, semi: number) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onPlayKey(semi);
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusKey(Math.max(0, semi - 1));
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      focusKey(Math.min(span - 1, semi + 1));
      return;
    }

    if (event.key === "Home") {
      event.preventDefault();
      focusKey(firstChordSemi);
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      focusKey(lastChordSemi);
    }
  };

  const keyAriaLabel = (semi: number, interval: Interval | undefined) => {
    const noteName = NOTE_NAMES_ES[(rootPc + semi) % NOTE_NAMES_ES.length];
    if (!interval) return `${noteName}, fuera del acorde`;

    const intervalName = interval[2].toLocaleLowerCase("es");
    return `${noteName}, ${intervalName}, ${semi} semitono${semi === 1 ? "" : "s"}`;
  };

  const renderKey = (semi: number, black: boolean) => {
    const interval = intervalFor(semi);
    const active = activeSemis.has(semi);
    const x = black ? blackXOf(semi) : whiteX[semi];
    const width = black ? BLACK_WIDTH : WHITE_WIDTH - 2;
    const height = black ? BLACK_HEIGHT : WHITE_HEIGHT;
    const centerX = x + width / 2;
    const circleY = black ? BLACK_HEIGHT - 14 : WHITE_HEIGHT - 20;
    const labelY = black ? BLACK_HEIGHT - 10.5 : WHITE_HEIGHT - 16;
    const fill = active
      ? "var(--accent-color)"
      : interval
        ? black
          ? "var(--border)"
          : "var(--text)"
        : black
          ? "var(--surface)"
          : "var(--border)";
    return (
      <g
        key={semi}
        ref={(node) => {
          if (node) keyRefs.current.set(semi, node);
          else keyRefs.current.delete(semi);
        }}
        role="button"
        tabIndex={semi === tabStopSemi ? 0 : -1}
        aria-label={keyAriaLabel(semi, interval)}
        data-active={active}
        className={styles.key}
        onClick={() => onPlayKey(semi)}
        onFocus={() => setRovingSemi(semi)}
        onKeyDown={(event) => handleKeyDown(event, semi)}
      >
        <rect
          x={x}
          y={0}
          width={width}
          height={height}
          rx={black ? 3 : 4}
          fill={fill}
          opacity={active || interval ? 1 : black ? 0.8 : 0.55}
        />
        {interval && (
          <>
            <circle
              cx={centerX}
              cy={circleY}
              r={black ? 9.5 : 11}
              fill={black || interval[0] % 12 === 0 ? "var(--accent-color)" : "var(--bg)"}
              opacity="0.92"
            />
            <text
              x={centerX}
              y={labelY}
              textAnchor="middle"
              fontWeight="700"
              fill={black || interval[0] % 12 === 0 ? "#0b0a10" : "var(--text)"}
              className={black ? styles.intervalLabelSmall : styles.intervalLabel}
            >
              {interval[1]}
            </text>
          </>
        )}
      </g>
    );
  };

  const keyboardWidth = whiteSemis.length * WHITE_WIDTH;
  const chordName = `${NOTE_NAMES_ES[rootPc]}${chord.suf ? ` ${chord.suf}` : ""}, ${chord.name}`;

  return (
    <div
      className={styles.wrap}
      role="group"
      aria-label={`Teclado del acorde ${chordName}`}
      style={{ ["--accent-color" as string]: color } as CSSProperties}
    >
      <svg
        viewBox={`0 -4 ${keyboardWidth + 2} ${WHITE_HEIGHT + 12}`}
        className={styles.svg}
        style={{ minWidth: Math.max(MIN_KEYBOARD_WIDTH, keyboardWidth + 2) }}
      >
        {whiteSemis.map((semi) => renderKey(semi, false))}
        {blackSemis.map((semi) => renderKey(semi, true))}
      </svg>
    </div>
  );
}
