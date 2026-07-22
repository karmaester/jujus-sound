"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAudioEngine } from "@/hooks/useAudioEngine";
import { usePlayback } from "@/hooks/usePlayback";
import { useWakeLock } from "@/hooks/useWakeLock";
import { buildMidi, midiFilename } from "@/lib/midi";
import { DEFAULT_SETTINGS, type EditableNote, type Note, type Settings } from "@/lib/types";
import Controls from "./Controls";
import styles from "./MelodyToMidi.module.css";
import OnboardingHint from "./OnboardingHint";
import PianoRoll from "./PianoRoll";
import SettingsPanel from "./SettingsPanel";
import Tuner from "./Tuner";

/** Top-level client orchestrator: wires the audio engine, playback, wake
 * lock, and settings state together and lays out the tuner / controls /
 * piano roll. */
export default function MelodyToMidi() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editedNotes, setEditedNotes] = useState<EditableNote[] | null>(null);
  const nextIdRef = useRef(0);

  const engine = useAudioEngine(settings);
  const playback = usePlayback();
  useWakeLock(engine.recording);

  // Once recording stops (or is cleared), snapshot the finalized notes into
  // an editable, id-tagged copy. Edits made via the piano roll live only in
  // this local copy; the engine's own `notes` stays the raw capture record.
  useEffect(() => {
    if (engine.recording) return;
    setEditedNotes(engine.notes.map((n) => ({ ...n, id: nextIdRef.current++ })));
  }, [engine.recording, engine.notes]);

  const cleanNotes: Note[] = (editedNotes ?? [])
    .filter((n) => !n.live)
    .map((n) => ({ midi: n.midi, start: n.start, duration: n.duration }));

  const savedCount = cleanNotes.length;

  const rollNotes: EditableNote[] = engine.recording
    ? engine.notes.map((n, i) => ({ ...n, id: i }))
    : (editedNotes ?? []);

  const playheadMs = engine.recording
    ? engine.elapsedMs
    : playback.playing
      ? playback.currentTimeMs
      : null;

  const handleStartRecording = useCallback(() => {
    // Fire-and-forget: startRecording awaits getUserMedia internally when
    // the mic isn't already on, but must be invoked synchronously from this
    // click handler so the browser treats it as a user gesture.
    void engine.startRecording();
  }, [engine]);

  const handlePlayPreview = useCallback(() => {
    playback.play(cleanNotes);
  }, [cleanNotes, playback]);

  const handleDownload = useCallback(() => {
    if (!cleanNotes.length) return;
    const bytes = buildMidi(cleanNotes, settings.bpm);
    const blob = new Blob([bytes as BlobPart], { type: "audio/midi" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = midiFilename(settings.bpm);
    a.click();
    URL.revokeObjectURL(url);
  }, [cleanNotes, settings.bpm]);

  const handleClear = useCallback(() => {
    engine.clearAll();
  }, [engine]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.eyebrow}>voz · silbido · instrumento</div>
        <h1 className={styles.title}>Melodía → MIDI</h1>
      </header>

      <OnboardingHint />

      <Tuner live={engine.live} listening={engine.listening} />

      <Controls
        listening={engine.listening}
        recording={engine.recording}
        playing={playback.playing}
        savedCount={savedCount}
        elapsedMs={engine.elapsedMs}
        onEnableMic={() => void engine.startMic()}
        onStartRecording={handleStartRecording}
        onStopRecording={engine.stopRecording}
        onPlayPreview={handlePlayPreview}
        onStopPreview={playback.stop}
        onDownload={handleDownload}
        onClear={handleClear}
        onToggleSettings={() => setSettingsOpen((v) => !v)}
        settingsOpen={settingsOpen}
      />

      {engine.error && <div className={styles.error}>{engine.error}</div>}

      {settingsOpen && <SettingsPanel settings={settings} onChange={setSettings} />}

      <PianoRoll
        notes={rollNotes}
        editable={!engine.recording}
        bpm={settings.bpm}
        playheadMs={playheadMs}
        onNotesChange={setEditedNotes}
      />

      <p className={styles.footer}>
        Canta, silba o toca un instrumento monofónico cerca del micrófono. Las notas se segmentan
        automáticamente — una pausa breve o un cambio de tono empieza una nota nueva. El archivo
        se exporta a {settings.bpm} BPM con duraciones en tiempo real.
      </p>
    </div>
  );
}
