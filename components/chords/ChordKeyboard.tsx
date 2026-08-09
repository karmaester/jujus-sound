"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { NOTE_NAMES_ES } from "@/lib/chords/data";
import { pitchClassOf, type ChordDiff } from "@/lib/chords/compare";
import { TENSION_LABELS, type Tension } from "@/lib/chords/tension";
import type { VoicedTone } from "@/lib/chords/voicing";
import type { Chord } from "@/lib/chords/types";
import styles from "./ChordKeyboard.module.css";

const BLACK_PITCH_CLASSES = new Set([1, 3, 6, 8, 10]);
const WHITE_WIDTH = 34;
const WHITE_HEIGHT = 132;
const BLACK_WIDTH = 21;
const BLACK_HEIGHT = 82;
const MIN_KEYBOARD_WIDTH = 480;

/** Vertical pitch between stacked tension brackets. `dim7` carries two
 * overlapping tritones, so they cannot share a line. */
const BRACKET_ROW_HEIGHT = 18;
/** Headroom above the keys when there is nothing to bracket. */
const BASE_HEADROOM = 4;

const isBlackKey = (semi: number) => BLACK_PITCH_CLASSES.has(semi % 12);

export const keyboardSpan = (semis: readonly number[]) =>
  Math.max(25, Math.max(...semis) + 3);

/** How a key relates to the A/B comparison. Ring-vs-fill is the primary
 * signal; the category hue only reinforces it. */
type MarkerRole = "chord" | "shared" | "onlyA" | "onlyB";

interface Marker {
  label: string;
  fullName: string;
  role: MarkerRole;
  color: string;
}

/** Everything the keyboard needs to draw the B side of a comparison. */
export interface KeyboardCompare {
  diff: ChordDiff;
  voiced: readonly VoicedTone[];
  color: string;
  /** Display name of the B chord, for key aria labels. */
  name: string;
}

interface ChordKeyboardProps {
  chord: Chord;
  rootPc: number;
  color: string;
  /** Voiced tones of the current inversion — NOT `chord.iv`, so the label
   * pills travel with the notes when the chord is inverted. */
  voiced: readonly VoicedTone[];
  tensions: readonly Tension[];
  compare: KeyboardCompare | null;
  activeSemis: ReadonlySet<number>;
  onPlayKey: (semi: number) => void;
}

/** Accessible, controlled SVG keyboard rooted at the selected chord tonic. */
export default function ChordKeyboard({
  chord,
  rootPc,
  color,
  voiced,
  tensions,
  compare,
  activeSemis,
  onPlayKey,
}: ChordKeyboardProps) {
  const chordName = `${NOTE_NAMES_ES[rootPc]}${chord.suf ? ` ${chord.suf}` : ""}, ${chord.name}`;

  const markers = new Map<number, Marker>();
  voiced.forEach(({ semi, interval }) => {
    const role: MarkerRole = !compare
      ? "chord"
      : compare.diff.shared.includes(pitchClassOf(semi))
        ? "shared"
        : "onlyA";
    markers.set(semi, { label: interval[1], fullName: interval[2], role, color });
  });
  if (compare) {
    const onlyB = new Set(compare.diff.onlyB);
    compare.voiced.forEach(({ semi, interval }) => {
      // A owns every key it already claimed: it is the chord on screen, and a
      // shared tone is drawn once, from A's voicing.
      if (!onlyB.has(pitchClassOf(semi)) || markers.has(semi)) return;
      markers.set(semi, {
        label: interval[1],
        fullName: interval[2],
        role: "onlyB",
        color: compare.color,
      });
    });
  }

  const markedSemis = [...markers.keys()];
  const span = keyboardSpan(markedSemis);
  const allSemis = Array.from({ length: span }, (_, semi) => semi);
  const whiteSemis = allSemis.filter((semi) => !isBlackKey(semi));
  const blackSemis = allSemis.filter(isBlackKey);
  const firstChordSemi = Math.min(...markedSemis);
  const lastChordSemi = Math.max(...markedSemis);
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

  const centerXOf = (semi: number) =>
    isBlackKey(semi)
      ? blackXOf(semi) + BLACK_WIDTH / 2
      : whiteX[semi] + (WHITE_WIDTH - 2) / 2;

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

  const roleSuffix = (role: MarkerRole) => {
    if (role === "shared") return ", en los dos acordes";
    if (role === "onlyA") return `, solo en ${chordName}`;
    if (role === "onlyB" && compare) return `, solo en ${compare.name}`;
    return "";
  };

  const keyAriaLabel = (semi: number, marker: Marker | undefined) => {
    const noteName = NOTE_NAMES_ES[(rootPc + semi) % NOTE_NAMES_ES.length];
    if (!marker) return `${noteName}, fuera del acorde`;

    const intervalName = marker.fullName.toLocaleLowerCase("es");
    return `${noteName}, ${intervalName}, ${semi} semitono${semi === 1 ? "" : "s"}${roleSuffix(marker.role)}`;
  };

  const renderKey = (semi: number, black: boolean) => {
    const marker = markers.get(semi);
    const active = activeSemis.has(semi);
    const x = black ? blackXOf(semi) : whiteX[semi];
    const width = black ? BLACK_WIDTH : WHITE_WIDTH - 2;
    const height = black ? BLACK_HEIGHT : WHITE_HEIGHT;
    const centerX = x + width / 2;
    const circleY = black ? BLACK_HEIGHT - 14 : WHITE_HEIGHT - 20;
    const labelY = black ? BLACK_HEIGHT - 10.5 : WHITE_HEIGHT - 16;
    const fill = active
      ? "var(--accent-color)"
      : marker
        ? black
          ? "var(--border)"
          : "var(--text)"
        : black
          ? "var(--surface)"
          : "var(--border)";

    // Ring vs fill is the primary comparison signal: a tone that belongs to
    // only one side is drawn hollow, a shared tone stays filled. Outside a
    // comparison the pill keeps its original look — a solid disc on black keys
    // and on the root, a background disc everywhere else.
    const hollow = marker?.role === "onlyA" || marker?.role === "onlyB";
    const filled =
      !hollow && (marker?.role === "shared" || black || semi % 12 === 0);
    const discFill = filled ? marker?.color : "var(--bg)";
    const labelFill = hollow ? marker?.color : filled ? "#0b0a10" : "var(--text)";

    return (
      <g
        key={semi}
        ref={(node) => {
          if (node) keyRefs.current.set(semi, node);
          else keyRefs.current.delete(semi);
        }}
        role="button"
        tabIndex={semi === tabStopSemi ? 0 : -1}
        aria-label={keyAriaLabel(semi, marker)}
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
          opacity={active || marker ? 1 : black ? 0.8 : 0.55}
        />
        {marker && (
          <>
            <circle
              cx={centerX}
              cy={circleY}
              r={black ? 9.5 : 11}
              fill={discFill}
              stroke={hollow ? marker.color : "none"}
              strokeWidth={hollow ? 2.5 : 0}
              opacity="0.95"
            />
            <text
              x={centerX}
              y={labelY}
              textAnchor="middle"
              fontWeight="700"
              fill={labelFill}
              className={black ? styles.intervalLabelSmall : styles.intervalLabel}
            >
              {marker.label}
            </text>
          </>
        )}
      </g>
    );
  };

  const renderTension = (tension: Tension, row: number) => {
    const lineY = -8 - row * BRACKET_ROW_HEIGHT;
    const x1 = centerXOf(tension.a);
    const x2 = centerXOf(tension.b);
    const label = TENSION_LABELS[tension.kind];
    const noteA = NOTE_NAMES_ES[(rootPc + tension.a) % NOTE_NAMES_ES.length];
    const noteB = NOTE_NAMES_ES[(rootPc + tension.b) % NOTE_NAMES_ES.length];

    return (
      <g
        key={`${tension.a}-${tension.b}`}
        role="img"
        aria-label={`${label.toLocaleLowerCase("es")} entre ${noteA} y ${noteB}`}
      >
        {/* Dashed on purpose: a broken line reads as something unresolved. */}
        <path
          d={`M ${x1} ${lineY + 6} L ${x1} ${lineY} L ${x2} ${lineY} L ${x2} ${lineY + 6}`}
          className={styles.bracket}
        />
        <text
          x={(x1 + x2) / 2}
          y={lineY - 4}
          textAnchor="middle"
          className={styles.tensionLabel}
        >
          {label}
        </text>
      </g>
    );
  };

  const headroom =
    tensions.length > 0
      ? 14 + tensions.length * BRACKET_ROW_HEIGHT
      : BASE_HEADROOM;
  const keyboardWidth = whiteSemis.length * WHITE_WIDTH;

  return (
    <div
      className={styles.wrap}
      role="group"
      aria-label={
        compare
          ? `Teclado comparando ${chordName} con ${compare.name}`
          : `Teclado del acorde ${chordName}`
      }
      style={{ ["--accent-color" as string]: color } as CSSProperties}
    >
      <svg
        viewBox={`0 ${-headroom} ${keyboardWidth + 2} ${WHITE_HEIGHT + headroom + 8}`}
        className={styles.svg}
        style={{ minWidth: Math.max(MIN_KEYBOARD_WIDTH, keyboardWidth + 2) }}
      >
        {whiteSemis.map((semi) => renderKey(semi, false))}
        {blackSemis.map((semi) => renderKey(semi, true))}
        {tensions.map(renderTension)}
      </svg>
    </div>
  );
}
