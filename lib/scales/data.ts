// Scale dataset for the World Scales explorer — ported verbatim (structure and
// numeric values) from reference/world-scales-academy.jsx, with all
// user-facing text translated to neutral Spanish. Audio and visuals derive
// entirely from each record's `cents[]`.
import type { Family, FamilyId, Scale, Tonic } from "./types";

export const FAMILIES: Record<FamilyId, Family> = {
  western: { label: "Occidental", color: "#E3B341" },
  pentatonic: { label: "Pentatónica", color: "#7BC49A" },
  blues: { label: "Blues", color: "#7A9BD8" },
  maqam: { label: "Maqam", color: "#D08770" },
  indian: { label: "India", color: "#C879B8" },
  eastasian: { label: "Asia Oriental", color: "#6FC3C9" },
  gamelan: { label: "Gamelán", color: "#9DB25C" },
  other: { label: "Encrucijada", color: "#A48BE0" },
};

export const SCALES: Scale[] = [
  {
    id: "major", name: "Mayor (jónico)", family: "western", cents: [0, 200, 400, 500, 700, 900, 1100, 1200],
    centsAuth: [0, 204, 386, 498, 702, 884, 1088, 1200], authLabel: "Entonación justa",
    labels: ["1", "2", "3", "4", "5", "6", "7", "8"], year: 1547, region: "Europa", figures: "Glareano · Rameau",
    story: "Glareano lo llamó jónico en 1547, y hacia 1700 se convirtió en el modo por defecto de la tonalidad occidental. Sus raíces de entonación justa se remontan a la teoría griega.",
    teen: "La 'configuración de fábrica' de la música occidental: si una canción suena luminosa y resuelta, probablemente sea esta escala.",
    character: "Brillante, resuelta, estable: el sonido del 'hogar'.", hear: "Ode to Joy · la mayoría de las canciones pop",
  },
  {
    id: "nat-minor", name: "Menor natural (eólico)", family: "western", cents: [0, 200, 300, 500, 700, 800, 1000, 1200],
    labels: ["1", "2", "♭3", "4", "5", "♭6", "♭7", "8"], year: 1547, region: "Europa", figures: "Glareano",
    story: "Idéntica al modo eclesiástico eólico, Glareano la elevó a modo completo en 1547 y terminó fusionada en el sistema mayor/menor.",
    teen: "Toma la escala mayor, baja tres notas y de repente todo suena a día lluvioso. Mismos ingredientes, ánimo opuesto.",
    character: "Triste, seria, introspectiva.", hear: "Losing My Religion · escenas tristes de películas",
  },
  {
    id: "harm-minor", name: "Menor armónica", family: "western", cents: [0, 200, 300, 500, 700, 800, 1100, 1200],
    labels: ["1", "2", "♭3", "4", "5", "♭6", "7", "8"], year: 1722, region: "Europa", figures: "Época de Rameau",
    story: "Menor con la séptima elevada para que el acorde dominante tire hacia la tónica: el motor de la armonía clásica en tonalidades menores.",
    teen: "Menor, pero con una nota estirada hacia arriba para que el regreso a la tónica pegue más fuerte. Bonus: ambiente instantáneo de castillo de vampiros.",
    character: "Dramática; el salto amplio entre ♭6 y 7 suena 'exótico' para el oído occidental.", hear: "Tocatas de Bach · metal neoclásico",
  },
  {
    id: "mel-minor", name: "Menor melódica", family: "western", cents: [0, 200, 300, 500, 700, 900, 1100, 1200],
    labels: ["1", "2", "♭3", "4", "5", "6", "7", "8"], year: 1722, region: "Europa", figures: "—",
    story: "Eleva el 6 y el 7 en sentido ascendente para suavizar la melodía; el jazz adoptó la forma ascendente en ambas direcciones ('menor de jazz').",
    teen: "El salto incómodo de la menor armónica, pero suavizado. Los músicos de jazz viven aquí.",
    character: "Menor fluida con una mitad superior luminosa.", hear: "Pilar de la improvisación de jazz",
  },
  {
    id: "dorian", name: "Dórico", family: "western", cents: [0, 200, 300, 500, 700, 900, 1000, 1200],
    labels: ["1", "2", "♭3", "4", "5", "6", "♭7", "8"], year: 1025, region: "Europa medieval", figures: "Guido de Arezzo",
    story: "Pilar del sistema de canto medieval, documentado hacia el año 1000; los teóricos del Renacimiento describían su carácter como grave y majestuoso.",
    teen: "Menor pero extrañamente esperanzadora, como música triste que decidió que todo va a salir bien. La usaban los monjes; también Daft Punk.",
    character: "La 'menor esperanzadora': menor con la sexta elevada.", hear: "Scarborough Fair · So What · Get Lucky",
  },
  {
    id: "phrygian", name: "Frigio", family: "western", cents: [0, 100, 300, 500, 700, 800, 1000, 1200],
    labels: ["1", "♭2", "♭3", "4", "5", "♭6", "♭7", "8"], year: 1025, region: "Europa medieval", figures: "Guido de Arezzo",
    story: "Modo eclesiástico con la segunda bemolizada; su carácter renacentista: belicoso, agitado. Siglos después se convirtió en la columna vertebral del flamenco y el metal.",
    teen: "Esa segunda nota aplastada = amenaza instantánea. Tanto los riffs de metal como el flamenco corren sobre ella.",
    character: "Oscura, tensa, con tinte español.", hear: "Flamenco · riffs de thrash metal",
  },
  {
    id: "lydian", name: "Lidio", family: "western", cents: [0, 200, 400, 600, 700, 900, 1100, 1200],
    labels: ["1", "2", "3", "♯4", "5", "6", "7", "8"], year: 1025, region: "Europa medieval", figures: "Guido de Arezzo",
    story: "Mayor con la cuarta elevada: un modo eclesiástico que renació como el sonido de 'maravilla' de las bandas sonoras de cine.",
    teen: "Mayor con una nota flotando hacia arriba: el sonido de los sueños de volar y la magia del cine.",
    character: "Onírica, flotante, ingrávida.", hear: "The Simpsons theme · E.T. Flying Theme",
  },
  {
    id: "mixolydian", name: "Mixolidio", family: "western", cents: [0, 200, 400, 500, 700, 900, 1000, 1200],
    labels: ["1", "2", "3", "4", "5", "6", "♭7", "8"], year: 1025, region: "Europa medieval", figures: "Guido de Arezzo",
    story: "Mayor con la séptima bemol; modo de canto que se convirtió en el caballo de batalla del folk, el blues-rock y la música celta.",
    teen: "La escala mayor que cambió el traje por una campera de cuero. La mitad del rock clásico está hecho de esto.",
    character: "Mayor terrenal, con sabor a blues.", hear: "Sweet Home Alabama · Norwegian Wood",
  },
  {
    id: "locrian", name: "Locrio", family: "western", cents: [0, 100, 300, 500, 600, 800, 1000, 1200],
    labels: ["1", "♭2", "♭3", "4", "♭5", "♭6", "♭7", "8"], year: 1547, region: "Europa", figures: "Glareano (la nombró)",
    story: "La rotación diatónica con la quinta disminuida: nombrada pero descartada como inutilizable durante siglos, hasta que el jazz le encontró un lugar.",
    teen: "La escala sin piso: hasta su nota 'de origen' se siente mal. Los músicos se retan entre sí a componer canciones con ella.",
    character: "Inestable, irresuelta, sin piso.", hear: "Jazz m7♭5 lines · Army of Me (Björk)",
  },
  {
    id: "chromatic", name: "Cromática", family: "western", cents: [0, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100, 1200],
    labels: ["1", "♭2", "2", "♭3", "3", "4", "♭5", "5", "♭6", "6", "♭7", "7", "8"], year: 1908, region: "Europa", figures: "Schoenberg",
    story: "Los doce semitonos de temperamento igual. El serialismo de Schoenberg la convirtió en un universo compositivo propio.",
    teen: "Todas las teclas del piano, sin favoritismos. Tensión pura, como una frase sin puntuación.",
    character: "Sin centro; color y tensión puros.", hear: "Flight of the Bumblebee",
  },
  {
    id: "wholetone", name: "Tonos enteros", family: "western", cents: [0, 200, 400, 600, 800, 1000, 1200],
    labels: ["1", "2", "3", "♯4", "♯5", "♭7", "8"], year: 1885, region: "Rusia / Francia", figures: "Rimsky-Kórsakov · Debussy",
    story: "Seis tonos enteros iguales; formalizada en la enseñanza de Rimsky-Kórsakov (1885), y convertida en icónica por Voiles de Debussy (1910).",
    teen: "Todos los pasos tienen el mismo tamaño, así que el oído no encuentra el suelo. Los dibujos animados la usan para secuencias de sueños: la vas a reconocer al instante.",
    character: "Ambigua, onírica, sin lugar donde aterrizar.", hear: "Voiles (Debussy) · secuencias de sueños",
  },
  {
    id: "maj-pent", name: "Pentatónica mayor", family: "pentatonic", cents: [0, 200, 400, 700, 900, 1200],
    centsAuth: [0, 204, 386, 702, 884, 1200], authLabel: "Entonación justa",
    labels: ["1", "2", "3", "5", "6", "8"], year: -700, region: "Mundial", figures: "Bernstein: un 'universal músico-lingüístico'",
    story: "Apila cuatro quintas justas y pliégalas dentro de una octava: obtienes esta escala. Culturas de todos los continentes la descubrieron de forma independiente.",
    teen: "La escala que la humanidad no deja de reinventar: China, Escocia, África occidental, los Andes, todos por separado. La vas a construir tú mismo en la Lección 3.",
    character: "Abierta, brillante, cantable; al no tener semitonos, nada choca.", hear: "Amazing Grace · Oh! Susanna",
  },
  {
    id: "min-pent", name: "Pentatónica menor", family: "pentatonic", cents: [0, 300, 500, 700, 1000, 1200],
    labels: ["1", "♭3", "4", "5", "♭7", "8"], year: -700, region: "Mundial", figures: "—",
    story: "La rotación relativa menor de la pentatónica mayor; a través de la tradición de África occidental se convirtió en la semilla del blues.",
    teen: "LA escala de los solos de guitarra. Aprende estas cinco notas y esta noche ya puedes improvisar sobre la mayoría de las canciones de rock.",
    character: "Con alma, con sabor a blues, infinitamente maleable.", hear: "Prácticamente todos los solos de guitarra de rock",
  },
  {
    id: "blues", name: "Escala de blues", family: "blues", cents: [0, 300, 500, 600, 700, 1000, 1200],
    centsAuth: [0, 319, 500, 583, 700, 1018, 1200], authLabel: "Notas azules medidas (Cutting 2018)",
    labels: ["1", "♭3", "4", "♭5", "5", "♭7", "8"], year: 1900, region: "Sur de Estados Unidos", figures: "Cantos de trabajo → W.C. Handy",
    story: "Nacida en comunidades afroamericanas a partir de cantos de trabajo y espirituales: la entonación flexible de África occidental chocando con los instrumentos de afinación fija de Europa. Grabaciones medidas ubican la tercera 'azul' cerca de los 319¢, no en los 300¢ del piano.",
    teen: "Las notas azules viven ENTRE las teclas del piano: los cantantes se deslizaban hasta ellas, el piano no podía seguirlos, y esa fricción se convirtió en el sonido del blues, el rock y todo lo que vino después. Presiona A/B para escucharlo.",
    character: "Melancolía y desafío a la vez; la nota doblada es el mensaje.", hear: "Robert Johnson · todo el blues que vino después", tuningVaries: true,
  },
  {
    id: "rast", name: "Maqam Rast", family: "maqam", cents: [0, 200, 350, 500, 700, 900, 1050, 1200],
    labels: ["1", "2", "n3", "4", "5", "6", "n7", "8"], year: 1250, region: "Medio Oriente", figures: "Al-Farabi · Safi al-Din al-Urmawi",
    story: "El 'maqam madre'. Su tercera neutra (~350¢) se ubica entre mayor y menor: una nota que el piano no puede tocar. La teoría recorre desde Al-Farabi (siglo X) hasta el sistema de 17 tonos de al-Urmawi (siglo XIII).",
    teen: "Su tercera nota está EXACTAMENTE entre la alegría de la mayor y la tristeza de la menor: un matiz que los pianos occidentales literalmente no pueden expresar. Activa el bordón y tócala.",
    character: "Noble, orgulloso, edificante.", hear: "Umm Kulthum · recitación coránica", tuningVaries: true, microtonal: true,
  },
  {
    id: "bayati", name: "Maqam Bayati", family: "maqam", cents: [0, 150, 300, 500, 700, 800, 1000, 1200],
    labels: ["1", "n2", "♭3", "4", "5", "♭6", "♭7", "8"], year: 1250, region: "Medio Oriente", figures: "Tradición de al-Urmawi",
    story: "Se abre con una segunda neutra (~150¢). El maqam más común de la música vocal árabe.",
    teen: "Empieza con un paso a mitad de camino que ningún piano posee. La escala más cantada del mundo árabe.",
    character: "Cálido, íntimo: 'el maqam de la conversación privada'.", hear: "Abdel Halim Hafez · canción levantina", tuningVaries: true, microtonal: true,
  },
  {
    id: "hijaz", name: "Maqam Hijaz", family: "maqam", cents: [0, 100, 400, 500, 700, 800, 1000, 1200],
    centsAuth: [0, 151, 418, 498, 702, 800, 1000, 1200], authLabel: "Justa histórica (al-Shirazi, siglo XIII)",
    labels: ["1", "♭2", "3", "4", "5", "♭6", "♭7", "8"], year: 1250, region: "Medio Oriente", figures: "Qutb al-Din al-Shirazi",
    story: "La segunda aumentada distintiva, pero los intérpretes la estrechan más que la versión del piano: ♭2 elevada, 3 bajada. El mismo patrón aparece en el klezmer, el flamenco y el Basant Mukhari indio.",
    teen: "La escala de 'película del desierto', salvo que los intérpretes reales aprietan su gran salto más de lo que cualquier piano puede. Compárala con la Frigia dominante en la rueda: la misma forma, distintos continentes.",
    character: "Añoranza, anhelo espiritual, distancia.", hear: "Misirlou · adhan (llamado a la oración)", tuningVaries: true, microtonal: true,
  },
  {
    id: "bilawal", name: "Bilawal Thaat", family: "indian", cents: [0, 204, 386, 498, 702, 884, 1088, 1200],
    labels: ["S", "R", "G", "M", "P", "D", "N", "S'"], year: 1910, region: "India", figures: "Bhatkhande · Bharata (raíces)",
    story: "Una de las diez escalas madre de Bhatkhande (principios del siglo XX), con raíces en el Natyashastra de Bharata (~200 a. C.). Afinada en entonación justa contra el bordón de la tanpura.",
    teen: "Se parece a la escala mayor, pero afinada de forma MÁS pura: anclada al bordón con proporciones matemáticamente perfectas. Activa el bordón y compárala con la mayor simple.",
    character: "Matutina; devocional, reposada.", hear: "Raga Alhaiya Bilawal", tuningVaries: true,
  },
  {
    id: "kafi", name: "Kafi Thaat", family: "indian", cents: [0, 204, 316, 498, 702, 884, 996, 1200],
    labels: ["S", "R", "g", "M", "P", "D", "n", "S'"], year: 1910, region: "India", figures: "Bhatkhande",
    story: "Komal Ga y komal Ni: la forma dórica en afinación de shruti. Hogar de muchos ragas semiclásicos y folclóricos.",
    teen: "La prima india del modo dórico, afinada al bordón. Clima de tarde de monzón.",
    character: "Dulce, romántica.", hear: "Raga Kafi · repertorio thumri", tuningVaries: true,
  },
  {
    id: "bhairav", name: "Bhairav Thaat", family: "indian", cents: [0, 112, 386, 498, 702, 814, 1088, 1200],
    labels: ["S", "r", "G", "M", "P", "d", "N", "S'"], year: 1910, region: "India", figures: "Bhatkhande",
    story: "Komal Re y komal Dha, tradicionalmente cantados con una oscilación lenta (andolan). El 'rey de los ragas del amanecer'.",
    teen: "Se interpreta al amanecer desde hace más de mil años. Dos notas se asientan bajas y pesadas: los cantantes las hacen vibrar lentamente, como el calor que distorsiona el aire.",
    character: "Solemne, meditativo, con aire ancestral.", hear: "Raga Bhairav al amanecer", tuningVaries: true,
  },
  {
    id: "bhairavi-th", name: "Bhairavi Thaat", family: "indian", cents: [0, 112, 316, 498, 702, 814, 1018, 1200],
    labels: ["S", "r", "g", "M", "P", "d", "n", "S'"], year: 1910, region: "India", figures: "Bhatkhande",
    story: "Los cuatro swaras móviles en komal: la forma frigia en entonación justa. Tradicionalmente, el raga de cierre de un concierto.",
    teen: "La escala de 'despedida': los conciertos indios tradicionalmente terminan con ella, como una música de créditos que te hace sentir todo a la vez.",
    character: "Profundamente emotiva, devocional.", hear: "Raga Bhairavi · Bhimsen Joshi", tuningVaries: true,
  },
  {
    id: "gong", name: "Modo Gong (宫)", family: "eastasian", cents: [0, 204, 408, 702, 906, 1200],
    labels: ["gong", "shang", "jue", "zhi", "yu", "gong'"], year: -600, region: "China", figures: "Guanzi (método sanfen sunyi)",
    story: "Los cinco tonos fueron nombrados antes del ~476 a. C. y derivados mediante el método sanfen sunyi de ciclo de quintas. Cada tono se asociaba a un elemento, un órgano y un rol social.",
    teen: "Nombrado hace 2600 años: cada nota representaba un rango en la sociedad, desde el gobernante hacia abajo. Se construye con el mismo truco de apilar quintas que harás en la Lección 3.",
    character: "Equilibrado, ceremonial, abierto.", hear: "Mo Li Hua (Jasmine Flower)",
  },
  {
    id: "yo", name: "Escala Yo (陽)", family: "eastasian", cents: [0, 200, 500, 700, 900, 1200],
    labels: ["1", "2", "4", "5", "6", "8"], year: 800, region: "Japón", figures: "Tradición gagaku",
    story: "La pentatónica 'yang' luminosa de la música folclórica y festiva japonesa, sin semitonos.",
    teen: "La escala festiva y soleada de Japón: cero notas que choquen, pura energía de desfile callejero.",
    character: "Soleada, comunitaria, robusta.", hear: "Canciones folclóricas min'yō · Soran Bushi",
  },
  {
    id: "inscale", name: "Escala In (陰)", family: "eastasian", cents: [0, 100, 500, 700, 1000, 1200],
    labels: ["1", "♭2", "4", "5", "♭7", "8"], year: 1600, region: "Japón", figures: "Práctica de shamisen del período Edo",
    story: "La contraparte oscura 'yin', con semitonos: el sonido de la música de cámara de shamisen y koto.",
    teen: "La gemela en sombras de la escala Yo: cambia dos notas y el día de festival se convierte en una noche iluminada por faroles.",
    character: "Melancólica, introspectiva, nocturna.", hear: "Repertorio de koto y shamisen",
  },
  {
    id: "hirajoshi", name: "Hirajōshi", family: "eastasian", cents: [0, 200, 300, 700, 800, 1200],
    labels: ["1", "2", "♭3", "5", "♭6", "8"], year: 1650, region: "Japón", figures: "Yatsuhashi Kengyō",
    story: "Una afinación de koto adaptada de la práctica del shamisen por Yatsuhashi Kengyō en el siglo XVII.",
    teen: "Una afinación de koto de 400 años que los guitarristas de metal y surf no dejan de robar. Cinco notas = Japón cinematográfico instantáneo.",
    character: "Nostálgica, contemplativa, espaciosa.", hear: "Rokudan no Shirabe · préstamos del surf y el metal",
  },
  {
    id: "slendro", name: "Slendro", family: "gamelan", cents: [0, 231, 474, 717, 955, 1208],
    labels: ["1", "2", "3", "5", "6", "1'"], year: 800, region: "Java y Bali", figures: "Medición: Sethares 2005 · Kunst 1949",
    story: "Cinco pasos casi equidistantes (~240¢) y una octava estirada de ~1208¢, afinada para igualar el brillo inarmónico de los metalófonos de bronce. No hay dos gamelanes con la misma afinación; la variación (embat) es intencional.",
    teen: "Cinco pasos casi iguales que ignoran al piano por completo: hasta su octava está estirada más allá de lo 'normal'. Y cada orquesta de gamelán se afina distinto A PROPÓSITO. Las reglas son opcionales.",
    character: "Flotante, luminosa, completamente fuera de la gravedad occidental.", hear: "Gamelán javanés · angklung balinés",
    tuningVaries: true, microtonal: true, unmappable: true,
  },
  {
    id: "pelog", name: "Pelog", family: "gamelan", cents: [0, 120, 258, 539, 675, 785, 943, 1206],
    labels: ["1", "2", "3", "4", "5", "6", "7", "1'"], year: 800, region: "Java y Bali", figures: "Surjodiningrat et al. 1972",
    story: "Siete tonos desiguales (normalmente se usan cinco por pieza), con pasos pequeños de ~130¢ y grandes de ~270¢. Un relevamiento de 1972 sobre 27 gamelanes encontró una tendencia estadística hacia una división igual de 9 tonos.",
    teen: "Siete pasos completamente desparejos: saltitos diminutos junto a saltos gigantes. Suena 'mal' durante diez segundos y después se vuelve hipnótica para siempre.",
    character: "Solemne, refinada, ceremonial.", hear: "Gamelán de la corte javanesa",
    tuningVaries: true, microtonal: true, unmappable: true,
  },
  {
    id: "phryg-dom", name: "Frigia dominante", family: "other", cents: [0, 100, 400, 500, 700, 800, 1000, 1200],
    labels: ["1", "♭2", "3", "4", "5", "♭6", "♭7", "8"], year: 1492, region: "Mediterráneo y más allá", figures: "Diáspora sefardí · flamenco · klezmer",
    story: "Un mismo patrón de intervalos, muchos nombres: Hijaz, Freygish/Ahava Rabbah, Frigio flamenco, Basant Mukhari. Se difundió por la España morisca y la diáspora sefardí después de 1492.",
    teen: "Una escala, cinco nombres, cuatro continentes. Bodas judías, cuevas de flamenco, surf rock, Bollywood: las mismas siete notas. Prueba de que la música viaja más liviana que la gente.",
    character: "Tensa y festiva a la vez.", hear: "Hava Nagila · Misirlou · siguiriyas",
  },
  {
    id: "hung-minor", name: "Menor húngara", family: "other", cents: [0, 200, 300, 600, 700, 800, 1100, 1200],
    labels: ["1", "2", "♭3", "♯4", "5", "♭6", "7", "8"], year: 1850, region: "Europa central/oriental", figures: "Liszt · tradición romaní",
    story: "Dos segundas aumentadas; asociada con la música romaní y el idioma húngaro de Liszt.",
    teen: "DOS saltos dramáticos en lugar de uno: el sonido de violinistas virtuosos luciéndose a máxima velocidad.",
    character: "Oscura, virtuosa, teatral.", hear: "Liszt Hungarian Rhapsodies",
  },
  {
    id: "dbl-harm", name: "Mayor armónica doble", family: "other", cents: [0, 100, 400, 500, 700, 800, 1100, 1200],
    labels: ["1", "♭2", "3", "4", "5", "♭6", "7", "8"], year: 1600, region: "Mediterráneo oriental", figures: "—",
    story: "A veces llamada la escala 'bizantina'; gemela de intervalos del thaat Bhairav y pariente cercana del Hijaz Kar.",
    teen: "Todas las escenas de 'templo antiguo' del cine, condensadas en una sola escala.",
    character: "Ornamentada, ceremonial.", hear: "Bandas sonoras de 'mundo antiguo'",
  },
  {
    id: "tizita", name: "Tizita Qenet", family: "other", cents: [0, 200, 400, 700, 900, 1200],
    labels: ["1", "2", "3", "5", "6", "8"], year: 1960, region: "Etiopía", figures: "Ashenafi Kebede (codificación)",
    story: "Uno de los cuatro modos qenet etíopes estandarizados en la década de 1960; misma forma que la pentatónica mayor pero tocada con un temperamento flexible propio. 'Tizita' significa memoria/nostalgia.",
    teen: "'Tizita' significa literalmente nostalgia: Etiopía le puso a toda una escala el nombre de la sensación de extrañar algo. Mismas notas que la pentatónica mayor, alma completamente distinta.",
    character: "La nostalgia hecha sonido.", hear: "Mulatu Astatke · baladas de ethio-jazz", tuningVaries: true,
  },
  {
    id: "ambassel", name: "Ambassel Qenet", family: "other", cents: [0, 100, 500, 700, 800, 1200],
    labels: ["1", "♭2", "4", "5", "♭6", "8"], year: 1960, region: "Etiopía", figures: "Tradición azmari",
    story: "Qenet hemitónico del canto de las tierras altas del norte, vehículo del verso heroico y narrativo.",
    teen: "La escala que los músicos narradores de Etiopía usan para relatar historias épicas de héroes.",
    character: "Digna, austera, narrativa.", hear: "Canto de juglares azmari", tuningVaries: true,
  },
];

// Re-exported from the shared note module so existing importers keep working.
export { NOTE_NAMES_EN as NOTE_NAMES } from "@/lib/notes";

export const TONICS: Tonic[] = [
  { label: "C3", midi: 48 }, { label: "D3", midi: 50 }, { label: "E3", midi: 52 },
  { label: "G3", midi: 55 }, { label: "A3", midi: 57 }, { label: "C4", midi: 60 },
];

export { midiFreq } from "@/lib/notes";

export const GLOSSARY: [string, string][] = [
  ["Altura tonal", "Qué tan agudo o grave es un sonido. Vibración más rápida = altura más aguda."],
  ["Octava", "La 'misma nota, pero más aguda': exactamente el doble de velocidad de vibración. Todas las culturas la perciben."],
  ["Semitono", "El paso más pequeño en un piano: teclas vecinas. Hay 12 en una octava."],
  ["Cents", "Regla de afinación ultra fina: 100 cents equivalen a 1 semitono, 1200 a una octava. Permite medir notas entre las teclas."],
  ["Tónica", "La nota base de la escala: donde las melodías se sienten resueltas. Marcada como '1' (o 'S') en toda la app."],
  ["Microtono", "Cualquier nota entre las teclas del piano. No está 'desafinada': está afinada según otro mapa."],
  ["Bordón", "Una nota base sostenida contra la cual se escucha todo lo demás. El ancla de la música india y de Medio Oriente."],
];

/** Wandering melodic line that lands home — hears like music, not a ladder. */
export function melodyPattern(n: number): number[] {
  const top = n - 1;
  const seq = [0];
  for (let i = 1; i < top; i++) {
    seq.push(i);
    if (i >= 2) seq.push(i - 1, i);
  }
  seq.push(top, top - 1, top - 2 >= 0 ? top - 2 : 0, top - 1, top, 0);
  return seq;
}

/** RAE-style era formatting: "a. C." / "d. C." with the mandated spaces. */
export function fmtYear(y: number): string {
  return y < 0 ? `${-y} a. C.` : `${y} d. C.`;
}
