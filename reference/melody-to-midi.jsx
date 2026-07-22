import { useState, useRef, useEffect, useCallback } from "react";

// ---------- Pitch detection (autocorrelation, ACF2+) ----------
function autoCorrelate(buf, sampleRate) {
  let SIZE = buf.length;
  let rms = 0;
  for (let i = 0; i < SIZE; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / SIZE);
  if (rms < 0.008) return -1; // too quiet

  let r1 = 0, r2 = SIZE - 1;
  const thres = 0.2;
  for (let i = 0; i < SIZE / 2; i++) if (Math.abs(buf[i]) < thres) { r1 = i; break; }
  for (let i = 1; i < SIZE / 2; i++) if (Math.abs(buf[SIZE - i]) < thres) { r2 = SIZE - i; break; }
  buf = buf.slice(r1, r2);
  SIZE = buf.length;
  if (SIZE < 32) return -1;

  const c = new Array(SIZE).fill(0);
  for (let i = 0; i < SIZE; i++)
    for (let j = 0; j < SIZE - i; j++)
      c[i] += buf[j] * buf[j + i];

  let d = 0;
  while (d < SIZE - 1 && c[d] > c[d + 1]) d++;
  let maxval = -1, maxpos = -1;
  for (let i = d; i < SIZE; i++) {
    if (c[i] > maxval) { maxval = c[i]; maxpos = i; }
  }
  let T0 = maxpos;
  if (T0 <= 0) return -1;

  const x1 = c[T0 - 1], x2 = c[T0], x3 = c[T0 + 1] ?? x2;
  const a = (x1 + x3 - 2 * x2) / 2;
  const b = (x3 - x1) / 2;
  if (a) T0 = T0 - b / (2 * a);

  const freq = sampleRate / T0;
  if (freq < 55 || freq > 1800) return -1;
  return freq;
}

const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
function freqToMidiFloat(f) { return 69 + 12 * Math.log2(f / 440); }
function midiToName(m) { return NOTE_NAMES[m % 12] + (Math.floor(m / 12) - 1); }

// ---------- MIDI file builder (SMF format 0) ----------
function buildMidi(notes) {
  const TPQ = 480; // ticks per quarter
  const TEMPO = 500000; // 120 bpm, µs per quarter
  const msToTicks = (ms) => Math.round((ms * TPQ) / (TEMPO / 1000));

  const vlq = (n) => {
    const bytes = [n & 0x7f];
    n >>= 7;
    while (n > 0) { bytes.unshift((n & 0x7f) | 0x80); n >>= 7; }
    return bytes;
  };

  // Build absolute-time event list
  const events = [];
  notes.forEach((n) => {
    events.push({ t: msToTicks(n.start), data: [0x90, n.midi, 96] });
    events.push({ t: msToTicks(n.start + n.duration), data: [0x80, n.midi, 0] });
  });
  events.sort((a, b) => a.t - b.t);

  const track = [];
  // tempo meta event
  track.push(0x00, 0xff, 0x51, 0x03, (TEMPO >> 16) & 0xff, (TEMPO >> 8) & 0xff, TEMPO & 0xff);
  let last = 0;
  events.forEach((ev) => {
    track.push(...vlq(ev.t - last), ...ev.data);
    last = ev.t;
  });
  track.push(0x00, 0xff, 0x2f, 0x00); // end of track

  const u32 = (n) => [(n >> 24) & 0xff, (n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff];
  const u16 = (n) => [(n >> 8) & 0xff, n & 0xff];
  const bytes = [
    0x4d, 0x54, 0x68, 0x64, ...u32(6), ...u16(0), ...u16(1), ...u16(TPQ),
    0x4d, 0x54, 0x72, 0x6b, ...u32(track.length), ...track,
  ];
  return new Uint8Array(bytes);
}

// ---------- Component ----------
export default function MelodyToMidi() {
  const [listening, setListening] = useState(false);
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState("");
  const [live, setLive] = useState(null); // {name, cents, freq}
  const [notes, setNotes] = useState([]);
  const [playing, setPlaying] = useState(false);

  const audioRef = useRef(null); // {ctx, analyser, stream, raf}
  const bufRef = useRef(null);
  const recRef = useRef({ recording: false, startTime: 0, current: null, pending: null, pendingCount: 0, silence: 0, notes: [] });
  const canvasRef = useRef(null);
  const playbackRef = useRef({ ctx: null, timer: null });

  const stopAll = useCallback(() => {
    const a = audioRef.current;
    if (a) {
      cancelAnimationFrame(a.raf);
      a.stream.getTracks().forEach((t) => t.stop());
      a.ctx.close();
      audioRef.current = null;
    }
    setListening(false);
    setRecording(false);
    setLive(null);
  }, []);

  useEffect(() => () => stopAll(), [stopAll]);

  const closeCurrent = (now) => {
    const r = recRef.current;
    if (r.current) {
      const dur = now - r.current.start;
      if (dur >= 80) r.notes.push({ midi: r.current.midi, start: r.current.start - r.startTime, duration: dur });
      r.current = null;
    }
  };

  const tick = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    a.analyser.getFloatTimeDomainData(bufRef.current);
    const freq = autoCorrelate(bufRef.current, a.ctx.sampleRate);
    const now = performance.now();
    const r = recRef.current;

    if (freq > 0) {
      const mf = freqToMidiFloat(freq);
      const midi = Math.round(mf);
      const cents = Math.round((mf - midi) * 100);
      setLive({ name: midiToName(midi), cents, freq: Math.round(freq) });

      if (r.recording) {
        r.silence = 0;
        if (!r.current) {
          r.current = { midi, start: now };
          r.pending = null; r.pendingCount = 0;
        } else if (midi !== r.current.midi) {
          if (r.pending === midi) r.pendingCount++;
          else { r.pending = midi; r.pendingCount = 1; }
          if (r.pendingCount >= 4) { // ~4 frames stable → new note
            closeCurrent(now);
            r.current = { midi, start: now };
            r.pending = null; r.pendingCount = 0;
          }
        } else {
          r.pending = null; r.pendingCount = 0;
        }
      }
    } else {
      setLive(null);
      if (r.recording && r.current) {
        r.silence++;
        if (r.silence >= 6) { closeCurrent(now); r.silence = 0; }
      }
    }

    if (r.recording) setNotes([...r.notes, ...(r.current ? [{ midi: r.current.midi, start: r.current.start - r.startTime, duration: now - r.current.start, live: true }] : [])]);
    a.raf = requestAnimationFrame(tick);
  }, []);

  const startMic = async () => {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      src.connect(analyser);
      bufRef.current = new Float32Array(analyser.fftSize);
      audioRef.current = { ctx, analyser, stream, raf: 0 };
      setListening(true);
      audioRef.current.raf = requestAnimationFrame(tick);
    } catch (e) {
      setError("Microphone access failed. Allow mic permission and try again.");
    }
  };

  const startRecording = async () => {
    if (!audioRef.current) await startMic();
    if (!audioRef.current) return;
    const r = recRef.current;
    r.recording = true;
    r.startTime = performance.now();
    r.current = null; r.pending = null; r.pendingCount = 0; r.silence = 0; r.notes = [];
    setNotes([]);
    setRecording(true);
  };

  const stopRecording = () => {
    const r = recRef.current;
    closeCurrent(performance.now());
    r.recording = false;
    setRecording(false);
    setNotes([...r.notes]);
  };

  const clearAll = () => {
    recRef.current.notes = [];
    setNotes([]);
  };

  const downloadMidi = () => {
    const clean = notes.filter((n) => !n.live);
    if (!clean.length) return;
    const bytes = buildMidi(clean);
    const blob = new Blob([bytes], { type: "audio/midi" });
    const url = URL.createObjectURL(blob);
    const aEl = document.createElement("a");
    aEl.href = url;
    aEl.download = "melody.mid";
    aEl.click();
    URL.revokeObjectURL(url);
  };

  const playPreview = () => {
    const clean = notes.filter((n) => !n.live);
    if (!clean.length || playing) return;
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    playbackRef.current.ctx = ctx;
    setPlaying(true);
    const t0 = ctx.currentTime + 0.05;
    let end = 0;
    clean.forEach((n) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = 440 * Math.pow(2, (n.midi - 69) / 12);
      const s = t0 + n.start / 1000;
      const e = s + n.duration / 1000;
      end = Math.max(end, e);
      g.gain.setValueAtTime(0, s);
      g.gain.linearRampToValueAtTime(0.25, s + 0.015);
      g.gain.setValueAtTime(0.25, Math.max(s + 0.015, e - 0.03));
      g.gain.linearRampToValueAtTime(0, e);
      osc.connect(g).connect(ctx.destination);
      osc.start(s); osc.stop(e + 0.05);
    });
    playbackRef.current.timer = setTimeout(() => {
      ctx.close();
      setPlaying(false);
    }, (end - ctx.currentTime) * 1000 + 200);
  };

  // ---------- Piano roll rendering ----------
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const dpr = window.devicePixelRatio || 1;
    const W = cv.clientWidth, H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    const g = cv.getContext("2d");
    g.scale(dpr, dpr);
    g.clearRect(0, 0, W, H);
    g.fillStyle = "#181209";
    g.fillRect(0, 0, W, H);

    if (!notes.length) {
      g.fillStyle = "#6E5F4C";
      g.font = "13px 'IBM Plex Mono', monospace";
      g.textAlign = "center";
      g.fillText("Captured notes appear here", W / 2, H / 2);
      return;
    }

    const midis = notes.map((n) => n.midi);
    const lo = Math.min(...midis) - 2, hi = Math.max(...midis) + 2;
    const totalMs = Math.max(2000, ...notes.map((n) => n.start + n.duration));
    const rowH = H / (hi - lo + 1);

    // horizontal guides on C notes
    for (let m = lo; m <= hi; m++) {
      if (m % 12 === 0) {
        const y = H - (m - lo + 1) * rowH;
        g.strokeStyle = "#2A2114";
        g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
        g.fillStyle = "#6E5F4C";
        g.font = "10px 'IBM Plex Mono', monospace";
        g.textAlign = "left";
        g.fillText(midiToName(m), 4, y - 3);
      }
    }

    notes.forEach((n) => {
      const x = (n.start / totalMs) * W;
      const w = Math.max(3, (n.duration / totalMs) * W);
      const y = H - (n.midi - lo + 1) * rowH;
      g.fillStyle = n.live ? "#FFD79A" : "#F5A83C";
      g.beginPath();
      g.roundRect(x, y + 1, w, Math.max(3, rowH - 2), 2);
      g.fill();
    });
  }, [notes]);

  const cents = live?.cents ?? 0;
  const inTune = live && Math.abs(cents) <= 10;
  const savedCount = notes.filter((n) => !n.live).length;

  return (
    <div style={{
      minHeight: "100vh", background: "#14100C", color: "#EFE6D8",
      fontFamily: "'Space Grotesk', system-ui, sans-serif",
      display: "flex", flexDirection: "column", alignItems: "center", padding: "32px 16px",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&family=IBM+Plex+Mono:wght@400;600&display=swap');
        button { cursor: pointer; transition: filter .15s, transform .1s; }
        button:hover:not(:disabled) { filter: brightness(1.15); }
        button:active:not(:disabled) { transform: translateY(1px); }
        button:focus-visible { outline: 2px solid #F5A83C; outline-offset: 2px; }
        button:disabled { opacity: .35; cursor: default; }
        @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
      `}</style>

      <header style={{ textAlign: "center", marginBottom: 28 }}>
        <div style={{ fontSize: 11, letterSpacing: "0.25em", color: "#8A7A66", textTransform: "uppercase", fontFamily: "'IBM Plex Mono', monospace" }}>
          voice · whistle · instrument
        </div>
        <h1 style={{ fontSize: 30, fontWeight: 700, margin: "6px 0 0" }}>Melody → MIDI</h1>
      </header>

      {/* Tuner readout */}
      <div style={{
        background: "#201913", border: "1px solid #322718", borderRadius: 16,
        padding: "28px 40px", textAlign: "center", width: "min(420px, 100%)",
        boxShadow: "inset 0 2px 12px rgba(0,0,0,.5)",
      }}>
        <div style={{
          fontSize: 72, lineHeight: 1, fontFamily: "'IBM Plex Mono', monospace", fontWeight: 600,
          color: live ? (inTune ? "#B8D98A" : "#F5A83C") : "#4A3E2E",
          textShadow: live ? "0 0 24px rgba(245,168,60,.35)" : "none",
          minHeight: 72,
        }}>
          {live ? live.name : "· ·"}
        </div>
        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, color: "#8A7A66", marginTop: 6, minHeight: 18 }}>
          {live ? `${live.freq} Hz · ${cents > 0 ? "+" : ""}${cents}¢` : listening ? "listening…" : "mic off"}
        </div>
        {/* cents needle */}
        <div style={{ position: "relative", height: 6, background: "#2A2114", borderRadius: 3, marginTop: 16 }}>
          <div style={{ position: "absolute", left: "50%", top: -3, width: 2, height: 12, background: "#6E5F4C" }} />
          {live && (
            <div style={{
              position: "absolute", top: -4,
              left: `calc(50% + ${(cents / 50) * 50}% - 4px)`,
              width: 8, height: 14, borderRadius: 3,
              background: inTune ? "#B8D98A" : "#F5A83C",
            }} />
          )}
        </div>
      </div>

      {/* Controls */}
      <div style={{ display: "flex", gap: 10, marginTop: 24, flexWrap: "wrap", justifyContent: "center" }}>
        {!listening && (
          <Btn onClick={startMic} primary>Enable microphone</Btn>
        )}
        {listening && !recording && (
          <Btn onClick={startRecording} primary>● Record melody</Btn>
        )}
        {recording && (
          <Btn onClick={stopRecording} danger>■ Stop</Btn>
        )}
        <Btn onClick={playPreview} disabled={!savedCount || recording || playing}>{playing ? "Playing…" : "▶ Preview"}</Btn>
        <Btn onClick={downloadMidi} disabled={!savedCount || recording}>↓ Download .mid</Btn>
        <Btn onClick={clearAll} disabled={!savedCount || recording}>Clear</Btn>
      </div>

      {error && <div style={{ color: "#E07856", marginTop: 14, fontSize: 14 }}>{error}</div>}

      {/* Piano roll */}
      <div style={{ width: "min(680px, 100%)", marginTop: 28 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: "#8A7A66", marginBottom: 6 }}>
          <span>PIANO ROLL</span>
          <span>{savedCount} note{savedCount === 1 ? "" : "s"} captured</span>
        </div>
        <canvas ref={canvasRef} style={{ width: "100%", height: 200, borderRadius: 12, border: "1px solid #322718", display: "block" }} />
      </div>

      <p style={{ maxWidth: 560, fontSize: 13, color: "#8A7A66", textAlign: "center", marginTop: 24, lineHeight: 1.6 }}>
        Sing, whistle, or play a monophonic instrument close to the mic. Notes are segmented
        automatically — a brief pause or pitch change starts a new note. The file exports at 120 BPM
        with real-time durations.
      </p>
    </div>
  );
}

function Btn({ children, onClick, disabled, primary, danger }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: "10px 18px", borderRadius: 10, fontSize: 14, fontWeight: 500,
        fontFamily: "'Space Grotesk', system-ui, sans-serif",
        border: "1px solid " + (primary ? "#F5A83C" : danger ? "#E07856" : "#3A2F1E"),
        background: primary ? "#F5A83C" : danger ? "#E07856" : "#201913",
        color: primary || danger ? "#14100C" : "#EFE6D8",
      }}
    >
      {children}
    </button>
  );
}
