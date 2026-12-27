// Le programme : comment le manifest se lit comme un parcours.
// Ce fichier ne modifie AUCUNE donnée du manifest (fichiers, ordre, catégories
// restent à l'admin). Il ajoute ce que l'admin ne porte pas : l'adresse, le
// titre et le résumé de chaque leçon dans les quatre langues.
//
// Fichier PUR (ni next/headers, ni cheerio) : le middleware le lit aussi.
//
// Une leçon absente d'ici s'affiche quand même : adresse = son slug, titre = celui
// de l'admin, résumé = le début de son texte. L'ajouter ici la rend complète.

import { DESK_LESSONS, DESK_TRACK } from "./desk.js";
import { SETUPS_LESSONS, SETUPS_TRACK } from "./setups.js";

const L = (path, title, summary, more = {}) => ({ path, title, summary, ...more });

export const LESSONS = {
  ...DESK_LESSONS,
  ...SETUPS_LESSONS,
  "orderflow-fondamentaux": L(
    "order-flow",
    { fr: "Order flow : les fondamentaux", en: "Order flow: the fundamentals", es: "Order flow: los fundamentos", de: "Orderflow: die Grundlagen" },
    {
      fr: "Qui fait bouger le prix, et comment le voir : carnet, tape, delta, icebergs, absorption.",
      en: "Who moves price, and how to see it: order book, tape, delta, icebergs, absorption.",
      es: "Quién mueve el precio y cómo verlo: libro de órdenes, tape, delta, icebergs, absorción.",
      de: "Wer den Preis bewegt und wie du es siehst: Orderbuch, Tape, Delta, Icebergs, Absorption.",
    }
  ),
  "volume-profile-vwap": L(
    "volume-profile-vwap",
    { fr: "Volume Profile & VWAP", en: "Volume Profile & VWAP", es: "Volume Profile y VWAP", de: "Volume Profile & VWAP" },
    {
      fr: "Comment un profil se construit, ce que disent VAH, VAL et POC, et comment lire le VWAP.",
      en: "How a profile is built, what VAH, VAL and POC tell you, and how to read VWAP.",
      es: "Cómo se construye un perfil, qué dicen VAH, VAL y POC, y cómo leer el VWAP.",
      de: "Wie ein Profil entsteht, was VAH, VAL und POC aussagen und wie du den VWAP liest.",
    }
  ),
  "delta-cvd-divergences": L(
    "delta-cvd-divergences",
    { fr: "Delta & CVD : divergences et pièges", en: "Delta & CVD: divergences and traps", es: "Delta y CVD: divergencias y trampas", de: "Delta & CVD: Divergenzen und Fallen" },
    {
      fr: "Les quatre familles de divergence entre le prix et le CVD, et les pièges qui les imitent.",
      en: "The four families of divergence between price and CVD, and the traps that look like them.",
      es: "Las cuatro familias de divergencia entre precio y CVD, y las trampas que las imitan.",
      de: "Die vier Arten von Divergenz zwischen Preis und CVD und die Fallen, die ihnen ähneln.",
    }
  ),
  "orderflow-open-us": L(
    "us-open",
    { fr: "Order flow : lire l'open US", en: "Order flow: reading the US open", es: "Order flow: leer la apertura de EE. UU.", de: "Orderflow: die US-Eröffnung lesen" },
    {
      fr: "L'inventaire de la nuit, les trois types d'ouverture, et le test qui sépare un Judas d'un vrai départ.",
      en: "Overnight inventory, the three types of open, and the test that separates a Judas from a real drive.",
      es: "El inventario de la noche, los tres tipos de apertura y la prueba que separa un Judas de una salida real.",
      de: "Das Overnight-Inventar, die drei Eröffnungstypen und der Test, der einen Judas vom echten Drive trennt.",
    }
  ),
  "footprint-anatomie": L(
    "footprint",
    { fr: "Lire un footprint : anatomie", en: "Reading a footprint: anatomy", es: "Leer un footprint: anatomía", de: "Einen Footprint lesen: Anatomie" },
    {
      fr: "Lire une cellule bid × ask, une imbalance, un delta et une forme de bougie.",
      en: "How to read a bid × ask cell, an imbalance, a delta and the shape of a candle.",
      es: "Cómo leer una celda bid × ask, un imbalance, un delta y la forma de una vela.",
      de: "Wie du eine Bid-×-Ask-Zelle, eine Imbalance, ein Delta und eine Kerzenform liest.",
    }
  ),
  "breakout-mastery": L(
    "breakouts",
    { fr: "Breakout Mastery", en: "Breakout Mastery", es: "Breakout Mastery", de: "Breakout Mastery" },
    {
      fr: "Vraie cassure ou piège : ce que montre le footprint dans les trois bougies qui suivent.",
      en: "Real break or trap: what the footprint shows in the three candles that follow.",
      es: "Ruptura real o trampa: qué muestra el footprint en las tres velas siguientes.",
      de: "Echter Ausbruch oder Falle: was der Footprint in den drei Kerzen danach zeigt.",
    }
  ),
  "breakout-mastery-2": L(
    "key-levels",
    { fr: "Breakout Mastery 2 : la carte des niveaux", en: "Breakout Mastery 2: the level map", es: "Breakout Mastery 2: el mapa de niveles", de: "Breakout Mastery 2: die Level-Karte" },
    {
      fr: "Quels niveaux comptent, à quelle heure le prix vient les chercher, et comment préparer sa carte.",
      en: "Which levels matter, when price tends to come for them, and how to prepare your map.",
      es: "Qué niveles importan, a qué hora los busca el precio y cómo preparar tu mapa.",
      de: "Welche Level zählen, wann der Preis sie anläuft und wie du deine Karte vorbereitest.",
    }
  ),
  "market-structure-bos-choch": L(
    "market-structure",
    { fr: "Market structure : BOS & CHOCH", en: "Market structure: BOS & CHOCH", es: "Estructura de mercado: BOS y CHOCH", de: "Marktstruktur: BOS & CHOCH" },
    {
      fr: "Swings valides, BOS, CHOCH : lire l'ossature d'un graphique et choisir son échelle.",
      en: "Valid swings, BOS, CHOCH: read the skeleton of a chart and pick the right scale.",
      es: "Swings válidos, BOS, CHOCH: leer el esqueleto de un gráfico y elegir la escala.",
      de: "Gültige Swings, BOS, CHOCH: das Gerüst eines Charts lesen und die Ebene wählen.",
    }
  ),
  "liquidity-pools": L(
    "liquidity-pools",
    { fr: "Liquidity pools : buyside & sellside", en: "Liquidity pools: buyside & sellside", es: "Liquidity pools: buyside y sellside", de: "Liquidity Pools: Buyside & Sellside" },
    {
      fr: "Où dorment les stops, comment un sweep se déroule, et quelle cible le prix vise ensuite.",
      en: "Where stops rest, how a sweep unfolds, and what price is likely to aim for next.",
      es: "Dónde descansan los stops, cómo se desarrolla un sweep y qué objetivo busca después el precio.",
      de: "Wo die Stops liegen, wie ein Sweep abläuft und welches Ziel der Preis danach ansteuert.",
    }
  ),
  "fvg-ifvg-masterclass": L(
    "fair-value-gaps",
    { fr: "FVG / iFVG : masterclass", en: "FVG / iFVG: masterclass", es: "FVG / iFVG: masterclass", de: "FVG / iFVG: Masterclass" },
    {
      fr: "Ce qui rend un gap tradable, ses quatre comportements au retest, et ce qui se passe quand il casse.",
      en: "What makes a gap tradable, its four behaviours on the retest, and what happens when it breaks.",
      es: "Qué hace operable un gap, sus cuatro comportamientos en el retest y qué ocurre cuando se rompe.",
      de: "Was ein Gap handelbar macht, seine vier Verhaltensweisen beim Retest und was beim Bruch passiert.",
    }
  ),
  "order-blocks-breakers": L(
    "order-blocks",
    { fr: "Order blocks & breakers", en: "Order blocks & breakers", es: "Order blocks y breakers", de: "Order Blocks & Breaker" },
    {
      fr: "Les critères d'un order block valide, la mitigation, et le breaker quand la zone cède.",
      en: "What makes an order block valid, how mitigation works, and the breaker when the zone gives way.",
      es: "Los criterios de un order block válido, la mitigación y el breaker cuando la zona cede.",
      de: "Die Kriterien eines gültigen Order Blocks, die Mitigation und der Breaker, wenn die Zone bricht.",
    }
  ),
  "rejection-blocks": L(
    "rejection-blocks",
    { fr: "Rejection blocks", en: "Rejection blocks", es: "Rejection blocks", de: "Rejection Blocks" },
    {
      fr: "Utiliser la mèche du sweep comme zone d'entrée : conditions, niveaux, filtres et erreurs.",
      en: "Using the sweep wick as an entry zone: conditions, levels, filters and mistakes.",
      es: "Usar la mecha del sweep como zona de entrada: condiciones, niveles, filtros y errores.",
      de: "Den Docht des Sweeps als Einstiegszone nutzen: Bedingungen, Level, Filter und Fehler.",
    }
  ),
  "po3-amd": L(
    "power-of-three",
    { fr: "PO3 / AMD : le cycle", en: "PO3 / AMD: the cycle", es: "PO3 / AMD: el ciclo", de: "PO3 / AMD: der Zyklus" },
    {
      fr: "Accumulation, manipulation, distribution : le cycle d'une séance, phase par phase.",
      en: "Accumulation, manipulation, distribution: the cycle of a session, phase by phase.",
      es: "Acumulación, manipulación, distribución: el ciclo de una sesión, fase por fase.",
      de: "Akkumulation, Manipulation, Distribution: der Zyklus einer Session, Phase für Phase.",
    }
  ),
  "footprint-execution-ict": L(
    "footprint-ict",
    { fr: "Footprint × ICT : l'exécution", en: "Footprint × ICT: execution", es: "Footprint × ICT: la ejecución", de: "Footprint × ICT: die Ausführung" },
    {
      fr: "Ce que le footprint doit montrer sur une zone ICT avant d'entrer, et quand rester dehors.",
      en: "What the footprint must show on an ICT zone before you enter, and when to stay out.",
      es: "Qué debe mostrar el footprint en una zona ICT antes de entrar, y cuándo quedarse fuera.",
      de: "Was der Footprint an einer ICT-Zone vor dem Einstieg zeigen muss und wann du draußen bleibst.",
    }
  ),
  "01-les-greeks": L(
    "option-greeks",
    { fr: "Les Greeks", en: "The Greeks", es: "Las griegas", de: "Die Griechen" },
    {
      fr: "Delta, gamma, vega, theta, vanna, charm, vomma : ce que chacun oblige le dealer à faire.",
      en: "Delta, gamma, vega, theta, vanna, charm, vomma: what each one forces the dealer to do.",
      es: "Delta, gamma, vega, theta, vanna, charm, vomma: qué obliga a hacer cada una al dealer.",
      de: "Delta, Gamma, Vega, Theta, Vanna, Charm, Vomma: wozu jeder den Dealer zwingt.",
    }
  ),
  "02-positionnement-dealer-gex": L(
    "dealer-gamma",
    { fr: "Positionnement dealer & GEX", en: "Dealer positioning & GEX", es: "Posicionamiento de los dealers y GEX", de: "Dealer-Positionierung & GEX" },
    {
      fr: "Comment un strike naît, agit puis se vide, et comment lire le gamma comme des scénarios.",
      en: "How a strike comes alive, acts, then empties out, and how to read gamma as scenarios.",
      es: "Cómo un strike nace, actúa y se vacía, y cómo leer el gamma como escenarios.",
      de: "Wie ein Strike entsteht, wirkt und sich leert, und wie du Gamma als Szenarien liest.",
    }
  ),
  "03-vex-regimes-volatilite": L(
    "vanna-vex",
    { fr: "VEX & régimes de volatilité", en: "VEX & volatility regimes", es: "VEX y regímenes de volatilidad", de: "VEX & Volatilitätsregime" },
    {
      fr: "Ce que la volatilité change aux niveaux gamma : VEX, vanna, charm, et leurs désaccords.",
      en: "What volatility changes about gamma levels: VEX, vanna, charm, and when they disagree.",
      es: "Qué cambia la volatilidad en los niveles gamma: VEX, vanna, charm y sus desacuerdos.",
      de: "Was Volatilität an Gamma-Leveln ändert: VEX, Vanna, Charm und ihre Widersprüche.",
    }
  ),
  "04-lire-une-carte-gamma": L(
    "gamma-map",
    { fr: "Lire une carte gamma", en: "Reading a gamma map", es: "Leer un mapa gamma", de: "Eine Gamma-Karte lesen" },
    {
      fr: "King node, gatekeepers, poches d'air : lire la hiérarchie d'une carte, pas ses couleurs.",
      en: "King node, gatekeepers, air pockets: read a map by its hierarchy, not its colours.",
      es: "King node, gatekeepers, bolsas de aire: leer la jerarquía de un mapa, no sus colores.",
      de: "King Node, Gatekeeper, Luftlöcher: die Hierarchie einer Karte lesen, nicht ihre Farben.",
    }
  ),
  "05-execution-et-regimes": L(
    "gamma-execution",
    { fr: "Exécution & régimes", en: "Execution & regimes", es: "Ejecución y regímenes", de: "Ausführung & Regime" },
    {
      fr: "Reconnaître le régime du jour, entrer avec précision, et fixer le risque avant l'entrée.",
      en: "Recognise the regime of the day, enter with precision, and set the risk before you enter.",
      es: "Reconocer el régimen del día, entrar con precisión y fijar el riesgo antes de entrar.",
      de: "Das Regime des Tages erkennen, präzise einsteigen und das Risiko vorher festlegen.",
    }
  ),
  "06-flux-institutionnel-dark-pools": L(
    "dark-pools",
    { fr: "Flux institutionnel & dark pools", en: "Institutional flow & dark pools", es: "Flujo institucional y dark pools", de: "Institutioneller Flow & Dark Pools" },
    {
      fr: "Ce que size, volume et open interest prouvent vraiment, et ce qu'un print ne dit jamais.",
      en: "What size, volume and open interest really prove, and what a print never tells you.",
      es: "Qué demuestran de verdad size, volumen y open interest, y qué no dice nunca un print.",
      de: "Was Size, Volumen und Open Interest wirklich beweisen und was ein Print nie verrät.",
    }
  ),

  // ── Écrites dans le dépôt (lib/content.js) ──
  "futures-nq-es": L(
    "nq-es-futures",
    { fr: "Futures NQ et ES : le contrat", en: "NQ and ES futures: the contract", es: "Futuros NQ y ES: el contrato", de: "NQ- und ES-Futures: der Kontrakt" },
    {
      fr: "Ce que vaut un tick, à quelle heure le marché vit, le changement de contrat et la marge.",
      en: "What a tick is worth, the hours when the market is alive, the contract roll and margin.",
      es: "Cuánto vale un tick, a qué horas vive el mercado, el cambio de contrato y el margen.",
      de: "Was ein Tick wert ist, wann der Markt lebt, der Kontraktwechsel und die Margin.",
    }
  ),
  "risque-et-taille": L(
    "risk-and-size",
    { fr: "Risque et taille", en: "Risk and size", es: "Riesgo y tamaño", de: "Risiko und Größe" },
    {
      fr: "Du stop à la taille, compter en R, les séries de pertes, et quand la journée est finie.",
      en: "From the stop to the size, counting in R, losing streaks, and when the day is over.",
      es: "Del stop al tamaño, contar en R, las rachas de pérdidas y cuándo termina el día.",
      de: "Vom Stop zur Größe, in R rechnen, Verlustserien und wann der Tag vorbei ist.",
    }
  ),
  "preparer-sa-seance": L(
    "session-plan",
    { fr: "Préparer sa séance", en: "Preparing your session", es: "Preparar tu sesión", de: "Die Session vorbereiten" },
    {
      fr: "Une heure, six étapes : du calendrier aux deux scénarios que tu relis avant l'ouverture.",
      en: "One hour, six steps: from the calendar to the two scenarios you reread before the open.",
      es: "Una hora, seis pasos: del calendario a los dos escenarios que relees antes de la apertura.",
      de: "Eine Stunde, sechs Schritte: vom Kalender zu den zwei Szenarien, die du vor der Eröffnung liest.",
    }
  ),
  "expected-move": L(
    "expected-move",
    { fr: "L'expected move", en: "The expected move", es: "El expected move", de: "Der Expected Move" },
    {
      fr: "La taille de journée que les options paient : d'où elle vient, ce que valent ses bornes.",
      en: "The size of day options are paying for: where it comes from and what its bounds are worth.",
      es: "El tamaño de día que pagan las opciones: de dónde sale y qué valen sus límites.",
      de: "Die Tagesgröße, die Optionen bezahlen: woher sie kommt und was ihre Grenzen wert sind.",
    }
  ),

  // ── Références : hors de l'ordre des leçons ──
  "gb-time-lexique": L(
    "glossary",
    { fr: "Glossaire", en: "Glossary", es: "Glosario", de: "Glossar" },
    {
      fr: "Les sigles et les mots d'ICT, de l'order flow, du gamma et des contrats, expliqués simplement.",
      en: "The acronyms and terms of ICT, order flow, gamma and contracts, explained plainly.",
      es: "Las siglas y palabras de ICT, del order flow, del gamma y de los contratos, con sencillez.",
      de: "Kürzel und Begriffe aus ICT, Orderflow, Gamma und zu den Kontrakten, einfach erklärt.",
    },
    { reference: true }
  ),
  "gex-gamma-notes": L(
    "gamma-notes",
    { fr: "GEX & gamma : notes de terrain", en: "GEX & gamma: field notes", es: "GEX y gamma: notas de campo", de: "GEX & Gamma: Notizen aus der Praxis" },
    {
      fr: "Call wall, put wall, gamma flip : la mécanique en une page.",
      en: "Call wall, put wall, gamma flip: the mechanics on one page.",
      es: "Call wall, put wall, gamma flip: la mecánica en una página.",
      de: "Call Wall, Put Wall, Gamma Flip: die Mechanik auf einer Seite.",
    },
    { reference: true }
  ),
  // Décrit l'outil gratuit d'origine (« sans inscription », lien vers un dépôt
  // devenu privé, calcul à 14 h 45) : plus vrai aujourd'hui. La page reste à son
  // adresse, mais n'est ni listée ni indexée. Retirer `hidden` la remet.
  "presentation-hub": L(
    "gamma-hub",
    { fr: "Gamma Hub", en: "Gamma Hub", es: "Gamma Hub", de: "Gamma Hub" },
    {
      fr: "Présentation du premier outil de la communauté.",
      en: "Introduction to the community's first tool.",
      es: "Presentación de la primera herramienta de la comunidad.",
      de: "Vorstellung des ersten Tools der Community.",
    },
    { reference: true, hidden: true }
  ),
};

// ── Les parcours (id de catégorie du manifest) ──
// `was` : le nom d'origine. Un parcours renommé dans l'admin garde le nom de l'admin.
// `group` : sa place dans « Par où commencer ? » sur l'accueil (start, learn, apply). `line` : sa phrase là-bas, sans un mot de métier.
export const GROUPS = ["start", "learn", "apply"];
export const TRACKS = {
  // Celui-là n'est pas dans l'admin : lib/content.js l'ajoute.
  bases: {
    key: "bases",
    was: "BASES",
    group: "start",
    name: { fr: "Les bases", en: "The basics", es: "Las bases", de: "Die Grundlagen" },
    line: { fr: "Le contrat, le risque, la routine.", en: "The contract, the risk, the routine.", es: "El contrato, el riesgo, la rutina.", de: "Der Kontrakt, das Risiko, die Routine." },
    text: {
      fr: "Le contrat, le risque, la routine : ce que tout le reste suppose connu.",
      en: "The contract, the risk, the routine: what everything else assumes you know.",
      es: "El contrato, el riesgo, la rutina: lo que todo lo demás da por sabido.",
      de: "Der Kontrakt, das Risiko, die Routine: was alles andere voraussetzt.",
    },
    live: "https://www.gexdash.app",
  },
  cat_b5uc1a5: {
    key: "flow",
    was: "ORDER FLOW",
    name: { fr: "Order flow", en: "Order flow", es: "Order flow", de: "Orderflow" },
    line: { fr: "Qui achète, qui vend, et qui encaisse tout.", en: "Who's buying, who's selling, and who takes it all.", es: "Quién compra, quién vende y quién lo encaja todo.", de: "Wer kauft, wer verkauft und wer alles aufnimmt." },
    text: {
      fr: "Qui achète, qui vend, qui absorbe. Le socle de tout le reste.",
      en: "Who buys, who sells, who absorbs. Everything else rests on this.",
      es: "Quién compra, quién vende, quién absorbe. La base de todo lo demás.",
      de: "Wer kauft, wer verkauft, wer absorbiert. Das Fundament für alles Weitere.",
    },
    live: "https://www.gexdash.app/order-flow",
  },
  cat_ajj2huj: {
    key: "footprint",
    was: "FOOT PRINT",
    name: { fr: "Footprint", en: "Footprint", es: "Footprint", de: "Footprint" },
    line: { fr: "La même bougie, ouverte prix par prix.", en: "The same candle, opened price by price.", es: "La misma vela, abierta precio a precio.", de: "Dieselbe Kerze, Preis für Preis geöffnet." },
    text: {
      fr: "La même bougie, ouverte : chaque prix, chaque agression.",
      en: "The same candle, opened up: every price, every aggressor.",
      es: "La misma vela, abierta: cada precio, cada agresión.",
      de: "Dieselbe Kerze, geöffnet: jeder Preis, jede Aggression.",
    },
    live: "https://www.gexdash.app/footprint-chart",
  },
  cat_dca76i5: {
    key: "ict",
    was: "ICT",
    name: { fr: "ICT", en: "ICT", es: "ICT", de: "ICT" },
    line: { fr: "La structure du graphique et la liquidité.", en: "Chart structure and liquidity.", es: "La estructura del gráfico y la liquidez.", de: "Die Struktur des Charts und die Liquidität." },
    text: {
      fr: "La structure, la liquidité, et les zones où une réaction est probable.",
      en: "Structure, liquidity, and the zones where a reaction is likely.",
      es: "La estructura, la liquidez y las zonas donde es probable una reacción.",
      de: "Struktur, Liquidität und die Zonen, in denen eine Reaktion wahrscheinlich ist.",
    },
    live: "https://www.gexdash.app/gex-levels",
  },
  cat_kw3ojes: {
    key: "gamma",
    was: "OPTIONS / GEX",
    name: { fr: "Options et gamma", en: "Options and gamma", es: "Opciones y gamma", de: "Optionen und Gamma" },
    line: { fr: "Pourquoi le prix freine ou s'emballe à certains niveaux.", en: "Why price slows down or takes off at certain levels.", es: "Por qué el precio se frena o se dispara en ciertos niveles.", de: "Warum der Preis an manchen Leveln bremst oder durchstartet." },
    text: {
      fr: "Ce que la couverture des dealers fait au prix, niveau par niveau.",
      en: "What dealer hedging does to price, level by level.",
      es: "Qué hace la cobertura de los dealers al precio, nivel por nivel.",
      de: "Was das Hedging der Dealer mit dem Preis macht, Level für Level.",
    },
    live: "https://www.gexdash.app/gex-levels",
    film: "murs",
  },
  // Le parcours filmé dans l'app (lib/desk.js), ajouté lui aussi par lib/content.js.
  desk: DESK_TRACK,
  // Sa suite (lib/setups.js) : la tape, puis les setups.
  setups: SETUPS_TRACK,
};

/** L'adresse publique d'un document, sans la langue. */
export const pathOf = (slug) => LESSONS[slug]?.path || slug;

const BY_PATH = new Map(Object.entries(LESSONS).map(([slug, l]) => [l.path, slug]));

/** Le slug du manifest derrière une adresse ; l'ancien slug marche aussi. */
export const slugOf = (path) => BY_PATH.get(path) || path;

const norm = (x) =>
  (x || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// Le titre que l'upload fabrique depuis le nom de fichier (« Lire Une Carte
// Gamma » ← « 04-lire-une-carte-gamma »). Le numéro de tête compte pour rien :
// sans cela, cinq leçons s'affichaient sous leur nom de fichier.
export function isAutoTitle(doc) {
  const bare = (x) => norm(x).replace(/^\d+-/, "");
  return bare(doc.title) === bare(doc.slug);
}

/** En français, un titre écrit à la main dans l'admin passe avant celui d'ici. */
export function docTitle(doc, lang) {
  const t = LESSONS[doc.slug]?.title;
  if (!t) return doc.title;
  if (lang === "fr") return isAutoTitle(doc) ? t.fr : doc.title;
  return t[lang] || t.en || doc.title;
}

export function trackName(cat, lang) {
  const t = TRACKS[cat.id];
  if (!t || norm(cat.name) !== norm(t.was)) return cat.name;
  return t.name[lang] || t.name.en;
}

export const isReference = (doc) => doc.kind === "annex" || Boolean(LESSONS[doc.slug]?.reference);
export const isHidden = (doc) => Boolean(LESSONS[doc.slug]?.hidden);
