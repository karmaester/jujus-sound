import { useState, useRef, useEffect, useMemo, useCallback } from "react";

// ============================================================
// DATA — every scale is one record; audio + visuals derive from cents[]
// ============================================================
const FAMILIES = {
  western:   { label: "Western",    color: "#E3B341" },
  pentatonic:{ label: "Pentatonic", color: "#7BC49A" },
  blues:     { label: "Blues",      color: "#7A9BD8" },
  maqam:     { label: "Maqam",      color: "#D08770" },
  indian:    { label: "Indian",     color: "#C879B8" },
  eastasian: { label: "East Asian", color: "#6FC3C9" },
  gamelan:   { label: "Gamelan",    color: "#9DB25C" },
  other:     { label: "Crossroads", color: "#A48BE0" },
};

const SCALES = [
  { id:"major", name:"Major (Ionian)", family:"western", cents:[0,200,400,500,700,900,1100,1200],
    centsAuth:[0,204,386,498,702,884,1088,1200], authLabel:"Just intonation",
    labels:["1","2","3","4","5","6","7","8"], year:1547, region:"Europe", figures:"Glarean · Rameau",
    story:"Named Ionian by Glarean (1547), it became the default of Western tonality around 1700. Its just-intonation roots reach back to Greek theory.",
    teen:"The 'default setting' of Western music — if a song feels sunny and finished, it's probably this.",
    character:"Bright, resolved, stable — the sound of 'home'.", hear:"Ode to Joy · most pop songs" },
  { id:"nat-minor", name:"Natural Minor (Aeolian)", family:"western", cents:[0,200,300,500,700,800,1000,1200],
    labels:["1","2","♭3","4","5","♭6","♭7","8"], year:1547, region:"Europe", figures:"Glarean",
    story:"Identical to the Aeolian church mode, promoted to a full mode by Glarean in 1547 and fused into the major/minor system.",
    teen:"Take major, lower three notes, and suddenly everything feels rainy. Same ingredients, opposite mood.",
    character:"Sad, serious, introspective.", hear:"Losing My Religion · sad film scenes" },
  { id:"harm-minor", name:"Harmonic Minor", family:"western", cents:[0,200,300,500,700,800,1100,1200],
    labels:["1","2","♭3","4","5","♭6","7","8"], year:1722, region:"Europe", figures:"Rameau era",
    story:"Minor with a raised 7th so the dominant chord pulls home — the engine of classical minor-key harmony.",
    teen:"Minor, but with one note yanked up so it snaps back to home extra hard. Bonus: instant vampire-castle vibes.",
    character:"Dramatic; the wide gap between ♭6 and 7 sounds 'exotic' to Western ears.", hear:"Bach toccatas · neoclassical metal" },
  { id:"mel-minor", name:"Melodic Minor", family:"western", cents:[0,200,300,500,700,900,1100,1200],
    labels:["1","2","♭3","4","5","6","7","8"], year:1722, region:"Europe", figures:"—",
    story:"Raises 6 and 7 ascending to smooth the melody; jazz adopted the ascending form in both directions ('jazz minor').",
    teen:"Harmonic minor's awkward gap, smoothed out. Jazz musicians live here.",
    character:"Fluid minor with a bright top half.", hear:"Jazz improvisation staple" },
  { id:"dorian", name:"Dorian", family:"western", cents:[0,200,300,500,700,900,1000,1200],
    labels:["1","2","♭3","4","5","6","♭7","8"], year:1025, region:"Medieval Europe", figures:"Guido of Arezzo",
    story:"A pillar of the medieval chant system documented c. 1000; Renaissance theorists called its ethos grave and majestic.",
    teen:"Minor but weirdly hopeful — like sad music that's decided things will work out. Monks used it; so does Daft Punk.",
    character:"'Hopeful minor' — minor with a raised 6th.", hear:"Scarborough Fair · So What · Get Lucky" },
  { id:"phrygian", name:"Phrygian", family:"western", cents:[0,100,300,500,700,800,1000,1200],
    labels:["1","♭2","♭3","4","5","♭6","♭7","8"], year:1025, region:"Medieval Europe", figures:"Guido of Arezzo",
    story:"Church mode with a flattened 2nd; Renaissance ethos: warlike, agitated. Centuries later it became the backbone of flamenco and metal.",
    teen:"That crushed second note = instant menace. Metal riffs and flamenco both run on it.",
    character:"Dark, tense, Spanish-tinged.", hear:"Flamenco · thrash metal riffs" },
  { id:"lydian", name:"Lydian", family:"western", cents:[0,200,400,600,700,900,1100,1200],
    labels:["1","2","3","♯4","5","6","7","8"], year:1025, region:"Medieval Europe", figures:"Guido of Arezzo",
    story:"Major with a raised 4th — a church mode reborn as the film-score 'wonder' sound.",
    teen:"Major with one note floated upward — the sound of flying dreams and movie magic.",
    character:"Dreamy, floating, weightless.", hear:"The Simpsons theme · E.T. Flying Theme" },
  { id:"mixolydian", name:"Mixolydian", family:"western", cents:[0,200,400,500,700,900,1000,1200],
    labels:["1","2","3","4","5","6","♭7","8"], year:1025, region:"Medieval Europe", figures:"Guido of Arezzo",
    story:"Major with a flat 7th; chant mode turned folk, blues-rock and Celtic workhorse.",
    teen:"Major that swapped its suit for a leather jacket. Half of classic rock is this.",
    character:"Earthy, bluesy major.", hear:"Sweet Home Alabama · Norwegian Wood" },
  { id:"locrian", name:"Locrian", family:"western", cents:[0,100,300,500,600,800,1000,1200],
    labels:["1","♭2","♭3","4","♭5","♭6","♭7","8"], year:1547, region:"Europe", figures:"Glarean (named)",
    story:"The diatonic rotation with a diminished 5th — named but shelved as unusable for centuries; jazz found it a home.",
    teen:"The scale with no floor — even its 'home' note feels wrong. Musicians dare each other to write songs in it.",
    character:"Unstable, unresolved, floorless.", hear:"Jazz m7♭5 lines · Army of Me (Björk)" },
  { id:"chromatic", name:"Chromatic", family:"western", cents:[0,100,200,300,400,500,600,700,800,900,1000,1100,1200],
    labels:["1","♭2","2","♭3","3","4","♭5","5","♭6","6","♭7","7","8"], year:1908, region:"Europe", figures:"Schoenberg",
    story:"All twelve equal-tempered semitones. Schoenberg's serialism made it a compositional universe of its own.",
    teen:"Every key on the piano, no favorites. Pure tension — like a sentence with no punctuation.",
    character:"No center; pure color and tension.", hear:"Flight of the Bumblebee" },
  { id:"wholetone", name:"Whole-Tone", family:"western", cents:[0,200,400,600,800,1000,1200],
    labels:["1","2","3","♯4","♯5","♭7","8"], year:1885, region:"Russia / France", figures:"Rimsky-Korsakov · Debussy",
    story:"Six equal whole steps; formalized in Rimsky-Korsakov's teaching (1885), made iconic by Debussy's Voiles (1910).",
    teen:"All the steps are the same size, so your ear can't find the ground. Cartoons use it for dream sequences — you'll recognize it instantly.",
    character:"Ambiguous, dreamlike — nowhere to land.", hear:"Voiles (Debussy) · dream sequences" },
  { id:"maj-pent", name:"Major Pentatonic", family:"pentatonic", cents:[0,200,400,700,900,1200],
    centsAuth:[0,204,386,702,884,1200], authLabel:"Just intonation",
    labels:["1","2","3","5","6","8"], year:-700, region:"Worldwide", figures:"Bernstein: a 'musico-linguistic universal'",
    story:"Stack four pure fifths and fold them into one octave — you get this scale. Cultures on every continent found it independently.",
    teen:"The scale humanity keeps reinventing — China, Scotland, West Africa, the Andes, all separately. You'll build it yourself in Lesson 3.",
    character:"Open, bright, singable; no semitones means nothing clashes.", hear:"Amazing Grace · Oh! Susanna" },
  { id:"min-pent", name:"Minor Pentatonic", family:"pentatonic", cents:[0,300,500,700,1000,1200],
    labels:["1","♭3","4","5","♭7","8"], year:-700, region:"Worldwide", figures:"—",
    story:"The relative-minor rotation of the major pentatonic; via West African tradition it became the seed of the blues.",
    teen:"THE guitar-solo scale. Learn these five notes and you can jam over most rock songs tonight.",
    character:"Soulful, bluesy, endlessly bendable.", hear:"Every rock guitar solo ever" },
  { id:"blues", name:"Blues Scale", family:"blues", cents:[0,300,500,600,700,1000,1200],
    centsAuth:[0,319,500,583,700,1018,1200], authLabel:"Measured blue notes (Cutting 2018)",
    labels:["1","♭3","4","♭5","5","♭7","8"], year:1900, region:"American South", figures:"Field hollers → W.C. Handy",
    story:"Born in African-American communities from work songs and spirituals — West African flexible intonation colliding with Europe's fixed-pitch instruments. Measured recordings put the 'blue' third near 319¢, not the piano's 300.",
    teen:"The blue notes live BETWEEN the piano keys — singers slid to them, pianos couldn't follow, and that friction became the sound of blues, rock, and everything after. Hit A/B to hear it.",
    character:"Melancholy and defiance at once; the bent note is the message.", hear:"Robert Johnson · every blues since", tuningVaries:true },
  { id:"rast", name:"Maqam Rast", family:"maqam", cents:[0,200,350,500,700,900,1050,1200],
    labels:["1","2","n3","4","5","6","n7","8"], year:1250, region:"Middle East", figures:"Al-Farabi · Safi al-Din al-Urmawi",
    story:"The 'mother maqam.' Its neutral third (~350¢) sits between major and minor — a note the piano cannot play. Theory runs from Al-Farabi (10th c.) to al-Urmawi's 17-tone system (13th c.).",
    teen:"Its third note is EXACTLY between happy-major and sad-minor — a feeling Western pianos literally cannot express. Turn the drone on and tap it.",
    character:"Noble, proud, uplifting.", hear:"Umm Kulthum · Quranic recitation", tuningVaries:true, microtonal:true },
  { id:"bayati", name:"Maqam Bayati", family:"maqam", cents:[0,150,300,500,700,800,1000,1200],
    labels:["1","n2","♭3","4","5","♭6","♭7","8"], year:1250, region:"Middle East", figures:"al-Urmawi tradition",
    story:"Opens with a neutral second (~150¢). The most common maqam in Arabic vocal music.",
    teen:"Starts with a half-and-half step no piano owns. The most-sung scale in the Arab world.",
    character:"Warm, intimate — 'the maqam of private conversation.'", hear:"Abdel Halim Hafez · Levantine song", tuningVaries:true, microtonal:true },
  { id:"hijaz", name:"Maqam Hijaz", family:"maqam", cents:[0,100,400,500,700,800,1000,1200],
    centsAuth:[0,151,418,498,702,800,1000,1200], authLabel:"Historical just (al-Shirazi, 13th c.)",
    labels:["1","♭2","3","4","5","♭6","♭7","8"], year:1250, region:"Middle East", figures:"Qutb al-Din al-Shirazi",
    story:"The signature augmented second — but players bend it narrower than the piano's version: ♭2 raised, 3 lowered. The same pattern surfaces in klezmer, flamenco, and Indian Basant Mukhari.",
    teen:"The 'desert movie' scale — except real players squeeze its big gap tighter than any piano can. Compare it with Phrygian Dominant on the wheel: same shape, different continents.",
    character:"Longing, spiritual yearning, distance.", hear:"Misirlou · adhan (call to prayer)", tuningVaries:true, microtonal:true },
  { id:"bilawal", name:"Bilawal Thaat", family:"indian", cents:[0,204,386,498,702,884,1088,1200],
    labels:["S","R","G","M","P","D","N","S'"], year:1910, region:"India", figures:"Bhatkhande · Bharata (roots)",
    story:"One of Bhatkhande's ten parent scales (early 20th c.), with roots in Bharata's Natyashastra (~200 BCE). Tuned in just intonation against the tanpura drone.",
    teen:"Looks like the major scale, but tuned PURER — locked to the drone with mathematically perfect ratios. Drone on, then A/B against plain major.",
    character:"Morning; devotional, restful.", hear:"Raga Alhaiya Bilawal", tuningVaries:true },
  { id:"kafi", name:"Kafi Thaat", family:"indian", cents:[0,204,316,498,702,884,996,1200],
    labels:["S","R","g","M","P","D","n","S'"], year:1910, region:"India", figures:"Bhatkhande",
    story:"Komal Ga and komal Ni — the Dorian shape in shruti tuning. Home of many light-classical and folk ragas.",
    teen:"India's cousin of Dorian, tuned to the drone. Monsoon-evening mood.",
    character:"Sweet, romantic.", hear:"Raga Kafi · thumri repertoire", tuningVaries:true },
  { id:"bhairav", name:"Bhairav Thaat", family:"indian", cents:[0,112,386,498,702,814,1088,1200],
    labels:["S","r","G","M","P","d","N","S'"], year:1910, region:"India", figures:"Bhatkhande",
    story:"Komal Re and komal Dha, traditionally sung with a slow oscillation (andolan). The 'king of dawn ragas.'",
    teen:"Played at sunrise for over a thousand years. Two notes sit low and heavy — singers wobble them slowly like heat haze.",
    character:"Solemn, meditative, ancient-feeling.", hear:"Raga Bhairav at dawn", tuningVaries:true },
  { id:"bhairavi-th", name:"Bhairavi Thaat", family:"indian", cents:[0,112,316,498,702,814,1018,1200],
    labels:["S","r","g","M","P","d","n","S'"], year:1910, region:"India", figures:"Bhatkhande",
    story:"All four movable swaras komal — the Phrygian shape in just intonation. Traditionally the concluding raga of a concert.",
    teen:"The 'goodbye' scale — Indian concerts traditionally end with it, like credits music that makes you feel everything at once.",
    character:"Deeply emotional, devotional.", hear:"Raga Bhairavi · Bhimsen Joshi", tuningVaries:true },
  { id:"gong", name:"Gong Mode (宫)", family:"eastasian", cents:[0,204,408,702,906,1200],
    labels:["gong","shang","jue","zhi","yu","gong'"], year:-600, region:"China", figures:"Guanzi (sanfen sunyi method)",
    story:"The five tones were named before ~476 BCE and derived by the sanfen sunyi cycle-of-fifths method. Each tone mapped to an element, an organ, a social role.",
    teen:"Named 2,600 years ago — each note stood for a rank in society, from ruler down. Built by the exact fifth-stacking trick you'll do in Lesson 3.",
    character:"Balanced, ceremonial, open.", hear:"Mo Li Hua (Jasmine Flower)" },
  { id:"yo", name:"Yo Scale (陽)", family:"eastasian", cents:[0,200,500,700,900,1200],
    labels:["1","2","4","5","6","8"], year:800, region:"Japan", figures:"Gagaku tradition",
    story:"The bright 'yang' pentatonic of Japanese folk and festival music, no semitones.",
    teen:"Japan's sunny festival scale — zero clashing notes, pure street-parade energy.",
    character:"Sunny, communal, sturdy.", hear:"Min'yō folk songs · Soran Bushi" },
  { id:"inscale", name:"In Scale (陰)", family:"eastasian", cents:[0,100,500,700,1000,1200],
    labels:["1","♭2","4","5","♭7","8"], year:1600, region:"Japan", figures:"Edo-period shamisen practice",
    story:"The dark 'yin' counterpart, with semitones — the sound of shamisen and koto chamber music.",
    teen:"Yo's shadow twin — swap two notes and festival day becomes lantern-lit night.",
    character:"Melancholic, inward, nocturnal.", hear:"Koto & shamisen repertoire" },
  { id:"hirajoshi", name:"Hirajōshi", family:"eastasian", cents:[0,200,300,700,800,1200],
    labels:["1","2","♭3","5","♭6","8"], year:1650, region:"Japan", figures:"Yatsuhashi Kengyō",
    story:"A koto tuning adapted from shamisen practice by Yatsuhashi Kengyō in the 17th century.",
    teen:"A 400-year-old koto tuning that metal and surf guitarists keep stealing. Five notes = instant cinematic Japan.",
    character:"Wistful, contemplative, spacious.", hear:"Rokudan no Shirabe · surf & metal borrowings" },
  { id:"slendro", name:"Slendro", family:"gamelan", cents:[0,231,474,717,955,1208],
    labels:["1","2","3","5","6","1'"], year:800, region:"Java & Bali", figures:"Measured: Sethares 2005 · Kunst 1949",
    story:"Five nearly-even steps (~240¢) — and a stretched octave of ~1208¢, tuned to match the inharmonic shimmer of bronze metallophones. No two gamelan share a tuning; the variation (embat) is intentional.",
    teen:"Five almost-equal steps that ignore the piano completely — even its octave is stretched wider than 'normal'. And every gamelan orchestra tunes differently ON PURPOSE. Rules are optional.",
    character:"Floating, luminous, outside Western gravity entirely.", hear:"Javanese gamelan · Balinese angklung", tuningVaries:true, microtonal:true, unmappable:true },
  { id:"pelog", name:"Pelog", family:"gamelan", cents:[0,120,258,539,675,785,943,1206],
    labels:["1","2","3","4","5","6","7","1'"], year:800, region:"Java & Bali", figures:"Surjodiningrat et al. 1972",
    story:"Seven unequal tones (usually five used per piece), with small ~130¢ and large ~270¢ steps. A 1972 survey of 27 gamelan found a statistical lean toward a 9-tone equal division.",
    teen:"Seven wildly uneven steps — tiny hops next to giant leaps. Sounds 'wrong' for ten seconds, then hypnotic forever.",
    character:"Solemn, refined, ceremonial.", hear:"Javanese court gamelan", tuningVaries:true, microtonal:true, unmappable:true },
  { id:"phryg-dom", name:"Phrygian Dominant", family:"other", cents:[0,100,400,500,700,800,1000,1200],
    labels:["1","♭2","3","4","5","♭6","♭7","8"], year:1492, region:"Mediterranean & beyond", figures:"Sephardic diaspora · flamenco · klezmer",
    story:"One interval pattern, many names: Hijaz, Freygish/Ahava Rabbah, flamenco Phrygian, Basant Mukhari. Spread through Moorish Spain and the Sephardic diaspora after 1492.",
    teen:"One scale, five names, four continents. Jewish weddings, flamenco caves, surf rock, Bollywood — same seven notes. Proof that music travels lighter than people.",
    character:"Tense and celebratory at once.", hear:"Hava Nagila · Misirlou · siguiriyas" },
  { id:"hung-minor", name:"Hungarian Minor", family:"other", cents:[0,200,300,600,700,800,1100,1200],
    labels:["1","2","♭3","♯4","5","♭6","7","8"], year:1850, region:"Central/Eastern Europe", figures:"Liszt · Romani tradition",
    story:"Two augmented seconds; associated with Romani music and Liszt's Hungarian idiom.",
    teen:"TWO dramatic gaps instead of one — the sound of virtuoso violinists showing off at maximum speed.",
    character:"Dark, virtuosic, theatrical.", hear:"Liszt Hungarian Rhapsodies" },
  { id:"dbl-harm", name:"Double Harmonic Major", family:"other", cents:[0,100,400,500,700,800,1100,1200],
    labels:["1","♭2","3","4","5","♭6","7","8"], year:1600, region:"Eastern Mediterranean", figures:"—",
    story:"Sometimes called the 'Byzantine' scale; interval twin of Bhairav thaat and close kin of Hijaz Kar.",
    teen:"Every 'ancient temple' movie scene ever scored, in one scale.",
    character:"Ornate, ceremonial.", hear:"Film-score 'ancient world'" },
  { id:"tizita", name:"Tizita Qenet", family:"other", cents:[0,200,400,700,900,1200],
    labels:["1","2","3","5","6","8"], year:1960, region:"Ethiopia", figures:"Ashenafi Kebede (codification)",
    story:"One of four Ethiopian qenet modes standardized in the 1960s; same shape as the major pentatonic but played in a flexible temperament all its own. 'Tizita' means memory/nostalgia.",
    teen:"'Tizita' literally means nostalgia — Ethiopia named a whole scale after the feeling of missing something. Same notes as major pentatonic, completely different soul.",
    character:"Nostalgia made audible.", hear:"Mulatu Astatke · Ethio-jazz ballads", tuningVaries:true },
  { id:"ambassel", name:"Ambassel Qenet", family:"other", cents:[0,100,500,700,800,1200],
    labels:["1","♭2","4","5","♭6","8"], year:1960, region:"Ethiopia", figures:"Azmari tradition",
    story:"Hemitonic qenet of northern highlands song, vehicle of heroic and narrative verse.",
    teen:"The scale Ethiopian storyteller-musicians use for epic tales of heroes.",
    character:"Dignified, austere, storytelling.", hear:"Azmari minstrel song", tuningVaries:true },
];

const NOTE_NAMES = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
const TONICS = [
  { label:"C3", midi:48 },{ label:"D3", midi:50 },{ label:"E3", midi:52 },
  { label:"G3", midi:55 },{ label:"A3", midi:57 },{ label:"C4", midi:60 },
];
const midiFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);

const GLOSSARY = [
  ["Pitch", "How high or low a sound is. Faster vibration = higher pitch."],
  ["Octave", "The 'same note, higher' — exactly double the vibration speed. Every culture hears it."],
  ["Semitone", "The smallest step on a piano — neighbor keys. There are 12 in an octave."],
  ["Cents", "Super-fine pitch ruler: 100 cents = 1 semitone, 1200 = 1 octave. Lets us measure notes between the keys."],
  ["Tonic", "The scale's home note — where melodies feel finished. Marked '1' (or 'S') everywhere in this app."],
  ["Microtone", "Any note between the piano's keys. Not 'out of tune' — just tuned to a different map."],
  ["Drone", "A held home-note that everything else is heard against. Indian and Middle Eastern music's anchor."],
];

// ============================================================
// AUDIO ENGINE
// ============================================================
function useAudio() {
  const ctxRef = useRef(null);
  const droneRef = useRef(null);
  const ensure = () => {
    if (!ctxRef.current) ctxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    if (ctxRef.current.state === "suspended") ctxRef.current.resume();
    return ctxRef.current;
  };
  const playNote = useCallback((freq, { when = 0, dur = 0.55, bell = false, gain = 0.5 } = {}) => {
    const ctx = ensure();
    const t = ctx.currentTime + when;
    const master = ctx.createGain();
    master.connect(ctx.destination);
    master.gain.setValueAtTime(0, t);
    master.gain.linearRampToValueAtTime(gain, t + 0.012);
    master.gain.exponentialRampToValueAtTime(0.001, t + dur + (bell ? 0.9 : 0.3));
    const partials = bell
      ? [[1, 1], [2.76, 0.45], [5.4, 0.2], [8.93, 0.08]]
      : [[1, 1], [2, 0.32], [3, 0.14], [1.003, 0.5]];
    partials.forEach(([ratio, amp]) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = freq * ratio;
      g.gain.value = amp * 0.4;
      o.connect(g).connect(master);
      o.start(t);
      o.stop(t + dur + (bell ? 1 : 0.4));
    });
  }, []);
  const setDrone = useCallback((on, tonicFreq) => {
    const ctx = ensure();
    if (droneRef.current) {
      droneRef.current.gain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.3);
      const old = droneRef.current;
      setTimeout(() => old.oscs.forEach((o) => o.stop()), 400);
      droneRef.current = null;
    }
    if (on) {
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.07, ctx.currentTime + 0.6);
      gain.connect(ctx.destination);
      const oscs = [tonicFreq, tonicFreq * 1.5, tonicFreq * 2].map((f, i) => {
        const o = ctx.createOscillator();
        o.type = i === 0 ? "triangle" : "sine";
        o.frequency.value = f;
        const g = ctx.createGain();
        g.gain.value = i === 0 ? 1 : 0.5;
        o.connect(g).connect(gain);
        o.start();
        return o;
      });
      droneRef.current = { gain, oscs };
    }
  }, []);
  return { playNote, setDrone };
}

// melody pattern: wandering line that lands home — hears like music, not a ladder
function melodyPattern(n) {
  const top = n - 1;
  const seq = [0];
  for (let i = 1; i < top; i++) { seq.push(i); if (i >= 2) seq.push(i - 1, i); }
  seq.push(top, top - 1, top - 2 >= 0 ? top - 2 : 0, top - 1, top, 0);
  return seq;
}

// ============================================================
// SHARED UI BITS
// ============================================================
const MONO = { fontFamily: "'JetBrains Mono', monospace" };
const chipStyle = (on, c) => ({
  padding: "6px 13px", borderRadius: 999, fontSize: 13, cursor: "pointer", border: `1px solid ${on ? c : "#3A4050"}`,
  background: on ? c : "transparent", color: on ? "#14161C" : "#C9CDD9", ...MONO, fontWeight: on ? 700 : 400,
});
const btnStyle = (primary, c = "#EDE8DF") => ({
  padding: "9px 16px", borderRadius: 10, fontSize: 13.5, cursor: "pointer", ...MONO,
  border: `1px solid ${primary ? c : "#3A4050"}`, background: primary ? c : "#1D212B", color: primary ? "#14161C" : "#EDE8DF", fontWeight: primary ? 700 : 400,
});

// ============================================================
// VISUALIZATIONS (Wheel / Piano / Guitar) — unchanged logic from v1
// ============================================================
function Wheel({ scale, cents, color, activeIdx, onTap, compareCents, compareColor }) {
  const R = 118, C = 150;
  const pt = (c, r) => {
    const a = (c / 1200) * Math.PI * 2 - Math.PI / 2;
    return [C + r * Math.cos(a), C + r * Math.sin(a)];
  };
  return (
    <svg viewBox="0 0 300 300" style={{ width: "100%", maxWidth: 340, display: "block", margin: "0 auto" }}>
      {Array.from({ length: 12 }, (_, i) => {
        const [x1, y1] = pt(i * 100, R - 6), [x2, y2] = pt(i * 100, R + 6);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#3A4050" strokeWidth="2" />;
      })}
      <circle cx={C} cy={C} r={R} fill="none" stroke="#2A2F3C" strokeWidth="1.5" />
      {compareCents && compareCents.map((c, i) => {
        const cc = c >= 1200 ? c - 1200 : c;
        const [x, y] = pt(cc, R);
        const [cx2, cy2] = pt(cc, 40);
        return <g key={"c" + i} opacity="0.55">
          <line x1={cx2} y1={cy2} x2={x} y2={y} stroke={compareColor} strokeWidth="1.5" strokeDasharray="3 3" />
          <circle cx={x} cy={y} r="5" fill="none" stroke={compareColor} strokeWidth="2" />
        </g>;
      })}
      {cents.map((c, i) => {
        const cc = c >= 1200 ? c - 1200 : c;
        const [x, y] = pt(cc, R);
        const [ix, iy] = pt(cc, 40);
        const [lx, ly] = pt(cc, R + 20);
        const active = activeIdx === i;
        return (
          <g key={i} onClick={() => onTap(i)} style={{ cursor: "pointer" }}>
            <line x1={ix} y1={iy} x2={x} y2={y} stroke={color} strokeWidth={active ? 3 : 1.5} opacity={active ? 1 : 0.7} />
            <circle cx={x} cy={y} r={active ? 10 : 7} fill={active ? color : "#1D212B"} stroke={color} strokeWidth="2" />
            <text x={lx} y={ly + 4} textAnchor="middle" fontSize="11" fill="#C9CDD9" style={MONO}>{scale.labels[i]}</text>
          </g>
        );
      })}
      <text x={C} y={C - 4} textAnchor="middle" fontSize="12" fill="#8B8FA0" style={MONO}>1200¢</text>
      <text x={C} y={C + 12} textAnchor="middle" fontSize="10" fill="#5A5F70" style={MONO}>= 360°</text>
    </svg>
  );
}

function Piano({ scale, cents, color, tonicMidi, activeIdx, onTap }) {
  if (scale.unmappable) return <Unmappable name={scale.name} instrument="piano" />;
  const WHITE_SEMIS = [0, 2, 4, 5, 7, 9, 11, 12];
  const BLACK_SEMIS = [1, 3, 6, 8, 10];
  const WW = 42, WH = 150, BW = 26, BH = 92;
  const marks = cents.map((c, i) => ({ i, semi: Math.round(c / 100), off: Math.round(c - Math.round(c / 100) * 100) }));
  const markFor = (semi) => marks.find((m) => m.semi === semi);
  const blackX = (s) => ({ 1: WW - BW / 2, 3: 2 * WW - BW / 2, 6: 4 * WW - BW / 2, 8: 5 * WW - BW / 2, 10: 6 * WW - BW / 2 }[s]);
  return (
    <div style={{ overflowX: "auto" }}>
      <svg viewBox={`0 -34 ${8 * WW + 2} ${WH + 40}`} style={{ width: "100%", maxWidth: 380, display: "block", margin: "0 auto" }}>
        {WHITE_SEMIS.map((s, wi) => {
          const m = markFor(s);
          return (
            <g key={s} onClick={() => m && onTap(m.i)} style={{ cursor: m ? "pointer" : "default" }}>
              <rect x={wi * WW} y={0} width={WW - 2} height={WH} rx="4"
                fill={m ? (activeIdx === m.i ? color : "#EDE8DF") : "#B9B4A8"}
                stroke="#14161C" strokeWidth="1.5" opacity={m ? 1 : 0.35} />
              {m && <>
                <circle cx={wi * WW + WW / 2 - 1} cy={WH - 22} r="11" fill={m.i === 0 || cents[m.i] >= 1200 ? color : "#14161C"} opacity="0.9" />
                <text x={wi * WW + WW / 2 - 1} y={WH - 18} textAnchor="middle" fontSize="10" fontWeight="700"
                  fill={m.i === 0 || cents[m.i] >= 1200 ? "#14161C" : "#EDE8DF"} style={MONO}>{scale.labels[m.i]}</text>
                {Math.abs(m.off) > 15 && (
                  <text x={wi * WW + WW / 2 - 1} y={-16} textAnchor="middle" fontSize="11" fill={color} fontWeight="700" style={MONO}>
                    {m.off > 0 ? "▲+" : "▼"}{m.off}¢
                  </text>
                )}
              </>}
            </g>
          );
        })}
        {BLACK_SEMIS.map((s) => {
          const m = markFor(s);
          return (
            <g key={s} onClick={() => m && onTap(m.i)} style={{ cursor: m ? "pointer" : "default" }}>
              <rect x={blackX(s)} y={0} width={BW} height={BH} rx="3"
                fill={m ? (activeIdx === m.i ? color : "#2A2F3C") : "#20242E"}
                stroke="#14161C" strokeWidth="1.5" opacity={m ? 1 : 0.5} />
              {m && <>
                <circle cx={blackX(s) + BW / 2} cy={BH - 16} r="10" fill={color} opacity="0.92" />
                <text x={blackX(s) + BW / 2} y={BH - 12} textAnchor="middle" fontSize="9" fontWeight="700" fill="#14161C" style={MONO}>{scale.labels[m.i]}</text>
                {Math.abs(m.off) > 15 && (
                  <text x={blackX(s) + BW / 2} y={-16} textAnchor="middle" fontSize="11" fill={color} fontWeight="700" style={MONO}>
                    {m.off > 0 ? "▲+" : "▼"}{m.off}¢
                  </text>
                )}
              </>}
            </g>
          );
        })}
      </svg>
      <p style={{ fontSize: 11.5, color: "#8B8FA0", textAlign: "center", margin: "8px 0 0" }}>
        Keyboard rooted on {NOTE_NAMES[tonicMidi % 12]}. {marks.some((m) => Math.abs(m.off) > 15) ? "Arrows mark notes that live between the keys — the piano can only approximate them." : "All degrees land on piano keys."}
      </p>
    </div>
  );
}

function Guitar({ scale, cents, color, tonicMidi, onTapFret }) {
  if (scale.unmappable) return <Unmappable name={scale.name} instrument="guitar" />;
  const OPEN = [64, 59, 55, 50, 45, 40];
  const NFRETS = 12, FW = 52, SH = 26, NUT = 34;
  const pcCents = cents.map((c) => ((c % 1200) + 1200) % 1200);
  const dots = [];
  OPEN.forEach((open, si) => {
    for (let f = 0; f <= NFRETS; f++) {
      const rel = ((((open + f - tonicMidi) % 12) + 12) % 12) * 100;
      let best = null;
      pcCents.forEach((pc, di) => {
        const d = Math.min(Math.abs(rel - pc), Math.abs(rel - pc + 1200), Math.abs(rel - pc - 1200));
        if (d <= 55 && (!best || d < best.d)) best = { d, di, bend: Math.round(((pc - rel + 600) % 1200) - 600) };
      });
      if (best) dots.push({ si, f, di: best.di, bend: best.bend, midi: open + f });
    }
  });
  const width = NUT + NFRETS * FW;
  return (
    <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
      <svg viewBox={`0 0 ${width + 10} ${6 * SH + 44}`} style={{ minWidth: 560, width: "100%", display: "block" }}>
        <rect x={NUT - 5} y={10} width="5" height={5 * SH + 10} fill="#C9CDD9" />
        {Array.from({ length: NFRETS }, (_, i) => (
          <line key={i} x1={NUT + (i + 1) * FW} y1={12} x2={NUT + (i + 1) * FW} y2={5 * SH + 18} stroke="#3A4050" strokeWidth="2" />
        ))}
        {[3, 5, 7, 9, 12].map((f) => (
          <text key={f} x={NUT + f * FW - FW / 2} y={6 * SH + 38} textAnchor="middle" fontSize="11" fill="#5A5F70" style={MONO}>{f}</text>
        ))}
        {OPEN.map((_, si) => (
          <line key={si} x1={NUT - 5} y1={15 + si * SH} x2={width} y2={15 + si * SH} stroke="#4A5060" strokeWidth={1 + si * 0.3} />
        ))}
        {dots.map((d, k) => {
          const x = d.f === 0 ? NUT - 18 : NUT + d.f * FW - FW / 2;
          const y = 15 + d.si * SH;
          const isTonic = d.di === 0 || cents[d.di] >= 1200;
          return (
            <g key={k} onClick={() => onTapFret(d)} style={{ cursor: "pointer" }}>
              <circle cx={x} cy={y} r="10" fill={isTonic ? color : "#1D212B"} stroke={color} strokeWidth="2" />
              <text x={x} y={y + 3.5} textAnchor="middle" fontSize="8.5" fontWeight="700"
                fill={isTonic ? "#14161C" : "#C9CDD9"} style={MONO}>{scale.labels[d.di]}</text>
              {Math.abs(d.bend) > 15 && (
                <text x={x} y={y - 13} textAnchor="middle" fontSize="9" fill={color} fontWeight="700" style={MONO}>
                  ↷{d.bend > 0 ? "+" : ""}{d.bend}¢
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <p style={{ fontSize: 11.5, color: "#8B8FA0", textAlign: "center", margin: "8px 0 0" }}>
        Standard tuning, tonic = {NOTE_NAMES[tonicMidi % 12]}. Filled dots are the tonic.
        {dots.some((d) => Math.abs(d.bend) > 15) && " ↷ marks notes reached by bending."}
      </p>
    </div>
  );
}

function Unmappable({ name, instrument }) {
  return (
    <div style={{ padding: "36px 20px", textAlign: "center", border: "1px dashed #3A4050", borderRadius: 14 }}>
      <div style={{ fontSize: 28, marginBottom: 8 }}>〰️</div>
      <p style={{ color: "#C9CDD9", fontSize: 14, margin: 0, lineHeight: 1.6 }}>
        <strong>{name} doesn't live on a {instrument}.</strong><br />
        <span style={{ color: "#8B8FA0", fontSize: 13 }}>
          Its tones fall between every key and fret — and its octave is stretched past 1200¢.
          The wheel shows its true shape; the audio plays its true tuning. That's the lesson.
        </span>
      </p>
    </div>
  );
}

// ============================================================
// LEARN — six lessons, each one idea + one hands-on check
// ============================================================
function LessonShell({ n, title, done, open, onToggle, children }) {
  return (
    <div style={{ background: "#1D212B", border: `1px solid ${done ? "#7BC49A" : "#2A2F3C"}`, borderRadius: 14, marginBottom: 12, overflow: "hidden" }}>
      <button onClick={onToggle} style={{ width: "100%", textAlign: "left", background: "none", border: "none", padding: "14px 16px", cursor: "pointer", display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ ...MONO, fontSize: 13, fontWeight: 700, color: done ? "#14161C" : "#8B8FA0", background: done ? "#7BC49A" : "#2A2F3C", borderRadius: 8, padding: "4px 9px", minWidth: 32, textAlign: "center" }}>
          {done ? "✓" : n}
        </span>
        <span style={{ color: "#EDE8DF", fontSize: 16.5, fontWeight: 700, fontFamily: "'Newsreader', Georgia, serif", flex: 1 }}>{title}</span>
        <span style={{ color: "#5A5F70" }}>{open ? "▾" : "▸"}</span>
      </button>
      {open && <div style={{ padding: "0 16px 18px" }}>{children}</div>}
    </div>
  );
}

function Feedback({ state }) {
  if (!state) return null;
  return (
    <p style={{ ...MONO, fontSize: 13, margin: "10px 0 0", color: state.ok ? "#7BC49A" : "#D08770", fontWeight: 700 }}>
      {state.msg}
    </p>
  );
}

function Lesson1({ playNote, onDone }) {
  const [fb, setFb] = useState(null);
  const pairA = () => { playNote(220, { dur: 0.6 }); playNote(440, { when: 0.65, dur: 0.6 }); };
  const pairB = () => { playNote(220, { dur: 0.6 }); playNote(311, { when: 0.65, dur: 0.6 }); };
  const guess = (isA) => {
    if (isA) { setFb({ ok: true, msg: "Yes! 440 is exactly 2× 220 — that 'same but higher' feeling is the octave. Every culture on Earth hears it." }); onDone(); }
    else setFb({ ok: false, msg: "Close — that second pair lands somewhere new. Listen for the pair where the 2nd note feels like the SAME note, just higher." });
  };
  return (
    <div>
      <p style={{ fontSize: 14.5, lineHeight: 1.7, color: "#C9CDD9" }}>
        Sound is just air wiggling. Wiggle faster → higher note. Double the speed and something weird happens:
        it sounds like the <em>same note reborn higher</em>. Listen to both pairs, then answer.
      </p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button style={btnStyle(false)} onClick={pairA}>▶ Pair A</button>
        <button style={btnStyle(false)} onClick={pairB}>▶ Pair B</button>
      </div>
      <p style={{ fontSize: 14, color: "#C9CDD9", margin: "12px 0 6px" }}>Which pair is "the same note, higher"?</p>
      <div style={{ display: "flex", gap: 8 }}>
        <button style={btnStyle(true, "#7BC49A")} onClick={() => guess(true)}>Pair A</button>
        <button style={btnStyle(true, "#7BC49A")} onClick={() => guess(false)}>Pair B</button>
      </div>
      <Feedback state={fb} />
    </div>
  );
}

function Lesson2({ playNote, onDone }) {
  const [fb, setFb] = useState(null);
  const smooth = () => { playNote(220, { dur: 1.1 }); playNote(330, { dur: 1.1 }); };   // 3:2 fifth
  const rough = () => { playNote(220, { dur: 1.1 }); playNote(311.1, { dur: 1.1 }); };  // tritone
  const guess = (isSmooth) => {
    if (isSmooth) { setFb({ ok: true, msg: "That's the perfect fifth — 3:2, the smoothest interval after the octave. Almost every scale on Earth contains it." }); onDone(); }
    else setFb({ ok: false, msg: "That one buzzes — its vibrations clash. Try the one that sounds calm, like two voices agreeing." });
  };
  return (
    <div>
      <p style={{ fontSize: 14.5, lineHeight: 1.7, color: "#C9CDD9" }}>
        Two notes at once either <em>agree</em> (their vibrations line up in simple ratios) or <em>argue</em> (they clash and buzz).
        Play both. Which combo sounds smooth and open?
      </p>
      <div style={{ display: "flex", gap: 8 }}>
        <button style={btnStyle(false)} onClick={smooth}>▶ Combo 1</button>
        <button style={btnStyle(false)} onClick={rough}>▶ Combo 2</button>
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        <button style={btnStyle(true, "#7BC49A")} onClick={() => guess(true)}>Combo 1 is smoother</button>
        <button style={btnStyle(true, "#7BC49A")} onClick={() => guess(false)}>Combo 2 is smoother</button>
      </div>
      <Feedback state={fb} />
    </div>
  );
}

function Lesson3({ playNote, onDone }) {
  const [stack, setStack] = useState([0]);
  const full = stack.length >= 5;
  const addFifth = () => {
    if (full) return;
    const next = (stack[stack.length - 1] + 700) % 1200;
    const s = [...stack, next];
    setStack(s);
    playNote(220 * Math.pow(2, next / 1200), { dur: 0.6 });
    if (s.length >= 5) onDone();
  };
  const sorted = [...stack].sort((a, b) => a - b);
  const playIt = () => [...sorted, 1200].forEach((c, i) => playNote(220 * Math.pow(2, c / 1200), { when: i * 0.32 }));
  return (
    <div>
      <p style={{ fontSize: 14.5, lineHeight: 1.7, color: "#C9CDD9" }}>
        Now build a scale from scratch, the way ancient China and Greece both did:
        start on one note and keep jumping up a fifth (folding back into the octave when you overshoot).
      </p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <button style={btnStyle(!full, "#7BC49A")} onClick={addFifth} disabled={full}>
          {full ? "5 notes — done!" : `+ Stack a fifth (${stack.length}/5)`}
        </button>
        {full && <button style={btnStyle(true, "#7BC49A")} onClick={playIt}>▶ Play YOUR scale</button>}
      </div>
      <div style={{ ...MONO, fontSize: 13, color: "#7BC49A", marginTop: 10 }}>
        {sorted.map((c) => c + "¢").join(" · ")}
      </div>
      {full && (
        <p style={{ fontSize: 13.5, color: "#C9CDD9", marginTop: 10, lineHeight: 1.6 }}>
          Congratulations — you just derived the <strong>major pentatonic</strong>, the scale humanity keeps
          rediscovering. Find it in the Explore tab and compare with China's Gong mode: same construction, 2,600 years ago.
        </p>
      )}
    </div>
  );
}

function Lesson4({ playNote, onDone }) {
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [cur, setCur] = useState(null);
  const [fb, setFb] = useState(null);
  const TOTAL = 5;
  const start = () => {
    const isMajor = Math.random() < 0.5;
    setCur(isMajor);
    setFb(null);
    playNote(261.6, { dur: 0.8 });
    playNote(261.6 * Math.pow(2, (isMajor ? 400 : 300) / 1200), { when: 0.15, dur: 0.8 });
  };
  const guess = (g) => {
    if (cur === null) return;
    const ok = g === cur;
    const ns = score + (ok ? 1 : 0), nr = round + 1;
    setScore(ns); setRound(nr); setCur(null);
    setFb({ ok, msg: ok ? "Correct!" : `It was ${cur ? "major" : "minor"}.` });
    if (nr >= TOTAL && ns >= 3) onDone();
  };
  return (
    <div>
      <p style={{ fontSize: 14.5, lineHeight: 1.7, color: "#C9CDD9" }}>
        The third note of a scale is its mood switch: <em>major third</em> (400¢) = bright, <em>minor third</em> (300¢) = dark.
        It's the biggest emotional lever in Western music, and your ear already knows it. Score 3/5 to pass.
      </p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <button style={btnStyle(true, "#7BC49A")} onClick={start} disabled={round >= TOTAL}>
          {cur !== null ? "▶ Replay" : round >= TOTAL ? "Done" : `▶ Round ${round + 1}/${TOTAL}`}
        </button>
        <button style={btnStyle(false)} onClick={() => guess(true)} disabled={cur === null}>Major (bright)</button>
        <button style={btnStyle(false)} onClick={() => guess(false)} disabled={cur === null}>Minor (dark)</button>
        <span style={{ ...MONO, fontSize: 13, color: "#8B8FA0" }}>score {score}/{TOTAL}</span>
      </div>
      <Feedback state={fb} />
      {round >= TOTAL && (
        <p style={{ fontSize: 13.5, color: score >= 3 ? "#7BC49A" : "#D08770", marginTop: 8, ...MONO }}>
          {score >= 3 ? "Passed! Your ear is calibrated." : "Under 3 — tap Round 1 again for another run, you'll get it."}
        </p>
      )}
      {round >= TOTAL && score < 3 && <button style={{ ...btnStyle(false), marginTop: 8 }} onClick={() => { setRound(0); setScore(0); setFb(null); }}>Restart</button>}
    </div>
  );
}

function Lesson5({ playNote, onDone }) {
  const LEVELS = [50, 25, 10];
  const [level, setLevel] = useState(0);
  const [cur, setCur] = useState(null);
  const [fb, setFb] = useState(null);
  const [passed, setPassed] = useState(false);
  const start = () => {
    const diff = Math.random() < 0.5;
    setCur(diff); setFb(null);
    playNote(330, { dur: 0.7 });
    playNote(330 * Math.pow(2, (diff ? LEVELS[level] : 0) / 1200), { when: 0.8, dur: 0.7 });
  };
  const guess = (g) => {
    if (cur === null) return;
    const ok = g === cur;
    setCur(null);
    if (ok) {
      if (level >= LEVELS.length - 1) {
        setFb({ ok: true, msg: "You can hear 10 cents — finer than the gap between a piano's third and a blues singer's. Microtones are officially YOUR territory now." });
        setPassed(true); onDone();
      } else {
        setFb({ ok: true, msg: `Correct! Level up: now the difference is only ${LEVELS[level + 1]}¢.` });
        setLevel(level + 1);
      }
    } else {
      setFb({ ok: false, msg: cur ? "They were different — listen for a tiny 'shadow' on the second note." : "They were identical. Sneaky, right?" });
    }
  };
  return (
    <div>
      <p style={{ fontSize: 14.5, lineHeight: 1.7, color: "#C9CDD9" }}>
        A <em>cent</em> is 1/100 of a piano step. Maqam thirds sit ~50¢ off the piano; blue notes ~20¢. Can your ear go that deep?
        Two notes play — say if they're the same or different. Get one right at each level: 50¢ → 25¢ → 10¢.
      </p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <button style={btnStyle(true, "#7BC49A")} onClick={start} disabled={passed}>
          {cur !== null ? "▶ Replay" : passed ? "Mastered" : `▶ Test me (${LEVELS[level]}¢ level)`}
        </button>
        <button style={btnStyle(false)} onClick={() => guess(false)} disabled={cur === null}>Same</button>
        <button style={btnStyle(false)} onClick={() => guess(true)} disabled={cur === null}>Different</button>
      </div>
      <Feedback state={fb} />
    </div>
  );
}

function Lesson6({ playNote, onDone, goToScale }) {
  const POOL = ["major", "blues", "rast", "slendro", "hirajoshi", "bhairav"];
  const REGION = { major: "Europe", blues: "American South", rast: "Middle East", slendro: "Indonesia", hirajoshi: "Japan", bhairav: "India" };
  const [cur, setCur] = useState(null);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(0);
  const [fb, setFb] = useState(null);
  const TOTAL = 4;
  const start = () => {
    const id = POOL[Math.floor(Math.random() * POOL.length)];
    setCur(id); setFb(null);
    const s = SCALES.find((x) => x.id === id);
    s.cents.forEach((c, i) => playNote(261.6 * Math.pow(2, c / 1200), { when: i * 0.3, bell: s.family === "gamelan" }));
  };
  const guess = (region) => {
    if (!cur) return;
    const ok = REGION[cur] === region;
    const s = SCALES.find((x) => x.id === cur);
    setFb({ ok, msg: ok ? `Yes — that was ${s.name}!` : `That was ${s.name} (${REGION[cur]}).` });
    const ns = score + (ok ? 1 : 0), nr = round + 1;
    setScore(ns); setRound(nr); setCur(null);
    if (nr >= TOTAL && ns >= 2) onDone();
  };
  const regions = [...new Set(Object.values(REGION))];
  return (
    <div>
      <p style={{ fontSize: 14.5, lineHeight: 1.7, color: "#C9CDD9" }}>
        Final test: hear a mystery scale, guess its home region. 2/4 passes — some are genuinely hard.
        (After each round, go visit the scale in Explore to learn its story.)
      </p>
      <button style={btnStyle(true, "#7BC49A")} onClick={start} disabled={round >= TOTAL}>
        {cur ? "▶ Replay mystery scale" : round >= TOTAL ? "Done" : `▶ Round ${round + 1}/${TOTAL}`}
      </button>
      <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginTop: 10 }}>
        {regions.map((r) => (
          <button key={r} style={btnStyle(false)} onClick={() => guess(r)} disabled={!cur}>{r}</button>
        ))}
      </div>
      <div style={{ ...MONO, fontSize: 13, color: "#8B8FA0", marginTop: 8 }}>score {score}/{TOTAL}</div>
      <Feedback state={fb} />
      {round >= TOTAL && (
        <p style={{ fontSize: 13.5, marginTop: 8, color: score >= 2 ? "#7BC49A" : "#D08770", ...MONO }}>
          {score >= 2 ? "Journey complete — you're now officially dangerous in the Explore tab." : "Tough round! Restart below."}
        </p>
      )}
      {round >= TOTAL && score < 2 && <button style={{ ...btnStyle(false), marginTop: 8 }} onClick={() => { setRound(0); setScore(0); setFb(null); }}>Restart</button>}
    </div>
  );
}

// ============================================================
// APP
// ============================================================
export default function WorldScales() {
  const [tab, setTab] = useState("learn");
  const [selId, setSelId] = useState("major");
  const [view, setView] = useState("wheel");
  const [tonicMidi, setTonicMidi] = useState(57);
  const [authentic, setAuthentic] = useState(false);
  const [drone, setDroneState] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [compareId, setCompareId] = useState("");
  const [glossOpen, setGlossOpen] = useState(false);
  const [doneLessons, setDoneLessons] = useState(new Set());
  const [openLesson, setOpenLesson] = useState(1);
  const { playNote, setDrone } = useAudio();
  const timers = useRef([]);

  const scale = useMemo(() => SCALES.find((s) => s.id === selId), [selId]);
  const fam = FAMILIES[scale.family];
  const cents = authentic && scale.centsAuth ? scale.centsAuth : scale.cents;
  const compareScale = compareId ? SCALES.find((s) => s.id === compareId) : null;
  const tonicFreq = midiFreq(tonicMidi);
  const isBell = scale.family === "gamelan";

  useEffect(() => { setDrone(drone, tonicFreq); }, [drone, tonicFreq, setDrone]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => { if (!scale.centsAuth) setAuthentic(false); }, [selId]); // eslint-disable-line

  const markDone = (n) => setDoneLessons((prev) => new Set(prev).add(n));

  const freqOf = (c) => tonicFreq * Math.pow(2, c / 1200);
  const tapDegree = (i) => {
    playNote(freqOf(cents[i]), { bell: isBell });
    setActiveIdx(i);
    timers.current.push(setTimeout(() => setActiveIdx(-1), 450));
  };
  const runSeq = (indices, step) => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    indices.forEach((di, i) => {
      playNote(freqOf(cents[di]), { when: i * step, bell: isBell, dur: step + 0.25 });
      timers.current.push(setTimeout(() => setActiveIdx(di), i * step * 1000));
    });
    timers.current.push(setTimeout(() => setActiveIdx(-1), indices.length * step * 1000 + 300));
  };
  const playScale = () => runSeq(cents.map((_, i) => i), 0.34);
  const playMelody = () => runSeq(melodyPattern(cents.length), 0.27);
  const abCompare = () => {
    if (!scale.centsAuth) return;
    let t = 0;
    scale.cents.forEach((c, i) => {
      const ca = scale.centsAuth[i];
      if (Math.abs(ca - c) > 5) {
        playNote(freqOf(c), { when: t, dur: 0.4 }); t += 0.45;
        playNote(freqOf(ca), { when: t, dur: 0.4 }); t += 0.6;
      }
    });
  };
  const tapFret = (d) => {
    let f = midiFreq(d.midi);
    if (authentic && Math.abs(d.bend) > 15) f *= Math.pow(2, d.bend / 1200);
    playNote(f, { bell: false });
  };
  const goToScale = (id) => { setSelId(id); setTab("explore"); };

  const timelineScales = useMemo(() => [...SCALES].sort((a, b) => a.year - b.year), []);
  const fmtYear = (y) => (y < 0 ? `${-y} BCE` : `${y} CE`);

  const LESSONS = [
    { n: 1, title: "Sound is speed — meet the octave", C: Lesson1 },
    { n: 2, title: "The magic fifth", C: Lesson2 },
    { n: 3, title: "Build your own scale (like it's 500 BCE)", C: Lesson3 },
    { n: 4, title: "Happy vs. sad — the mood switch", C: Lesson4 },
    { n: 5, title: "Between the keys — train your microtone ears", C: Lesson5 },
    { n: 6, title: "World tour — guess the scale's home", C: Lesson6 },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#14161C", color: "#EDE8DF", fontFamily: "'Newsreader', Georgia, serif", paddingBottom: 60 }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,700;1,6..72,400&family=JetBrains+Mono:wght@400;700&display=swap');
        * { box-sizing: border-box; }
        button:hover:not(:disabled) { filter: brightness(1.15); }
        button:disabled { opacity: .4; cursor: default; }
        ::-webkit-scrollbar { height: 8px; } ::-webkit-scrollbar-thumb { background:#3A4050; border-radius:4px; }
      `}</style>

      <header style={{ padding: "34px 20px 8px", textAlign: "center" }}>
        <div style={{ ...MONO, fontSize: 11, letterSpacing: "0.3em", color: "#8B8FA0" }}>EVERY CULTURE DIVIDED THE OCTAVE</div>
        <h1 style={{ fontSize: "clamp(30px, 6vw, 44px)", margin: "8px 0 2px", fontWeight: 700 }}>Atlas of Scales</h1>
        <p style={{ color: "#8B8FA0", fontSize: 15, margin: 0, fontStyle: "italic" }}>learn the physics, hear the history, play the world</p>
      </header>

      <nav style={{ display: "flex", gap: 8, justifyContent: "center", margin: "22px 0 16px", flexWrap: "wrap" }}>
        {[["learn", `Learn ${doneLessons.size}/6`], ["explore", "Explore"], ["timeline", "Timeline"]].map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)} style={chipStyle(tab === id, "#EDE8DF")}>{label}</button>
        ))}
      </nav>

      {/* ================= LEARN ================= */}
      {tab === "learn" && (
        <div style={{ maxWidth: 720, margin: "0 auto", padding: "0 16px" }}>
          {/* progress bar */}
          <div style={{ background: "#1D212B", borderRadius: 999, height: 10, marginBottom: 6, overflow: "hidden", border: "1px solid #2A2F3C" }}>
            <div style={{ width: `${(doneLessons.size / 6) * 100}%`, height: "100%", background: "#7BC49A", transition: "width .4s", borderRadius: 999 }} />
          </div>
          <p style={{ ...MONO, fontSize: 11.5, color: "#8B8FA0", textAlign: "center", margin: "0 0 16px" }}>
            {doneLessons.size === 0 ? "SIX SHORT LESSONS — EACH ONE IS SOMETHING YOU DO, NOT READ"
              : doneLessons.size < 6 ? `${doneLessons.size}/6 COMPLETE — KEEP GOING` : "ALL 6 COMPLETE — THE EXPLORE TAB IS YOURS 🏆"}
          </p>

          {LESSONS.map(({ n, title, C }) => (
            <LessonShell key={n} n={n} title={title} done={doneLessons.has(n)} open={openLesson === n}
              onToggle={() => setOpenLesson(openLesson === n ? 0 : n)}>
              <C playNote={playNote} onDone={() => { markDone(n); }} goToScale={goToScale} />
            </LessonShell>
          ))}

          {/* glossary */}
          <button onClick={() => setGlossOpen(!glossOpen)} style={{ ...btnStyle(false), width: "100%", textAlign: "left", marginTop: 6 }}>
            {glossOpen ? "▾" : "▸"} Words to know (7 terms, one sentence each)
          </button>
          {glossOpen && (
            <div style={{ background: "#1D212B", border: "1px solid #2A2F3C", borderRadius: 12, padding: "14px 18px", marginTop: 8 }}>
              {GLOSSARY.map(([term, def]) => (
                <p key={term} style={{ fontSize: 14, lineHeight: 1.6, margin: "7px 0", color: "#C9CDD9" }}>
                  <strong style={{ color: "#EDE8DF" }}>{term}</strong> — {def}
                </p>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= TIMELINE ================= */}
      {tab === "timeline" && (
        <div style={{ maxWidth: 960, margin: "0 auto", padding: "0 16px" }}>
          <p style={{ ...MONO, fontSize: 11.5, color: "#8B8FA0", textAlign: "center" }}>WHEN EACH TRADITION WROTE ITS THEORY DOWN — TAP TO OPEN</p>
          <div style={{ display: "flex", gap: 12, overflowX: "auto", padding: "10px 4px 18px" }}>
            {timelineScales.map((s) => {
              const c = FAMILIES[s.family].color;
              return (
                <div key={s.id} onClick={() => goToScale(s.id)}
                  style={{ minWidth: 168, background: "#1D212B", border: `1px solid ${c}44`, borderTop: `3px solid ${c}`, borderRadius: 12, padding: 14, cursor: "pointer", flexShrink: 0 }}>
                  <div style={{ ...MONO, fontSize: 12, color: c, fontWeight: 700 }}>{fmtYear(s.year)}</div>
                  <div style={{ fontSize: 15.5, fontWeight: 700, margin: "4px 0 2px" }}>{s.name}</div>
                  <div style={{ fontSize: 12, color: "#8B8FA0" }}>{s.region}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= EXPLORE ================= */}
      {tab === "explore" && (
        <div style={{ maxWidth: 960, margin: "0 auto", padding: "0 16px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 7, justifyContent: "center", marginBottom: 20 }}>
            {Object.entries(FAMILIES).map(([fid, f]) => (
              <div key={fid} style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                {SCALES.filter((s) => s.family === fid).map((s) => (
                  <button key={s.id} onClick={() => { setSelId(s.id); setActiveIdx(-1); }} style={chipStyle(selId === s.id, f.color)}>
                    {s.name.replace(/ \(.*\)/, "")}
                  </button>
                ))}
              </div>
            ))}
          </div>

          <div style={{ background: "#1D212B", border: "1px solid #2A2F3C", borderTop: `4px solid ${fam.color}`, borderRadius: 16, padding: "22px 20px" }}>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 10, alignItems: "baseline" }}>
              <div>
                <span style={{ ...MONO, fontSize: 11, color: fam.color, letterSpacing: "0.2em" }}>{fam.label.toUpperCase()} · {scale.region.toUpperCase()}</span>
                <h2 style={{ margin: "4px 0 0", fontSize: 27 }}>{scale.name}</h2>
              </div>
              <div style={{ ...MONO, fontSize: 12, color: "#8B8FA0", textAlign: "right" }}>
                codified ~{fmtYear(scale.year)}<br />{scale.figures}
              </div>
            </div>

            {scale.tuningVaries && (
              <div style={{ ...MONO, display: "inline-block", fontSize: 10.5, color: "#14161C", background: fam.color, borderRadius: 6, padding: "3px 8px", marginTop: 10, fontWeight: 700 }}>
                ⚠ TUNING VARIES — values are representative, not canonical
              </div>
            )}

            {/* teen-first summary, then the scholarly story */}
            <p style={{ fontSize: 15.5, lineHeight: 1.7, color: "#EDE8DF", margin: "14px 0 4px" }}>{scale.teen}</p>
            <p style={{ fontSize: 14, lineHeight: 1.7, color: "#8B8FA0", margin: "6px 0 4px" }}>{scale.story}</p>
            <p style={{ fontSize: 14.5, lineHeight: 1.6, margin: "6px 0 0" }}>
              <em style={{ color: fam.color }}>{scale.character}</em>
              <span style={{ color: "#8B8FA0" }}> — hear it in: {scale.hear}</span>
            </p>

            <div style={{ display: "flex", gap: 8, margin: "20px 0 14px", flexWrap: "wrap" }}>
              {[["wheel", "◔ Wheel"], ["piano", "🎹 Piano"], ["guitar", "🎸 Guitar"]].map(([id, label]) => (
                <button key={id} onClick={() => setView(id)} style={chipStyle(view === id, fam.color)}>{label}</button>
              ))}
              <span style={{ flex: 1 }} />
              {view === "wheel" && (
                <select value={compareId} onChange={(e) => setCompareId(e.target.value)}
                  style={{ ...MONO, background: "#14161C", color: "#C9CDD9", border: "1px solid #3A4050", borderRadius: 8, padding: "5px 8px", fontSize: 12 }}>
                  <option value="">compare with…</option>
                  {SCALES.filter((s) => s.id !== selId).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              )}
            </div>

            {view === "wheel" && (
              <Wheel scale={scale} cents={cents} color={fam.color} activeIdx={activeIdx} onTap={tapDegree}
                compareCents={compareScale ? (authentic && compareScale.centsAuth ? compareScale.centsAuth : compareScale.cents) : null}
                compareColor={compareScale ? FAMILIES[compareScale.family].color : null} />
            )}
            {view === "piano" && <Piano scale={scale} cents={cents} color={fam.color} tonicMidi={tonicMidi} activeIdx={activeIdx} onTap={tapDegree} />}
            {view === "guitar" && <Guitar scale={scale} cents={cents} color={fam.color} tonicMidi={tonicMidi} onTapFret={tapFret} />}

            <div style={{ ...MONO, fontSize: 11.5, color: "#8B8FA0", textAlign: "center", marginTop: 12 }}>
              {cents.map((c) => c + "¢").join(" · ")}
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 9, justifyContent: "center", marginTop: 18 }}>
              <button onClick={playScale} style={btnStyle(true, fam.color)}>▶ Play scale</button>
              <button onClick={playMelody} style={btnStyle(true, fam.color)}>♪ Play melody</button>
              <button onClick={() => setDroneState(!drone)} style={btnStyle(drone, fam.color)}>{drone ? "◉" : "○"} Drone</button>
              {scale.centsAuth && (
                <>
                  <button onClick={() => setAuthentic(!authentic)} style={btnStyle(authentic, fam.color)}>
                    {authentic ? "◉" : "○"} {scale.authLabel || "Authentic tuning"}
                  </button>
                  <button onClick={abCompare} style={btnStyle(false)}>A/B the difference</button>
                </>
              )}
              <select value={tonicMidi} onChange={(e) => setTonicMidi(+e.target.value)}
                style={{ ...MONO, background: "#14161C", color: "#C9CDD9", border: "1px solid #3A4050", borderRadius: 10, padding: "8px 10px", fontSize: 13 }}>
                {TONICS.map((t) => <option key={t.midi} value={t.midi}>tonic: {t.label}</option>)}
              </select>
            </div>
          </div>

          <p style={{ fontSize: 12, color: "#5A5F70", textAlign: "center", marginTop: 18, lineHeight: 1.6 }}>
            Microtonal values follow published measurements (Sethares 2005 · Cutting 2018 · Surjodiningrat 1972 · Bhatkhande shruti positions).
            Emotional characters are cultural associations, not universals. Tap any note, key, or fret to hear it.
          </p>
        </div>
      )}
    </div>
  );
}
