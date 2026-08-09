"use client";

import { TONICS } from "@/lib/scales/data";
import type { Family, Scale } from "@/lib/scales/types";
import GuitarView, { type FretDot } from "./GuitarView";
import PianoView from "./PianoView";
import styles from "./ScaleCard.module.css";
import shared from "../shared.module.css";
import Wheel from "./Wheel";

export type ScaleView = "wheel" | "piano" | "guitar";

const VIEWS: [ScaleView, string][] = [
  ["wheel", "◔ Rueda"],
  ["piano", "🎹 Piano"],
  ["guitar", "🎸 Guitarra"],
];

interface ScaleCardProps {
  scale: Scale;
  family: Family;
  cents: number[];
  fmtYear: (y: number) => string;
  compareScale: Scale | null;
  compareCents: number[] | null;
  compareColor: string | null;
  compareId: string;
  onCompareChange: (id: string) => void;
  compareOptions: Scale[];
  activeIdx: number;
  onTapDegree: (index: number) => void;
  onTapFret: (dot: FretDot) => void;
  view: ScaleView;
  onViewChange: (view: ScaleView) => void;
  tonicMidi: number;
  onTonicChange: (midi: number) => void;
  authentic: boolean;
  onToggleAuthentic: () => void;
  drone: boolean;
  onToggleDrone: () => void;
  onPlayScale: () => void;
  onPlayMelody: () => void;
  onAbCompare: () => void;
}

/** Explore tab's main panel: scale header + prose, wheel/piano/guitar
 * switcher, cents readout, and the play/drone/authentic/tonic controls. */
export default function ScaleCard({
  scale,
  family,
  cents,
  fmtYear,
  compareScale,
  compareCents,
  compareColor,
  compareId,
  onCompareChange,
  compareOptions,
  activeIdx,
  onTapDegree,
  onTapFret,
  view,
  onViewChange,
  tonicMidi,
  onTonicChange,
  authentic,
  onToggleAuthentic,
  drone,
  onToggleDrone,
  onPlayScale,
  onPlayMelody,
  onAbCompare,
}: ScaleCardProps) {
  return (
    <div className={styles.card} style={{ borderTopColor: family.color }}>
      <div className={styles.headerRow}>
        <div>
          <span className={styles.eyebrow} style={{ color: family.color }}>
            {family.label.toUpperCase()} · {scale.region.toUpperCase()}
          </span>
          <h2 className={styles.name}>{scale.name}</h2>
        </div>
        <div className={styles.meta}>
          codificada ~{fmtYear(scale.year)}
          <br />
          {scale.figures}
        </div>
      </div>

      {scale.tuningVaries && (
        <div className={styles.badge} style={{ background: family.color }}>
          ⚠ LA AFINACIÓN VARÍA — los valores son representativos, no canónicos
        </div>
      )}

      <p className={styles.teen}>{scale.teen}</p>
      <p className={styles.story}>{scale.story}</p>
      <p className={styles.character}>
        <em style={{ color: family.color }}>{scale.character}</em>
        <span className={styles.hear}> — se escucha en: {scale.hear}</span>
      </p>

      <div className={styles.toolbar}>
        {VIEWS.map(([id, label]) => (
          <button
            key={id}
            onClick={() => onViewChange(id)}
            className={shared.chip}
            data-active={view === id}
            style={{ ["--accent-color" as string]: family.color }}
          >
            {label}
          </button>
        ))}
        <span className={styles.spacer} />
        {view === "wheel" && (
          <select
            value={compareId}
            onChange={(e) => onCompareChange(e.target.value)}
            className={shared.select}
            aria-label="Comparar con otra escala"
          >
            <option value="">comparar con…</option>
            {compareOptions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {view === "wheel" && (
        <Wheel
          scale={scale}
          cents={cents}
          color={family.color}
          activeIdx={activeIdx}
          onTap={onTapDegree}
          compareCents={compareScale ? compareCents : null}
          compareColor={compareScale ? compareColor : null}
        />
      )}
      {view === "piano" && (
        <PianoView scale={scale} cents={cents} color={family.color} tonicMidi={tonicMidi} activeIdx={activeIdx} onTap={onTapDegree} />
      )}
      {view === "guitar" && <GuitarView scale={scale} cents={cents} color={family.color} tonicMidi={tonicMidi} onTapFret={onTapFret} />}

      <div className={styles.centsReadout}>{cents.map((c) => c + "¢").join(" · ")}</div>

      <div className={styles.actions}>
        <button onClick={onPlayScale} className={`${shared.btn} ${shared.btnPrimary}`} style={{ ["--accent-color" as string]: family.color }}>
          ▶ Tocar escala
        </button>
        <button onClick={onPlayMelody} className={`${shared.btn} ${shared.btnPrimary}`} style={{ ["--accent-color" as string]: family.color }}>
          ♪ Tocar melodía
        </button>
        <button
          onClick={onToggleDrone}
          className={`${shared.btn} ${drone ? shared.btnPrimary : ""}`}
          style={drone ? { ["--accent-color" as string]: family.color } : undefined}
        >
          {drone ? "◉" : "○"} Bordón
        </button>
        {scale.centsAuth && (
          <>
            <button
              onClick={onToggleAuthentic}
              className={`${shared.btn} ${authentic ? shared.btnPrimary : ""}`}
              style={authentic ? { ["--accent-color" as string]: family.color } : undefined}
            >
              {authentic ? "◉" : "○"} {scale.authLabel || "Afinación auténtica"}
            </button>
            <button onClick={onAbCompare} className={shared.btn}>
              A/B: escuchar la diferencia
            </button>
          </>
        )}
        <select
          value={tonicMidi}
          onChange={(e) => onTonicChange(+e.target.value)}
          className={shared.select}
          aria-label="Nota tónica"
        >
          {TONICS.map((t) => (
            <option key={t.midi} value={t.midi}>
              tónica: {t.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
