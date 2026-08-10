import { useState, useRef, useCallback, useMemo } from "react";

// ============================================================
// DATOS — cada acorde: semitonos + intervalos con nombre en español
// ============================================================
const CATS = {
  triadas:  { label: "Tríadas",              color: "#E3B341" },
  sus:      { label: "Suspendidos y potencia", color: "#7BC49A" },
  septimas: { label: "Séptimas",             color: "#7A9BD8" },
  ext:      { label: "Extendidos",           color: "#C879B8" },
};

// iv: [semitonos, abreviatura, nombre completo]
const CHORDS = [
  { id:"maj", cat:"triadas", name:"Mayor", suf:"",
    iv:[[0,"F","Fundamental"],[4,"3M","Tercera mayor"],[7,"5J","Quinta justa"]],
    formula:"1 · 3 · 5",
    desc:"La tercera mayor (4 semitonos) aporta la luz; la quinta justa (7) da la estabilidad. Es el acorde 'feliz' por defecto de la música occidental.",
    mood:"Alegre, estable, resuelto", hear:"Casi todo el pop y el folclore" },
  { id:"min", cat:"triadas", name:"Menor", suf:"m",
    iv:[[0,"F","Fundamental"],[3,"3m","Tercera menor"],[7,"5J","Quinta justa"]],
    formula:"1 · ♭3 · 5",
    desc:"Baja la tercera UN solo semitono y todo el ánimo se oscurece. La quinta sigue firme: es triste, pero estable.",
    mood:"Triste, serio, íntimo", hear:"Baladas, boleros, casi todo lo melancólico" },
  { id:"dim", cat:"triadas", name:"Disminuido", suf:"dim",
    iv:[[0,"F","Fundamental"],[3,"3m","Tercera menor"],[6,"5♭","Quinta disminuida"]],
    formula:"1 · ♭3 · ♭5",
    desc:"Tercera menor + quinta disminuida (el trítono): dos tensiones apiladas. No quiere quedarse quieto — pide resolver al siguiente acorde.",
    mood:"Tenso, inquieto, de suspenso", hear:"Cine de terror · transiciones en jazz" },
  { id:"aug", cat:"triadas", name:"Aumentado", suf:"aum",
    iv:[[0,"F","Fundamental"],[4,"3M","Tercera mayor"],[8,"5♯","Quinta aumentada"]],
    formula:"1 · 3 · ♯5",
    desc:"Dos terceras mayores idénticas: un acorde perfectamente simétrico. Sin gravedad, flota — el oído no sabe cuál nota es la fundamental.",
    mood:"Misterioso, onírico, irreal", hear:"Escenas de sueño · principios de canción del Beatles-era" },
  { id:"sus2", cat:"sus", name:"Suspendido 2", suf:"sus2",
    iv:[[0,"F","Fundamental"],[2,"2M","Segunda mayor"],[7,"5J","Quinta justa"]],
    formula:"1 · 2 · 5",
    desc:"La segunda reemplaza a la tercera: sin tercera no hay 'mayor' ni 'menor' — el acorde queda abierto, sin decidir su ánimo.",
    mood:"Abierto, aireado, neutro", hear:"Intros de rock y pop (piensa en campanas)" },
  { id:"sus4", cat:"sus", name:"Suspendido 4", suf:"sus4",
    iv:[[0,"F","Fundamental"],[5,"4J","Cuarta justa"],[7,"5J","Quinta justa"]],
    formula:"1 · 4 · 5",
    desc:"La cuarta 'suspende' a la tercera y crea la sensación de estar a punto de caer en ella. Tócalo y luego toca el mayor: sentirás el alivio.",
    mood:"En suspenso, expectante", hear:"Himnos de estadio · el clásico sus4→mayor" },
  { id:"p5", cat:"sus", name:"Quinta (power chord)", suf:"5",
    iv:[[0,"F","Fundamental"],[7,"5J","Quinta justa"]],
    formula:"1 · 5",
    desc:"Solo fundamental y quinta: sin tercera no hay emoción 'mayor/menor' — queda pura potencia. Con distorsión suena enorme, por eso es EL acorde del rock.",
    mood:"Potente, neutro, macizo", hear:"Todo el rock y el metal" },
  { id:"maj7", cat:"septimas", name:"Séptima mayor", suf:"maj7",
    iv:[[0,"F","Fundamental"],[4,"3M","Tercera mayor"],[7,"5J","Quinta justa"],[11,"7M","Séptima mayor"]],
    formula:"1 · 3 · 5 · 7",
    desc:"Tríada mayor + una séptima a solo un semitono de la octava: ese roce suave es su elegancia. Alegría sofisticada.",
    mood:"Soñador, elegante, nocturno", hear:"Neo-soul · bossa nova · lo-fi" },
  { id:"dom7", cat:"septimas", name:"Séptima dominante", suf:"7",
    iv:[[0,"F","Fundamental"],[4,"3M","Tercera mayor"],[7,"5J","Quinta justa"],[10,"7m","Séptima menor"]],
    formula:"1 · 3 · 5 · ♭7",
    desc:"Dentro esconde un trítono (entre la 3 y la ♭7) que EMPUJA hacia el siguiente acorde. Es el motor del blues y de cada final de frase clásico.",
    mood:"Inquieto con groove; quiere moverse", hear:"Blues entero · el V7 de toda cadencia" },
  { id:"m7", cat:"septimas", name:"Menor séptima", suf:"m7",
    iv:[[0,"F","Fundamental"],[3,"3m","Tercera menor"],[7,"5J","Quinta justa"],[10,"7m","Séptima menor"]],
    formula:"1 · ♭3 · 5 · ♭7",
    desc:"El menor pero con los bordes redondeados: la séptima menor suaviza la tristeza y la vuelve cálida.",
    mood:"Melancolía suave, relajada", hear:"R&B · jazz · lo-fi hip hop" },
  { id:"m7b5", cat:"septimas", name:"Semidisminuido", suf:"m7♭5",
    iv:[[0,"F","Fundamental"],[3,"3m","Tercera menor"],[6,"5♭","Quinta disminuida"],[10,"7m","Séptima menor"]],
    formula:"1 · ♭3 · ♭5 · ♭7",
    desc:"Un disminuido con séptima menor: tenso pero no agresivo. En el jazz es la antesala dramática antes de resolver en menor (el ii de la cadencia menor).",
    mood:"Dramático, de antesala", hear:"Jazz en tonalidad menor · tango" },
  { id:"dim7", cat:"septimas", name:"Disminuido séptima", suf:"dim7",
    iv:[[0,"F","Fundamental"],[3,"3m","Tercera menor"],[6,"5♭","Quinta disminuida"],[9,"7dis","Séptima disminuida"]],
    formula:"1 · ♭3 · ♭5 · ♭♭7",
    desc:"Tres terceras menores exactas: simetría total. Cualquiera de sus cuatro notas puede actuar de fundamental, así que puede resolver hacia cuatro lugares distintos. El comodín del suspenso.",
    mood:"Máxima tensión, vértigo", hear:"Cine mudo (¡la villana en las vías!) · Bach" },
  { id:"mMaj7", cat:"septimas", name:"Menor con séptima mayor", suf:"m(maj7)",
    iv:[[0,"F","Fundamental"],[3,"3m","Tercera menor"],[7,"5J","Quinta justa"],[11,"7M","Séptima mayor"]],
    formula:"1 · ♭3 · 5 · 7",
    desc:"Base triste, séptima luminosa: bello e inquietante a la vez. La contradicción es el punto.",
    mood:"Inquietante, cinematográfico", hear:"James Bond · cine de espías y suspenso" },
  { id:"six", cat:"ext", name:"Sexta", suf:"6",
    iv:[[0,"F","Fundamental"],[4,"3M","Tercera mayor"],[7,"5J","Quinta justa"],[9,"6M","Sexta mayor"]],
    formula:"1 · 3 · 5 · 6",
    desc:"Mayor + sexta: dulce y conclusivo sin la seriedad del maj7. El acorde final favorito del swing.",
    mood:"Dulce, vintage, conclusivo", hear:"Jazz clásico · finales 'felices para siempre'" },
  { id:"m6", cat:"ext", name:"Menor sexta", suf:"m6",
    iv:[[0,"F","Fundamental"],[3,"3m","Tercera menor"],[7,"5J","Quinta justa"],[9,"6M","Sexta mayor"]],
    formula:"1 · ♭3 · 5 · 6",
    desc:"Menor con una sexta MAYOR dentro: tristeza con un destello de esperanza (y un trítono escondido entre ♭3 y 6).",
    mood:"Agridulce, noir", hear:"Tango · cine negro · bossa" },
  { id:"add9", cat:"ext", name:"Add 9", suf:"add9",
    iv:[[0,"F","Fundamental"],[4,"3M","Tercera mayor"],[7,"5J","Quinta justa"],[14,"9M","Novena mayor"]],
    formula:"1 · 3 · 5 · 9",
    desc:"Un mayor con la novena añadida (la segunda, una octava arriba): brillo extra sin tensión de séptima. Amplitud instantánea.",
    mood:"Luminoso, amplio, moderno", hear:"Baladas pop de piano · indie" },
  { id:"nine", cat:"ext", name:"Novena", suf:"9",
    iv:[[0,"F","Fundamental"],[4,"3M","Tercera mayor"],[7,"5J","Quinta justa"],[10,"7m","Séptima menor"],[14,"9M","Novena mayor"]],
    formula:"1 · 3 · 5 · ♭7 · 9",
    desc:"Una dominante con novena: el empuje del 7 más color funk. Cinco notas y todas trabajando.",
    mood:"Funky, sabroso", hear:"Funk · James Brown vive aquí" },
  { id:"maj9", cat:"ext", name:"Séptima mayor con novena", suf:"maj9",
    iv:[[0,"F","Fundamental"],[4,"3M","Tercera mayor"],[7,"5J","Quinta justa"],[11,"7M","Séptima mayor"],[14,"9M","Novena mayor"]],
    formula:"1 · 3 · 5 · 7 · 9",
    desc:"El maj7 con un piso más de terciopelo. Cuanto más apilas terceras, más 'atmósfera' y menos 'declaración'.",
    mood:"Etéreo, de ensueño total", hear:"Neo-soul · R&B alternativo" },
  { id:"m9", cat:"ext", name:"Menor novena", suf:"m9",
    iv:[[0,"F","Fundamental"],[3,"3m","Tercera menor"],[7,"5J","Quinta justa"],[10,"7m","Séptima menor"],[14,"9M","Novena mayor"]],
    formula:"1 · ♭3 · 5 · ♭7 · 9",
    desc:"El m7 con la novena encima: melancolía de lujo. Probablemente el acorde más 'lo-fi' que existe.",
    mood:"Nostálgico, aterciopelado", hear:"Lo-fi · neo-soul · D'Angelo" },
  { id:"thirteen", cat:"ext", name:"Trecena", suf:"13",
    iv:[[0,"F","Fundamental"],[4,"3M","Tercera mayor"],[7,"5J","Quinta justa"],[10,"7m","Séptima menor"],[14,"9M","Novena mayor"],[21,"13M","Trecena mayor"]],
    formula:"1 · 3 · 5 · ♭7 · 9 · 13",
    desc:"La torre de terceras casi completa. En la práctica el pianista omite notas (la 5, a veces la fundamental) — lo que importa es el color de la cima.",
    mood:"Rico, jazzero, final de fiesta", hear:"Big band · el último acorde de un estándar" },
];

const NOTAS = ["Do","Do♯","Re","Re♯","Mi","Fa","Fa♯","Sol","Sol♯","La","La♯","Si"];
const midiFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);

// ============================================================
// AUDIO
// ============================================================
function useAudio() {
  const ctxRef = useRef(null);
  const ensure = () => {
    if (!ctxRef.current) ctxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    if (ctxRef.current.state === "suspended") ctxRef.current.resume();
    return ctxRef.current;
  };
  return useCallback((freq, { when = 0, dur = 0.9, gain = 0.4 } = {}) => {
    const ctx = ensure();
    const t = ctx.currentTime + when;
    const master = ctx.createGain();
    master.connect(ctx.destination);
    master.gain.setValueAtTime(0, t);
    master.gain.linearRampToValueAtTime(gain, t + 0.015);
    master.gain.exponentialRampToValueAtTime(0.001, t + dur);
    [[1, 1], [2, 0.3], [3, 0.12], [1.004, 0.45]].forEach(([r, a]) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = freq * r;
      g.gain.value = a * 0.38;
      o.connect(g).connect(master);
      o.start(t);
      o.stop(t + dur + 0.1);
    });
  }, []);
}

// ============================================================
// TECLADO — 2 octavas, tónica siempre a la izquierda
// ============================================================
function Teclado({ chord, color, playKey, activeSemi }) {
  const NSEMIS = 25; // 2 octavas + tónica superior
  const isBlack = (s) => [1, 3, 6, 8, 10].includes(s % 12);
  const whites = [];
  for (let s = 0; s < NSEMIS; s++) if (!isBlack(s)) whites.push(s);
  const WW = 34, WH = 132, BW = 21, BH = 82;
  const whiteX = {};
  whites.forEach((s, i) => (whiteX[s] = i * WW));
  const blackXOf = (s) => {
    // negra entre la blanca anterior y la siguiente
    let prev = s - 1;
    while (isBlack(prev)) prev--;
    return whiteX[prev] + WW - BW / 2;
  };
  const mark = (s) => chord.iv.find(([semi]) => semi === s);
  const W = whites.length * WW;
  return (
    <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
      <svg viewBox={`0 0 ${W + 2} ${WH + 8}`} style={{ minWidth: 480, width: "100%", display: "block" }}>
        {whites.map((s) => {
          const m = mark(s);
          const active = activeSemi === s;
          return (
            <g key={s} onClick={() => playKey(s)} style={{ cursor: "pointer" }}>
              <rect x={whiteX[s]} y={0} width={WW - 2} height={WH} rx="4"
                fill={m ? (active ? color : "#EDE8DF") : "#474E5D"}
                stroke="#14161C" strokeWidth="1.5" opacity={m ? 1 : 0.55} />
              {m && (
                <>
                  <circle cx={whiteX[s] + WW / 2 - 1} cy={WH - 20} r="11"
                    fill={m[0] % 12 === 0 ? color : "#14161C"} opacity="0.92" />
                  <text x={whiteX[s] + WW / 2 - 1} y={WH - 16} textAnchor="middle" fontSize="9.5" fontWeight="700"
                    fill={m[0] % 12 === 0 ? "#14161C" : "#EDE8DF"} fontFamily="'JetBrains Mono', monospace">{m[1]}</text>
                </>
              )}
            </g>
          );
        })}
        {Array.from({ length: NSEMIS }, (_, s) => s).filter(isBlack).map((s) => {
          const m = mark(s);
          const active = activeSemi === s;
          return (
            <g key={s} onClick={() => playKey(s)} style={{ cursor: "pointer" }}>
              <rect x={blackXOf(s)} y={0} width={BW} height={BH} rx="3"
                fill={m ? (active ? color : "#2A2F3C") : "#1A1D26"}
                stroke="#14161C" strokeWidth="1.5" opacity={m ? 1 : 0.8} />
              {m && (
                <>
                  <circle cx={blackXOf(s) + BW / 2} cy={BH - 14} r="9.5" fill={color} opacity="0.92" />
                  <text x={blackXOf(s) + BW / 2} y={BH - 10.5} textAnchor="middle" fontSize="8.5" fontWeight="700"
                    fill="#14161C" fontFamily="'JetBrains Mono', monospace">{m[1]}</text>
                </>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// ============================================================
// APP
// ============================================================
export default function ConstructorAcordes() {
  const [rootPc, setRootPc] = useState(0); // Do
  const [chordId, setChordId] = useState("maj");
  const [activeSemi, setActiveSemi] = useState(-1);
  const [introOpen, setIntroOpen] = useState(false);
  const play = useAudio();
  const timers = useRef([]);

  const chord = useMemo(() => CHORDS.find((c) => c.id === chordId), [chordId]);
  const cat = CATS[chord.cat];
  const baseMidi = 48 + rootPc; // Do3 + fundamental elegida
  const freqOf = (semi) => midiFreq(baseMidi + semi);
  const flash = (semi, delay = 0) => {
    timers.current.push(setTimeout(() => setActiveSemi(semi), delay));
  };
  const clearFlash = (delay) => timers.current.push(setTimeout(() => setActiveSemi(-1), delay));

  const tocarAcorde = () => {
    chord.iv.forEach(([s], i) => play(freqOf(s), { when: i * 0.015, dur: 1.6, gain: 0.32 }));
    setActiveSemi(-2); // sin resaltar una sola
  };
  const tocarArpegio = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    chord.iv.forEach(([s], i) => {
      play(freqOf(s), { when: i * 0.3, dur: 1.0 });
      flash(s, i * 300);
    });
    clearFlash(chord.iv.length * 300 + 400);
  };
  const tocarIntervalo = (semi) => {
    play(freqOf(0), { dur: 1.0 });
    play(freqOf(semi), { when: 0.05, dur: 1.0 });
    flash(semi, 0);
    clearFlash(700);
  };
  const playKey = (semi) => {
    play(freqOf(semi), { dur: 0.8 });
    flash(semi, 0);
    clearFlash(500);
  };

  const MONO = { fontFamily: "'JetBrains Mono', monospace" };
  const chip = (on, c) => ({
    padding: "6px 13px", borderRadius: 999, fontSize: 13, cursor: "pointer", border: `1px solid ${on ? c : "#3A4050"}`,
    background: on ? c : "transparent", color: on ? "#14161C" : "#C9CDD9", ...MONO, fontWeight: on ? 700 : 400,
  });
  const btn = (primary, c = "#EDE8DF") => ({
    padding: "9px 16px", borderRadius: 10, fontSize: 13.5, cursor: "pointer", ...MONO,
    border: `1px solid ${primary ? c : "#3A4050"}`, background: primary ? c : "#1D212B", color: primary ? "#14161C" : "#EDE8DF", fontWeight: primary ? 700 : 400,
  });

  const nombreCompleto = NOTAS[rootPc] + (chord.suf ? " " + chord.suf : " mayor").replace(" mayor", chord.id === "maj" ? " mayor" : " " + chord.suf);

  return (
    <div style={{ minHeight: "100vh", background: "#14161C", color: "#EDE8DF", fontFamily: "'Newsreader', Georgia, serif", paddingBottom: 60 }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,700;1,6..72,400&family=JetBrains+Mono:wght@400;700&display=swap');
        * { box-sizing: border-box; }
        button:hover:not(:disabled) { filter: brightness(1.15); }
        ::-webkit-scrollbar { height: 8px; } ::-webkit-scrollbar-thumb { background:#3A4050; border-radius:4px; }
      `}</style>

      <header style={{ padding: "34px 20px 8px", textAlign: "center" }}>
        <div style={{ ...MONO, fontSize: 11, letterSpacing: "0.3em", color: "#8B8FA0" }}>LOS ACORDES SON INTERVALOS APILADOS</div>
        <h1 style={{ fontSize: "clamp(30px, 6vw, 44px)", margin: "8px 0 2px", fontWeight: 700 }}>Constructor de Acordes</h1>
        <p style={{ color: "#8B8FA0", fontSize: 15, margin: 0, fontStyle: "italic" }}>ve cada acorde en el teclado · entiende sus intervalos · escúchalos por separado</p>
      </header>

      {/* Intro: ¿qué es un intervalo? */}
      <div style={{ maxWidth: 760, margin: "18px auto 0", padding: "0 16px" }}>
        <button onClick={() => setIntroOpen(!introOpen)} style={{ ...btn(false), width: "100%", textAlign: "left" }}>
          {introOpen ? "▾" : "▸"} ¿Qué es un intervalo? (30 segundos)
        </button>
        {introOpen && (
          <div style={{ background: "#1D212B", border: "1px solid #2A2F3C", borderRadius: 12, padding: 18, marginTop: 8 }}>
            <p style={{ fontSize: 14.5, lineHeight: 1.7, margin: 0, color: "#C9CDD9" }}>
              Un <strong>intervalo</strong> es la distancia entre dos notas, medida en <strong>semitonos</strong> (teclas vecinas del piano).
              Un acorde no es más que 2, 3 o más intervalos sonando a la vez sobre una nota base — la <strong>fundamental</strong>.
              La tercera decide el ánimo (mayor = luz, menor = sombra), la quinta da estabilidad, y las séptimas y novenas añaden color y tensión.
              Por eso este constructor te deja escuchar <em>cada intervalo por separado</em>: ahí es donde el oído aprende.
            </p>
          </div>
        )}
      </div>

      <div style={{ maxWidth: 860, margin: "22px auto 0", padding: "0 16px" }}>
        {/* Selector de fundamental */}
        <p style={{ ...MONO, fontSize: 11, color: "#8B8FA0", letterSpacing: "0.2em", textAlign: "center", margin: "0 0 8px" }}>ELIGE LA FUNDAMENTAL</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center", marginBottom: 18 }}>
          {NOTAS.map((n, pc) => (
            <button key={n} onClick={() => setRootPc(pc)} style={chip(rootPc === pc, "#EDE8DF")}>{n}</button>
          ))}
        </div>

        {/* Selector de acorde por familia */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 20 }}>
          {Object.entries(CATS).map(([cid, c]) => (
            <div key={cid} style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", justifyContent: "center" }}>
              <span style={{ ...MONO, fontSize: 10.5, color: c.color, letterSpacing: "0.15em", minWidth: 90, textAlign: "right" }}>{c.label.toUpperCase()}</span>
              {CHORDS.filter((ch) => ch.cat === cid).map((ch) => (
                <button key={ch.id} onClick={() => setChordId(ch.id)} style={chip(chordId === ch.id, c.color)}>{ch.name}</button>
              ))}
            </div>
          ))}
        </div>

        {/* Tarjeta principal */}
        <div style={{ background: "#1D212B", border: "1px solid #2A2F3C", borderTop: `4px solid ${cat.color}`, borderRadius: 16, padding: "22px 20px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 10, alignItems: "baseline" }}>
            <div>
              <span style={{ ...MONO, fontSize: 11, color: cat.color, letterSpacing: "0.2em" }}>{cat.label.toUpperCase()}</span>
              <h2 style={{ margin: "4px 0 0", fontSize: 27 }}>
                {NOTAS[rootPc]}{chord.suf && <span style={{ color: cat.color }}> {chord.suf}</span>} — {chord.name}
              </h2>
            </div>
            <div style={{ ...MONO, fontSize: 14, color: cat.color, fontWeight: 700 }}>{chord.formula}</div>
          </div>

          <p style={{ fontSize: 15, lineHeight: 1.75, color: "#C9CDD9", margin: "14px 0 4px" }}>{chord.desc}</p>
          <p style={{ fontSize: 14.5, margin: "6px 0 0" }}>
            <em style={{ color: cat.color }}>{chord.mood}</em>
            <span style={{ color: "#8B8FA0" }}> — escúchalo en: {chord.hear}</span>
          </p>

          <div style={{ margin: "20px 0 6px" }}>
            <Teclado chord={chord} color={cat.color} playKey={playKey} activeSemi={activeSemi} />
          </div>
          <p style={{ fontSize: 11.5, color: "#8B8FA0", textAlign: "center", margin: "4px 0 0" }}>
            Dos octavas desde {NOTAS[rootPc]}. Toca cualquier tecla iluminada — las etiquetas indican el intervalo.
          </p>

          {/* Controles */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 9, justifyContent: "center", margin: "18px 0 4px" }}>
            <button onClick={tocarAcorde} style={btn(true, cat.color)}>▶ Tocar acorde</button>
            <button onClick={tocarArpegio} style={btn(true, cat.color)}>♪ Arpegio</button>
          </div>

          {/* Desglose de intervalos */}
          <div style={{ marginTop: 18 }}>
            <p style={{ ...MONO, fontSize: 11, color: "#8B8FA0", letterSpacing: "0.2em", margin: "0 0 8px" }}>ANATOMÍA — CADA INTERVALO CONTRA LA FUNDAMENTAL</p>
            {chord.iv.map(([semi, abbr, nombre]) => (
              <div key={semi} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 10px", borderBottom: "1px solid #2A2F3C" }}>
                <span style={{ ...MONO, fontSize: 12, fontWeight: 700, color: "#14161C", background: cat.color, borderRadius: 7, padding: "3px 8px", minWidth: 44, textAlign: "center" }}>{abbr}</span>
                <span style={{ flex: 1, fontSize: 14.5, color: "#EDE8DF" }}>
                  {nombre}
                  <span style={{ ...MONO, color: "#8B8FA0", fontSize: 12 }}> · {semi} semitono{semi === 1 ? "" : "s"} · {NOTAS[(rootPc + semi) % 12]}</span>
                </span>
                {semi > 0 && (
                  <button onClick={() => tocarIntervalo(semi)} style={btn(false)}>▶ Escuchar</button>
                )}
              </div>
            ))}
          </div>
        </div>

        <p style={{ fontSize: 12, color: "#5A5F70", textAlign: "center", marginTop: 18, lineHeight: 1.6 }}>
          Consejo: compara Mayor ↔ Menor (una sola tecla cambia), luego sus4 → Mayor (siente la resolución),
          y termina escuchando el trítono escondido dentro de la Séptima dominante.
        </p>
      </div>
    </div>
  );
}
