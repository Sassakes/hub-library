// Le parcours « Setups order flow » : ses leçons et ses étapes, dans l'ordre. La suite du desk (lib/desk.js).
// Fichier PUR, comme lib/curriculum.js, qui le reprend (le middleware lit les deux).

const L = (path, title, summary) => ({ path, title, summary });

export const SETUPS_LESSONS = {
  // ── Lire la tape ──
  "tape-ligne": L(
    "tape-print",
    { fr: "Une ligne de tape, mot à mot", en: "One line of tape, word by word", es: "Una línea de tape, palabra por palabra", de: "Eine Zeile Tape, Wort für Wort" },
    {
      fr: "Heure, prix, taille, flèche : ce qu'une seule ligne dit, ce qu'elle tait, et où ce même ordre se retrouve dans le DOM et le Footprint.",
      en: "Time, price, size, arrow: what a single line says, what it leaves out, and where that same order shows up in the DOM and the Footprint.",
      es: "Hora, precio, tamaño, flecha: qué dice una sola línea, qué calla y dónde reaparece esa misma orden en el DOM y el Footprint.",
      de: "Zeit, Preis, Größe, Pfeil: was eine einzelne Zeile sagt, was sie verschweigt und wo dieselbe Order in DOM und Footprint auftaucht.",
    }
  ),
  "tape-absorption": L(
    "tape-absorption",
    { fr: "L'absorption à la tape", en: "Absorption on the tape", es: "La absorción en la tape", de: "Absorption im Tape" },
    {
      fr: "La reconnaître sans regarder une bougie, puis savoir si elle tient ou si elle va céder.",
      en: "Spot it without looking at a candle, then know whether it's holding or about to give way.",
      es: "Reconocerla sin mirar una vela, y saber si aguanta o si va a ceder.",
      de: "Sie erkennen, ohne eine Kerze anzusehen, und wissen, ob sie hält oder gleich nachgibt.",
    }
  ),
  "tape-rafale": L(
    "burst-and-sweep",
    { fr: "Rafale et balayage", en: "Burst and sweep", es: "Ráfaga y barrido", de: "Schub und Sweep" },
    {
      fr: "La vitesse triple, tout le monde regarde. Deux rafales identiques, une qui lance le mouvement, une qui l'enterre.",
      en: "Speed triples, everyone looks. Two identical bursts: one launches the move, the other buries it.",
      es: "La velocidad se triplica y todos miran. Dos ráfagas idénticas: una lanza el movimiento, la otra lo entierra.",
      de: "Das Tempo verdreifacht sich, alle schauen hin. Zwei gleiche Schübe: einer startet die Bewegung, der andere begräbt sie.",
    }
  ),
  "tape-gros-lots": L(
    "big-lots",
    { fr: "Les gros lots, et ce qu'ils deviennent", en: "Big lots, and what becomes of them", es: "Los lotes grandes y en qué acaban", de: "Große Lots und was aus ihnen wird" },
    {
      fr: "Il pousse, il est absorbé, il est piégé : trois fins pour le même ordre, et pourquoi on ne le suit jamais.",
      en: "It pushes, it gets absorbed, it gets trapped: three endings for the same order, and why you never follow it.",
      es: "Empuja, es absorbido o queda atrapado: tres finales para la misma orden y por qué nunca se la sigue.",
      de: "Es schiebt, wird absorbiert oder sitzt in der Falle: drei Ausgänge für dieselbe Order, und warum man ihr nie folgt.",
    }
  ),
  "tape-silence": L(
    "quiet-tape",
    { fr: "Quand la tape se tait", en: "When the tape goes quiet", es: "Cuando la tape se calla", de: "Wenn das Tape verstummt" },
    {
      fr: "Un repli sans vendeurs et un repli qui vend n'ont que la forme en commun : les séparer avec la vitesse seule.",
      en: "A pullback with no sellers and one that sells share only their shape: tell them apart with speed alone.",
      es: "Un retroceso sin vendedores y uno que vende solo se parecen en la forma: distinguirlos solo con la velocidad.",
      de: "Ein Rücksetzer ohne Verkäufer und einer, der verkauft, haben nur die Form gemeinsam: sie allein am Tempo unterscheiden.",
    }
  ),
  // ── Order flow pur ──
  "setup-poc": L(
    "developing-poc",
    { fr: "Setup : le POC qui suit, le POC qui reste", en: "Setup: the POC that follows, the POC that stays", es: "Setup: el POC que sigue, el POC que se queda", de: "Setup: Der POC, der mitgeht, und der, der bleibt" },
    {
      fr: "Le POC en développement dit si un prix est accepté ou seulement visité. Deux trades opposés en sortent.",
      en: "The developing POC says whether a price is accepted or merely visited. Two opposite trades come out of it.",
      es: "El POC en desarrollo dice si un precio está aceptado o solo visitado. De ahí salen dos trades opuestos.",
      de: "Der sich entwickelnde POC sagt, ob ein Preis akzeptiert oder nur besucht wird. Daraus folgen zwei gegensätzliche Trades.",
    }
  ),
  "setup-npoc": L(
    "naked-poc",
    { fr: "Setup : le nPOC, prix oublié", en: "Setup: the naked POC, a forgotten price", es: "Setup: el nPOC, un precio olvidado", de: "Setup: der nPOC, ein vergessener Preis" },
    {
      fr: "Un POC jamais revisité sert d'objectif d'abord, de niveau ensuite. Ce qu'il faut voir avant d'y acheter.",
      en: "A POC never revisited is a target first, a level second. What you need to see before buying there.",
      es: "Un POC nunca revisitado sirve primero de objetivo y luego de nivel. Qué hay que ver antes de comprar ahí.",
      de: "Ein nie wieder besuchter POC ist zuerst Ziel, dann Level. Was du sehen musst, bevor du dort kaufst.",
    }
  ),
  "setup-valeur": L(
    "value-area-return",
    { fr: "Setup : le retour dans la valeur", en: "Setup: back inside value", es: "Setup: el regreso al valor", de: "Setup: zurück in die Value Area" },
    {
      fr: "Le marché ouvre hors de la valeur de la veille, n'y est pas suivi, et rentre. La rotation, du retest à l'objectif.",
      en: "The market opens outside yesterday's value, nobody follows, and it comes back in. The rotation, from retest to target.",
      es: "El mercado abre fuera del valor de la víspera, nadie lo sigue y vuelve a entrar. La rotación, del retest al objetivo.",
      de: "Der Markt eröffnet außerhalb der Value Area des Vortags, niemand folgt, und er kehrt zurück. Die Rotation, vom Retest bis zum Ziel.",
    }
  ),
  "setup-enchere": L(
    "unfinished-auction",
    { fr: "Setup : l'enchère inachevée", en: "Setup: the unfinished auction", es: "Setup: la subasta inacabada", de: "Setup: die unfertige Auktion" },
    {
      fr: "Un extrême où l'on échangeait encore des deux côtés appelle souvent une seconde visite. L'attendre, et la reconnaître.",
      en: "An extreme where both sides were still trading often calls for a second visit. Wait for it, and recognise it.",
      es: "Un extremo donde aún negociaban ambos lados suele pedir una segunda visita. Esperarla y reconocerla.",
      de: "Ein Extrem, an dem noch beide Seiten handelten, wird oft ein zweites Mal besucht. Darauf warten und es erkennen.",
    }
  ),
  "setup-couloir": L(
    "low-volume-node",
    { fr: "Setup : le couloir vide", en: "Setup: the empty corridor", es: "Setup: el pasillo vacío", de: "Setup: der leere Korridor" },
    {
      fr: "Un creux du profil se traverse d'un trait ou se referme à la porte : entrer au seuil, sortir à la bosse d'en face.",
      en: "A dip in the profile is crossed in one go or shuts at the door: get in at the threshold, out at the opposite bump.",
      es: "Un valle del perfil se cruza de un tirón o se cierra en la puerta: entrar en el umbral, salir en el bulto de enfrente.",
      de: "Eine Senke im Profil wird in einem Zug durchquert oder schließt sich an der Tür: an der Schwelle rein, an der nächsten Beule raus.",
    }
  ),
  "setup-divergence": L(
    "delta-divergence",
    { fr: "Setup : plus bas, avec moins de vendeurs", en: "Setup: lower low, fewer sellers", es: "Setup: más bajo, con menos vendedores", de: "Setup: tieferes Tief, weniger Verkäufer" },
    {
      fr: "Le prix fait un nouveau creux, le CVD refuse. Quand cette divergence vaut quelque chose, et quand elle te vide le compte.",
      en: "Price makes a new low, CVD refuses. When that divergence is worth something, and when it empties your account.",
      es: "El precio hace un nuevo mínimo y el CVD se niega. Cuándo vale algo esa divergencia y cuándo te vacía la cuenta.",
      de: "Der Preis macht ein neues Tief, das CVD weigert sich. Wann diese Divergenz etwas wert ist und wann sie dein Konto leert.",
    }
  ),
  // ── Gamma × order flow ──
  "gamma-grille": L(
    "gamma-order-flow",
    { fr: "La grille : régime × signal", en: "The grid: regime × signal", es: "La tabla: régimen × señal", de: "Das Raster: Regime × Signal" },
    {
      fr: "Le même signal ne veut pas dire la même chose au-dessus et en dessous du flip. Une grille, un desk, et l'ordre des questions.",
      en: "The same signal doesn't mean the same thing above and below the flip. One grid, one desk, and the order of the questions.",
      es: "La misma señal no significa lo mismo por encima y por debajo del flip. Una tabla, un desk y el orden de las preguntas.",
      de: "Dasselbe Signal bedeutet über und unter dem Flip nicht dasselbe. Ein Raster, ein Desk und die Reihenfolge der Fragen.",
    }
  ),
  "gamma-confluence": L(
    "confluence",
    { fr: "Une raison, ou trois au même prix", en: "One reason, or three at the same price", es: "Una razón, o tres en el mismo precio", de: "Ein Grund oder drei am selben Preis" },
    {
      fr: "La même absorption, à deux adresses : l'une cède, l'autre tient. Compter les raisons avant de regarder le signal.",
      en: "The same absorption at two addresses: one gives way, the other holds. Count the reasons before you look at the signal.",
      es: "La misma absorción en dos direcciones: una cede, la otra aguanta. Contar las razones antes de mirar la señal.",
      de: "Dieselbe Absorption an zwei Adressen: eine gibt nach, die andere hält. Erst die Gründe zählen, dann das Signal ansehen.",
    }
  ),
  "gamma-call-wall": L(
    "call-wall-fade",
    { fr: "Plan 5 : le Call Wall vendu", en: "Plan 5: fading the Call Wall", es: "Plan 5: vender el Call Wall", de: "Plan 5: die Call Wall verkaufen" },
    {
      fr: "En gamma long, les achats se cassent sur le mur du haut : l'entrée, le stop, et un nPOC pour premier objectif.",
      en: "In long gamma, buying breaks on the upper wall: the entry, the stop, and a naked POC as first target.",
      es: "En gamma largo, las compras se rompen en el muro de arriba: la entrada, el stop y un nPOC como primer objetivo.",
      de: "In Long Gamma brechen die Käufe an der oberen Wand: Einstieg, Stop und ein nPOC als erstes Ziel.",
    }
  ),
  "gamma-flip": L(
    "gamma-flip-reclaim",
    { fr: "Plan 6 : le Gamma Flip repris", en: "Plan 6: the Gamma Flip reclaimed", es: "Plan 6: el Gamma Flip recuperado", de: "Plan 6: der zurückeroberte Gamma Flip" },
    {
      fr: "Refusé, repris, accepté, retesté : la séquence qui fait passer d'un marché nerveux à un marché qui freine.",
      en: "Rejected, reclaimed, accepted, retested: the sequence that takes you from a jumpy market to one that brakes.",
      es: "Rechazado, recuperado, aceptado, probado de nuevo: la secuencia que lleva de un mercado nervioso a uno que frena.",
      de: "Abgelehnt, zurückerobert, akzeptiert, getestet: der Ablauf, der aus einem nervösen Markt einen macht, der bremst.",
    }
  ),
  "gamma-hgex": L(
    "hgex-magnet",
    { fr: "Plan 7 : HGEX, l'aimant", en: "Plan 7: HGEX, the magnet", es: "Plan 7: HGEX, el imán", de: "Plan 7: HGEX, der Magnet" },
    {
      fr: "Le prix colle au plus gros strike et n'en part plus. Ce qui se joue encore, et pourquoi chaque rafale y coûte cher.",
      en: "Price sticks to the biggest strike and won't leave. What can still be played, and why every burst there is expensive.",
      es: "El precio se pega al mayor strike y no se va. Qué se puede jugar aún y por qué cada ráfaga sale cara ahí.",
      de: "Der Preis klebt am größten Strike und geht nicht mehr weg. Was sich noch spielen lässt und warum jeder Schub dort teuer ist.",
    }
  ),
  "gamma-em": L(
    "expected-move-edge",
    { fr: "Plan 8 : le bord du mouvement attendu", en: "Plan 8: the edge of the expected move", es: "Plan 8: el borde del movimiento esperado", de: "Plan 8: der Rand des Expected Move" },
    {
      fr: "Le prix arrive à la distance que les options avaient payée, et plus personne ne pousse. Quand le vendre, quand s'en écarter.",
      en: "Price reaches the distance options had paid for, and nobody is pushing any more. When to fade it, when to stay away.",
      es: "El precio llega a la distancia que habían pagado las opciones y ya nadie empuja. Cuándo venderlo y cuándo apartarse.",
      de: "Der Preis erreicht die Distanz, die Optionen bezahlt hatten, und keiner schiebt mehr. Wann verkaufen, wann wegbleiben.",
    }
  ),
  // ── Tout enchaîner ──
  "setups-journee": L(
    "one-day-four-setups",
    { fr: "Une journée, quatre décisions", en: "One day, four decisions", es: "Un día, cuatro decisiones", de: "Ein Tag, vier Entscheidungen" },
    {
      fr: "La journée du flip repris, d'un bout à l'autre : le régime change en route, et ta façon de trader avec lui.",
      en: "The day the flip was reclaimed, start to finish: the regime changes along the way, and so does the way you trade.",
      es: "El día en que se recuperó el flip, de principio a fin: el régimen cambia por el camino, y tu forma de operar con él.",
      de: "Der Tag, an dem der Flip zurückerobert wurde, von Anfang bis Ende: Das Regime wechselt unterwegs und deine Art zu traden mit ihm.",
    }
  ),
  "setups-entrainement": L(
    "setups-training",
    { fr: "Salle d'entraînement : les setups", en: "Training room: the setups", es: "Sala de entrenamiento: los setups", de: "Trainingsraum: die Setups" },
    {
      fr: "Huit nouvelles situations filmées qui s'arrêtent au moment de décider. Une seule bonne réponse, et parfois c'est de ne rien faire.",
      en: "Eight new filmed situations that stop at the moment of decision. One right answer each, and sometimes it's to do nothing.",
      es: "Ocho nuevas situaciones filmadas que se detienen en el momento de decidir. Una sola respuesta correcta, y a veces es no hacer nada.",
      de: "Acht neue gefilmte Situationen, die im Moment der Entscheidung anhalten. Je eine richtige Antwort, und manchmal heißt sie: nichts tun.",
    }
  ),
  "setups-fiches": L(
    "setup-cards",
    { fr: "Les fiches : tous les setups sur une page", en: "The cards: every setup on one page", es: "Las fichas: todos los setups en una página", de: "Die Karten: alle Setups auf einer Seite" },
    {
      fr: "Une fiche par setup, à garder ouverte pendant la séance : où, quoi, quand entrer, où tu as tort.",
      en: "One card per setup, to keep open during the session: where, what, when to get in, where you're wrong.",
      es: "Una ficha por setup, para tener abierta durante la sesión: dónde, qué, cuándo entrar, dónde te equivocas.",
      de: "Eine Karte je Setup, die während der Session offen bleibt: wo, was, wann einsteigen, wo du falschliegst.",
    }
  ),
};

/** Les quatre étapes : la première leçon de chacune, et ce qu'on sait faire à la fin. */
export const SETUPS_STAGES = [
  {
    from: "tape-ligne",
    name: { fr: "Lire la tape", en: "Read the tape", es: "Lee la tape", de: "Lies das Tape" },
    text: {
      fr: "Cinq façons de savoir qui pousse, à la seconde près.",
      en: "Five ways to know who is pushing, down to the second.",
      es: "Cinco maneras de saber quién empuja, al segundo.",
      de: "Fünf Wege, auf die Sekunde genau zu wissen, wer schiebt.",
    },
  },
  {
    from: "setup-poc",
    name: { fr: "Order flow pur", en: "Pure order flow", es: "Order flow puro", de: "Reiner Orderflow" },
    text: {
      fr: "POC, nPOC, valeur, enchère, couloir, delta : six setups sans regarder une option.",
      en: "POC, naked POC, value, auction, corridor, delta: six setups without a glance at options.",
      es: "POC, nPOC, valor, subasta, pasillo, delta: seis setups sin mirar una opción.",
      de: "POC, nPOC, Value, Auktion, Korridor, Delta: sechs Setups ohne einen Blick auf Optionen.",
    },
  },
  {
    from: "gamma-grille",
    name: { fr: "Gamma × order flow", en: "Gamma × order flow", es: "Gamma × order flow", de: "Gamma × Orderflow" },
    text: {
      fr: "Le niveau dit où, le régime dit quoi attendre, le flux dit quand.",
      en: "The level says where, the regime says what to expect, the flow says when.",
      es: "El nivel dice dónde, el régimen dice qué esperar, el flujo dice cuándo.",
      de: "Das Level sagt wo, das Regime sagt, was zu erwarten ist, der Flow sagt wann.",
    },
  },
  {
    from: "setups-journee",
    name: { fr: "Tout enchaîner", en: "Put it together", es: "Júntalo todo", de: "Alles zusammen" },
    text: {
      fr: "Une journée entière, huit situations à trancher, et les fiches à garder sous les yeux.",
      en: "A full day, eight situations to call, and the cards to keep in sight.",
      es: "Un día entero, ocho situaciones por decidir y las fichas para tener a la vista.",
      de: "Ein ganzer Tag, acht Situationen zum Entscheiden und die Karten, die im Blick bleiben.",
    },
  },
];

export const SETUPS_TRACK = {
  key: "setups",
  was: "SETUPS",
  group: "apply",
  name: { fr: "Setups order flow", en: "Order flow setups", es: "Setups de order flow", de: "Orderflow-Setups" },
  text: {
    fr: "La suite du desk : la tape lue de près, puis des setups complets, avec l'order flow seul ou croisé avec le gamma. Chacun filmé dans GexDash, de l'attente à la sortie.",
    en: "The desk, continued: the tape up close, then complete setups, with order flow alone or crossed with gamma. Each one filmed in GexDash, from the wait to the exit.",
    es: "La continuación del desk: la tape de cerca y luego setups completos, con el order flow solo o cruzado con el gamma. Cada uno filmado en GexDash, de la espera a la salida.",
    de: "Die Fortsetzung des Desks: das Tape aus der Nähe, dann komplette Setups, mit Orderflow allein oder gekreuzt mit Gamma. Jedes in GexDash gefilmt, vom Warten bis zum Ausstieg.",
  },
  line: { fr: "Quand attendre, quand entrer, où sortir.", en: "When to wait, when to enter, where to get out.", es: "Cuándo esperar, cuándo entrar, dónde salir.", de: "Wann warten, wann einsteigen, wo aussteigen." },
  live: "https://www.gexdash.app/order-flow",
  film: "confluence",
  stages: SETUPS_STAGES,
};
