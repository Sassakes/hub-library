// Le parcours « Le desk order flow » : ses leçons et ses étapes, dans l'ordre.
// Fichier PUR, comme lib/curriculum.js, qui le reprend (le middleware lit les deux).

const L = (path, title, summary) => ({ path, title, summary });

export const DESK_LESSONS = {
  "desk-ecran": L(
    "order-flow-desk",
    { fr: "Ton desk : un écran, quatre questions", en: "Your desk: one screen, four questions", es: "Tu desk: una pantalla, cuatro preguntas", de: "Dein Desk: ein Bildschirm, vier Fragen" },
    {
      fr: "Chart GEX Ultimate à gauche, Footprint au centre, DOM et tape à droite : ce que chacun répond, et dans quel ordre.",
      en: "GEX Ultimate Chart on the left, Footprint in the middle, DOM and tape on the right: what each one answers, and in what order.",
      es: "Gráfico GEX Ultimate a la izquierda, Footprint en el centro, DOM y tape a la derecha: qué responde cada uno y en qué orden.",
      de: "GEX Ultimate Chart links, Footprint in der Mitte, DOM und Tape rechts: was jedes beantwortet und in welcher Reihenfolge.",
    }
  ),
  "desk-configurations": L(
    "desk-layouts",
    { fr: "Quatre desks à recopier", en: "Four desks to copy", es: "Cuatro desks para copiar", de: "Vier Desks zum Nachbauen" },
    {
      fr: "Desk complet, scalp, deux écrans, téléphone : la disposition et chaque réglage, prêts à recopier.",
      en: "Full desk, scalp, two screens, phone: the layout and every setting, ready to copy.",
      es: "Desk completo, scalp, dos pantallas, teléfono: la disposición y cada ajuste, listos para copiar.",
      de: "Komplettes Desk, Scalp, zwei Bildschirme, Handy: Aufteilung und jede Einstellung, fertig zum Übernehmen.",
    }
  ),
  "desk-footprint": L(
    "footprint-live",
    { fr: "Le Footprint, tick après tick", en: "The Footprint, tick by tick", es: "El Footprint, tick a tick", de: "Der Footprint, Tick für Tick" },
    {
      fr: "Une bougie se construit sous tes yeux : ventes, achats, POC, déséquilibres, delta, enchère inachevée.",
      en: "A candle builds before your eyes: sells, buys, POC, imbalances, delta, unfinished auction.",
      es: "Una vela se construye ante tus ojos: ventas, compras, POC, desequilibrios, delta, subasta inacabada.",
      de: "Eine Kerze entsteht vor deinen Augen: Verkäufe, Käufe, POC, Imbalances, Delta, unfertige Auktion.",
    }
  ),
  "desk-dom": L(
    "dom",
    { fr: "Le DOM, colonne par colonne", en: "The DOM, column by column", es: "El DOM, columna a columna", de: "Das DOM, Spalte für Spalte" },
    {
      fr: "Ce qui attend, ce qui vient d'être échangé, ce qui a été ajouté ou retiré : lire le carnet sans se noyer.",
      en: "What is waiting, what just traded, what was added or pulled: read the book without drowning in it.",
      es: "Lo que espera, lo que se acaba de negociar, lo que se añadió o se retiró: leer el libro sin ahogarse.",
      de: "Was wartet, was gerade gehandelt wurde, was dazukam oder verschwand: das Orderbuch lesen, ohne darin unterzugehen.",
    }
  ),
  "desk-tape": L(
    "tape-reading",
    { fr: "La tape et sa vitesse", en: "The tape and its speed", es: "La tape y su velocidad", de: "Das Tape und sein Tempo" },
    {
      fr: "Rythme, frappes, niveaux disputés, verdict : savoir en trois secondes qui tape et si ça paie.",
      en: "Rhythm, hits, battle levels, verdict: know within three seconds who is hitting and whether it pays.",
      es: "Ritmo, agresión, niveles en disputa, veredicto: saber en tres segundos quién golpea y si da fruto.",
      de: "Rhythmus, Aggression, umkämpfte Niveaus, Urteil: in drei Sekunden wissen, wer zuschlägt und ob es sich auszahlt.",
    }
  ),
  "desk-atlas": L(
    "screen-atlas",
    { fr: "L'atlas : chaque signe de l'écran", en: "The atlas: every sign on the screen", es: "El atlas: cada signo de la pantalla", de: "Der Atlas: jedes Zeichen auf dem Bildschirm" },
    {
      fr: "Quarante-huit signes du Chart, du Footprint, du DOM et de la tape, en images : ce que c'est, et ce que tu en fais.",
      en: "Forty-eight signs from the Chart, Footprint, DOM and tape, in pictures: what each one is, and what to do with it.",
      es: "Cuarenta y ocho signos del Gráfico, el Footprint, el DOM y la tape, en imágenes: qué es cada uno y qué haces con él.",
      de: "Achtundvierzig Zeichen aus Chart, Footprint, DOM und Tape in Bildern: was es ist und was du damit machst.",
    }
  ),
  "desk-effort": L(
    "effort-and-result",
    { fr: "Effort et résultat", en: "Effort and result", es: "Esfuerzo y resultado", de: "Aufwand und Ergebnis" },
    {
      fr: "Delta et prix ne disent pas la même chose, et c'est tout l'intérêt : l'effort qui paie, l'effort perdu, le vide.",
      en: "Delta and price don't say the same thing, and that is the whole point: effort that pays, effort wasted, vacuum.",
      es: "Delta y precio no dicen lo mismo, y ahí está la gracia: el esfuerzo que da fruto, el esfuerzo perdido, el vacío.",
      de: "Delta und Preis sagen nicht dasselbe, und genau darum geht es: Aufwand, der sich lohnt, verlorener Aufwand, Vakuum.",
    }
  ),
  "desk-absorption": L(
    "absorption",
    { fr: "L'absorption", en: "Absorption", es: "La absorción", de: "Absorption" },
    {
      fr: "Beaucoup d'effort, aucun résultat : la voir au même instant dans le Chart, le Footprint, le DOM et la tape.",
      en: "Big effort, no result: see it at the same instant in the Chart, the Footprint, the DOM and the tape.",
      es: "Mucho esfuerzo, ningún resultado: verla en el mismo instante en el Gráfico, el Footprint, el DOM y la tape.",
      de: "Viel Aufwand, kein Ergebnis: im selben Moment in Chart, Footprint, DOM und Tape sehen.",
    }
  ),
  "desk-iceberg": L(
    "iceberg-orders",
    { fr: "L'iceberg", en: "Iceberg orders", es: "Los icebergs", de: "Iceberg-Orders" },
    {
      fr: "Il montre douze contrats et en prend huit cents : repérer l'ordre caché, et savoir ce que vaut sa rupture.",
      en: "It shows twelve contracts and takes eight hundred: spot the hidden order, and know what its break is worth.",
      es: "Muestra doce contratos y toma ochocientos: detectar la orden oculta y saber qué vale su ruptura.",
      de: "Sie zeigt zwölf Kontrakte und nimmt achthundert: die versteckte Order erkennen und wissen, was ihr Bruch wert ist.",
    }
  ),
  "desk-desequilibres": L(
    "stacked-imbalances",
    { fr: "Déséquilibres empilés et retest", en: "Stacked imbalances and the retest", es: "Desequilibrios apilados y retest", de: "Gestapelte Imbalances und der Retest" },
    {
      fr: "Trois rangées où un camp écrase l'autre laissent une zone : la tracer, l'attendre, et la jeter quand elle meurt.",
      en: "Three rows where one side crushes the other leave a zone: draw it, wait for it, and bin it when it dies.",
      es: "Tres filas donde un bando aplasta al otro dejan una zona: trazarla, esperarla y descartarla cuando muere.",
      de: "Drei Zeilen, in denen eine Seite die andere erdrückt, hinterlassen eine Zone: einzeichnen, abwarten, verwerfen, wenn sie stirbt.",
    }
  ),
  "desk-epuisement": L(
    "exhaustion",
    { fr: "L'épuisement", en: "Exhaustion", es: "El agotamiento", de: "Erschöpfung" },
    {
      fr: "Le prix monte encore, mais plus personne ne suit : enchère finie, delta qui fond, vitesse qui tombe.",
      en: "Price still climbs, but nobody follows: finished auction, fading delta, falling speed.",
      es: "El precio aún sube, pero ya nadie lo sigue: subasta terminada, delta que se apaga, velocidad que cae.",
      de: "Der Preis steigt noch, aber keiner folgt mehr: fertige Auktion, schwindendes Delta, sinkendes Tempo.",
    }
  ),
  "desk-pieges": L(
    "trapped-traders",
    { fr: "Les traders piégés", en: "Trapped traders", es: "Los traders atrapados", de: "Gefangene Trader" },
    {
      fr: "Ils ont acheté le plus haut, le prix est reparti sans eux : pourquoi leur prix d'entrée devient un niveau.",
      en: "They bought the high and price left without them: why their entry becomes a level.",
      es: "Compraron el máximo y el precio se fue sin ellos: por qué su entrada se convierte en un nivel.",
      de: "Sie haben das Hoch gekauft, und der Preis ging ohne sie: warum ihr Einstieg zu einem Level wird.",
    }
  ),
  "desk-murs": L(
    "walls-and-pulled-orders",
    { fr: "Murs affichés, ordres retirés", en: "Displayed walls, pulled orders", es: "Muros mostrados, órdenes retiradas", de: "Angezeigte Wände, zurückgezogene Orders" },
    {
      fr: "Une grosse taille au carnet n'est qu'une promesse : reconnaître celle qui encaisse et celle qui s'enfuit.",
      en: "A big size in the book is only a promise: tell the one that takes hits from the one that runs away.",
      es: "Un gran tamaño en el libro es solo una promesa: distinguir el que encaja golpes del que huye.",
      de: "Eine große Order im Buch ist nur ein Versprechen: die, die einsteckt, von der unterscheiden, die davonläuft.",
    }
  ),
  "desk-rebond": L(
    "put-wall-bounce",
    { fr: "Plan 1 : le rebond sur un Put Wall", en: "Plan 1: the Put Wall bounce", es: "Plan 1: el rebote en un Put Wall", de: "Plan 1: der Abpraller an der Put Wall" },
    {
      fr: "En gamma long, du premier contact à la sortie : ce qu'on attend, où on entre, où on a tort.",
      en: "In long gamma, from first touch to exit: what you wait for, where you get in, where you are wrong.",
      es: "En gamma largo, del primer contacto a la salida: qué se espera, dónde se entra, dónde te equivocas.",
      de: "In Long Gamma, von der ersten Berührung bis zum Ausstieg: worauf man wartet, wo man einsteigt, wo man falschliegt.",
    }
  ),
  "desk-cassure": L(
    "accepted-break",
    { fr: "Plan 2 : la cassure acceptée", en: "Plan 2: the accepted break", es: "Plan 2: la ruptura aceptada", de: "Plan 2: der akzeptierte Bruch" },
    {
      fr: "En gamma court, un mur cède, le marché s'installe dessous, puis revient le tester : la séquence entière.",
      en: "In short gamma, a wall gives way, the market settles below it, then comes back to test it: the full sequence.",
      es: "En gamma corto, un muro cede, el mercado se instala debajo y vuelve a probarlo: la secuencia completa.",
      de: "In Short Gamma gibt eine Wand nach, der Markt richtet sich darunter ein und testet sie dann von unten: der ganze Ablauf.",
    }
  ),
  "desk-fausse-cassure": L(
    "failed-break",
    { fr: "Plan 3 : la fausse cassure", en: "Plan 3: the failed break", es: "Plan 3: la falsa ruptura", de: "Plan 3: der Fehlausbruch" },
    {
      fr: "Le Call Wall saute, le volume explose, et rien ne suit : reconnaître le piège et attendre le bon retour.",
      en: "The Call Wall pops, volume explodes, and nothing follows: spot the trap and wait for the right return.",
      es: "Salta el Call Wall, explota el volumen y nada sigue: reconocer la trampa y esperar el regreso correcto.",
      de: "Die Call Wall fällt, das Volumen explodiert, und nichts folgt: die Falle erkennen und auf die richtige Rückkehr warten.",
    }
  ),
  "desk-repli": L(
    "trend-pullback",
    { fr: "Plan 4 : le repli de tendance", en: "Plan 4: the trend pullback", es: "Plan 4: el retroceso en tendencia", de: "Plan 4: der Rücksetzer im Trend" },
    {
      fr: "Rejoindre un mouvement déjà parti, sur un retour calme vers la zone que les vendeurs ont laissée.",
      en: "Join a move that has already left, on a quiet return to the zone sellers left behind.",
      es: "Subirse a un movimiento ya iniciado, en un regreso tranquilo a la zona que dejaron los vendedores.",
      de: "Auf eine Bewegung aufspringen, die schon läuft: bei ruhiger Rückkehr in die Zone, die die Verkäufer hinterlassen haben.",
    }
  ),
  "desk-seance": L(
    "full-session",
    { fr: "Une séance entière, minute par minute", en: "A full session, minute by minute", es: "Una sesión completa, minuto a minuto", de: "Eine ganze Session, Minute für Minute" },
    {
      fr: "De la préparation à la dernière décision : ce qu'on regarde, ce qu'on ignore, et les trois fois où l'on agit.",
      en: "From preparation to the last decision: what you watch, what you ignore, and the three times you act.",
      es: "De la preparación a la última decisión: qué se mira, qué se ignora y las tres veces que se actúa.",
      de: "Von der Vorbereitung bis zur letzten Entscheidung: was man beachtet, was man ignoriert und die drei Male, in denen man handelt.",
    }
  ),
  "desk-entrainement": L(
    "training-room",
    { fr: "La salle d'entraînement", en: "The training room", es: "La sala de entrenamiento", de: "Der Trainingsraum" },
    {
      fr: "Huit situations filmées qui s'arrêtent au moment de décider. À toi de choisir, puis la suite se joue.",
      en: "Eight filmed situations that stop at the moment of decision. You choose, then the rest plays out.",
      es: "Ocho situaciones filmadas que se detienen en el momento de decidir. Tú eliges y luego sigue la escena.",
      de: "Acht gefilmte Situationen, die im Moment der Entscheidung anhalten. Du wählst, dann läuft der Rest.",
    }
  ),
  "desk-routine": L(
    "thirty-day-plan",
    { fr: "Mémo et plan de 30 jours", en: "Cheat sheet and 30-day plan", es: "Chuleta y plan de 30 días", de: "Spickzettel und 30-Tage-Plan" },
    {
      fr: "Tout le parcours sur une page, et quatre semaines pour en faire un réflexe : observer, noter, simuler, agir.",
      en: "The whole track on one page, and four weeks to make it a reflex: watch, note, simulate, act.",
      es: "Todo el recorrido en una página y cuatro semanas para convertirlo en reflejo: observar, anotar, simular, actuar.",
      de: "Der ganze Pfad auf einer Seite und vier Wochen, um daraus einen Reflex zu machen: beobachten, notieren, simulieren, handeln.",
    }
  ),
};

/** Les quatre étapes du parcours : la première leçon de chacune, et ce qu'on sait faire à la fin. */
export const DESK_STAGES = [
  {
    from: "desk-ecran",
    name: { fr: "Installer ton desk", en: "Set up your desk", es: "Monta tu desk", de: "Richte dein Desk ein" },
    text: {
      fr: "Quatre modules, une disposition, et ce que chacun sait dire.",
      en: "Four modules, one layout, and what each one can tell you.",
      es: "Cuatro módulos, una disposición y lo que cada uno sabe decir.",
      de: "Vier Module, eine Aufteilung und was jedes davon sagen kann.",
    },
  },
  {
    from: "desk-effort",
    name: { fr: "Reconnaître les signaux", en: "Recognise the signals", es: "Reconoce las señales", de: "Erkenne die Signale" },
    text: {
      fr: "Sept signaux, chacun vu au même instant dans tous les modules.",
      en: "Seven signals, each seen at the same instant in every module.",
      es: "Siete señales, cada una vista en el mismo instante en todos los módulos.",
      de: "Sieben Signale, jedes im selben Moment in allen Modulen gesehen.",
    },
  },
  {
    from: "desk-rebond",
    name: { fr: "Suivre un plan", en: "Follow a plan", es: "Sigue un plan", de: "Folge einem Plan" },
    text: {
      fr: "Quatre plans complets sur un niveau gamma, du contexte à la sortie.",
      en: "Four complete plans on a gamma level, from context to exit.",
      es: "Cuatro planes completos en un nivel gamma, del contexto a la salida.",
      de: "Vier komplette Pläne an einem Gamma-Level, vom Kontext bis zum Ausstieg.",
    },
  },
  {
    from: "desk-seance",
    name: { fr: "Tenir une séance", en: "Run a session", es: "Lleva una sesión", de: "Durch die Session" },
    text: {
      fr: "Une séance entière, puis à toi de décider.",
      en: "A full session, then it's your turn to decide.",
      es: "Una sesión completa, y luego te toca decidir.",
      de: "Eine ganze Session, dann entscheidest du.",
    },
  },
];

export const DESK_TRACK = {
  key: "desk",
  was: "DESK",
  group: "apply",
  name: { fr: "Le desk order flow", en: "The order flow desk", es: "El desk de order flow", de: "Das Orderflow-Desk" },
  text: {
    fr: "GexDash filmé en pleine séance : le Chart GEX Ultimate, le Footprint, le DOM et la tape, lus ensemble. Du premier réglage à la séance complète.",
    en: "GexDash filmed mid-session: the GEX Ultimate Chart, the Footprint, the DOM and the tape, read together. From the first setting to a full session.",
    es: "GexDash filmado en plena sesión: el Gráfico GEX Ultimate, el Footprint, el DOM y la tape, leídos juntos. Del primer ajuste a la sesión completa.",
    de: "GexDash mitten in der Session gefilmt: der GEX Ultimate Chart, der Footprint, das DOM und das Tape, zusammen gelesen. Von der ersten Einstellung bis zur ganzen Session.",
  },
  line: { fr: "Installer son écran, puis tout lire ensemble.", en: "Set up your screen, then read it all together.", es: "Montar tu pantalla y leerlo todo junto.", de: "Den Bildschirm einrichten, dann alles zusammen lesen." },
  live: "https://www.gexdash.app/order-flow",
  film: "configurations",
  stages: DESK_STAGES,
};
