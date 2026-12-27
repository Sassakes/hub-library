// Les films des leçons : un mécanisme, en une douzaine de secondes, dans les modules
// GexDash. Les images viennent de films/ (sources Python) et vivent dans public/films ;
// ici, ce qu'on lit à côté : une phrase par étape, dans les quatre langues.
//
// `steps` : le début de chaque étape, en secondes. Un test vérifie que la scène donne
// les mêmes instants.

import { DESK_FILMS, DESK_LESSON_FILM } from "./desk-films.js";
import { SETUP_FILMS, SETUP_LESSON_FILM } from "./setup-films.js";
import { bothWays } from "./sides.js";
import { typo } from "./typo.js";

const F = (dur, steps, title, text) => ({ dur, steps, title, text });

export const FILMS = {
  carnet: F(
    13,
    [0, 2.8, 6.4, 10.1],
    {
      fr: "Un carnet d'ordres : des achats, puis un mur qui les arrête",
      en: "An order book: buying, then a wall that stops it",
      es: "Un libro de órdenes: compras y luego un muro que las frena",
      de: "Ein Orderbuch: Käufe, dann eine Wand, die sie stoppt",
    },
    {
      fr: [
        "À gauche, les acheteurs qui attendent ; à droite, les vendeurs. Au milieu, le prix.",
        "Des achats au marché vident l'ask, tick après tick : le prix monte.",
        "Ici, un iceberg se recharge : les achats continuent, le prix n'avance plus.",
        "L'agression s'épuise. Les vendeurs reprennent la main, le prix redescend.",
      ],
      en: [
        "Waiting buyers on the left, waiting sellers on the right. Price in the middle.",
        "Market buys empty the ask, tick by tick: price rises.",
        "Here an iceberg keeps refilling: the buying goes on, price stops advancing.",
        "The aggression runs out. Sellers take over and price comes back down.",
      ],
      es: [
        "A la izquierda, los compradores que esperan; a la derecha, los vendedores. En medio, el precio.",
        "Las compras a mercado vacían el ask, tick a tick: el precio sube.",
        "Aquí un iceberg se recarga: las compras siguen, el precio ya no avanza.",
        "La agresión se agota. Los vendedores toman el control y el precio baja.",
      ],
      de: [
        "Links die wartenden Käufer, rechts die wartenden Verkäufer. In der Mitte der Preis.",
        "Market-Käufe leeren den Ask, Tick für Tick: Der Preis steigt.",
        "Hier füllt sich ein Iceberg nach: Es wird weiter gekauft, der Preis kommt nicht voran.",
        "Die Aggression erlahmt. Die Verkäufer übernehmen, der Preis fällt zurück.",
      ],
    }
  ),
  profil: F(
    13,
    [0, 3.2, 6.6, 9.3],
    {
      fr: "Comment un profil de volume se construit",
      en: "How a volume profile is built",
      es: "Cómo se construye un perfil de volumen",
      de: "Wie ein Volumenprofil entsteht",
    },
    {
      fr: [
        "Chaque bougie a échangé du volume, à chaque prix qu'elle a traversé.",
        "On empile ce volume prix par prix : c'est le profil.",
        "Le POC : le prix où il s'est échangé le plus.",
        "La zone de valeur, de VAL à VAH : 70 % du volume de la séance.",
      ],
      en: [
        "Every candle traded volume at each price it went through.",
        "Stack that volume price by price: that is the profile.",
        "The POC: the price where the most was traded.",
        "The value area, from VAL to VAH: 70% of the session's volume.",
      ],
      es: [
        "Cada vela negoció volumen en cada precio que recorrió.",
        "Ese volumen se apila precio a precio: eso es el perfil.",
        "El POC: el precio donde más se negoció.",
        "El área de valor, de VAL a VAH: el 70 % del volumen de la sesión.",
      ],
      de: [
        "Jede Kerze hat an jedem Preis, den sie durchlief, Volumen gehandelt.",
        "Dieses Volumen wird Preis für Preis gestapelt: Das ist das Profil.",
        "Der POC: der Preis mit dem meisten Handel.",
        "Die Value Area, von VAL bis VAH: 70 % des Session-Volumens.",
      ],
    }
  ),
  divergence: F(
    13,
    [0, 3.4, 6.2, 9],
    {
      fr: "Une divergence entre le prix et le CVD",
      en: "A divergence between price and CVD",
      es: "Una divergencia entre el precio y el CVD",
      de: "Eine Divergenz zwischen Preis und CVD",
    },
    {
      fr: [
        "Le CVD ajoute les achats agressifs et retranche les ventes. Ici, il suit le prix.",
        "Repli, puis nouvelle poussée : le prix revient vers son sommet.",
        "Le prix fait un sommet plus haut, pas le CVD : les acheteurs agressifs ne portent plus la hausse.",
        "C'est une alerte, pas une entrée : on attend que la structure confirme.",
      ],
      en: [
        "CVD adds aggressive buys and subtracts aggressive sells. Here it follows price.",
        "A pullback, then another push: price comes back to its high.",
        "Price makes a higher high, CVD does not: aggressive buyers no longer carry the move.",
        "It is a warning, not an entry: wait for structure to confirm.",
      ],
      es: [
        "El CVD suma las compras agresivas y resta las ventas. Aquí sigue al precio.",
        "Retroceso y nuevo impulso: el precio vuelve hacia su máximo.",
        "El precio marca un máximo más alto, el CVD no: los compradores agresivos ya no sostienen la subida.",
        "Es un aviso, no una entrada: se espera a que la estructura confirme.",
      ],
      de: [
        "Der CVD addiert aggressive Käufe und zieht Verkäufe ab. Hier folgt er dem Preis.",
        "Rücksetzer, dann ein neuer Schub: Der Preis läuft wieder zum Hoch.",
        "Der Preis macht ein höheres Hoch, der CVD nicht: Aggressive Käufer tragen den Anstieg nicht mehr.",
        "Das ist eine Warnung, kein Einstieg: Erst muss die Struktur bestätigen.",
      ],
    }
  ),
  ouvertures: F(
    13.5,
    [0, 3, 6.4, 9.9],
    {
      fr: "Trois façons d'ouvrir une séance",
      en: "Three ways a session can open",
      es: "Tres formas de abrir una sesión",
      de: "Drei Arten, eine Session zu eröffnen",
    },
    {
      fr: [
        "Même prix, même heure : l'ouverture de New York.",
        "Départ net : le prix s'en va et ne revient pas sur son ouverture.",
        "Faux départ : il monte chercher les stops, puis se retourne.",
        "Range : il tourne autour de son ouverture, aucun camp ne gagne.",
      ],
      en: [
        "Same price, same time: the New York open.",
        "Open drive: price leaves and does not come back to its open.",
        "False start: it runs up into the stops, then turns.",
        "Range: it rotates around its open, neither side wins.",
      ],
      es: [
        "Mismo precio, misma hora: la apertura de Nueva York.",
        "Salida limpia: el precio se va y no vuelve a su apertura.",
        "Falsa salida: sube a buscar los stops y se da la vuelta.",
        "Rango: gira en torno a su apertura, no gana ningún bando.",
      ],
      de: [
        "Gleicher Preis, gleiche Uhrzeit: die New Yorker Eröffnung.",
        "Open Drive: Der Preis läuft los und kehrt nicht zur Eröffnung zurück.",
        "Fehlstart: Er holt oben die Stops und dreht dann.",
        "Range: Er pendelt um die Eröffnung, keine Seite gewinnt.",
      ],
    }
  ),
  footprint: F(
    13,
    [0, 2.8, 5.8, 9.2],
    {
      fr: "Ouvrir une bougie : le footprint",
      en: "Opening up a candle: the footprint",
      es: "Abrir una vela: el footprint",
      de: "Eine Kerze öffnen: der Footprint",
    },
    {
      fr: [
        "Une bougie dit où le prix est allé. Pas qui l'y a poussé.",
        "Ouverte, elle montre chaque prix : ventes agressives à gauche, achats agressifs à droite.",
        "Les achats se comparent aux ventes d'un cran plus bas, en diagonale. Trois fois plus : une imbalance.",
        "Trois d'affilée forment une zone à surveiller. En orange, le POC de la bougie.",
      ],
      en: [
        "A candle says where price went. Not who pushed it there.",
        "Opened up, it shows every price: aggressive sells on the left, aggressive buys on the right.",
        "Buys are compared with sells one row lower, on the diagonal. Three times more: an imbalance.",
        "Three in a row form a zone worth watching. In orange, the candle's POC.",
      ],
      es: [
        "Una vela dice adónde fue el precio. No quién lo empujó.",
        "Abierta, muestra cada precio: ventas agresivas a la izquierda, compras agresivas a la derecha.",
        "Las compras se comparan con las ventas de una fila más abajo, en diagonal. El triple: un imbalance.",
        "Tres seguidas forman una zona a vigilar. En naranja, el POC de la vela.",
      ],
      de: [
        "Eine Kerze zeigt, wohin der Preis lief. Nicht, wer ihn dorthin geschoben hat.",
        "Geöffnet zeigt sie jeden Preis: links aggressive Verkäufe, rechts aggressive Käufe.",
        "Käufe vergleicht man diagonal mit den Verkäufen eine Zeile tiefer. Dreimal mehr: eine Imbalance.",
        "Drei in Folge bilden eine Zone, die du beobachtest. In Orange der POC der Kerze.",
      ],
    }
  ),
  cassure: F(
    13,
    [0, 3.2, 6, 9.2],
    {
      fr: "Vraie ou fausse cassure",
      en: "Real or false breakout",
      es: "Ruptura real o falsa",
      de: "Echter oder falscher Ausbruch",
    },
    {
      fr: [
        "Deux fois le même range, deux fois la même résistance.",
        "Les deux cassent. À cet instant, rien ne permet encore de trancher.",
        "À gauche, beaucoup d'achats et plus aucune avance : ils sont absorbés, le prix rentre dans le range.",
        "À droite, le prix clôture au-dessus, revient tester le niveau, et repart.",
      ],
      en: [
        "The same range twice, the same resistance twice.",
        "Both break. At this point, nothing settles it yet.",
        "On the left, heavy buying and no more progress: it is absorbed, price falls back into the range.",
        "On the right, price closes above, comes back to test the level, and moves on.",
      ],
      es: [
        "Dos veces el mismo rango, dos veces la misma resistencia.",
        "Los dos rompen. En ese instante, nada permite decidir todavía.",
        "A la izquierda, muchas compras y ningún avance: se absorben y el precio vuelve al rango.",
        "A la derecha, el precio cierra por encima, vuelve a probar el nivel y sigue.",
      ],
      de: [
        "Zweimal dieselbe Range, zweimal derselbe Widerstand.",
        "Beide brechen aus. In diesem Moment ist noch nichts entschieden.",
        "Links viel Kaufdruck, kein Fortschritt: Er wird absorbiert, der Preis fällt in die Range zurück.",
        "Rechts schließt der Preis darüber, testet das Level noch einmal und läuft weiter.",
      ],
    }
  ),
  itineraire: F(
    13.5,
    [0, 3.4, 6.4, 9.6],
    {
      fr: "Les niveaux d'une journée, l'un après l'autre",
      en: "The levels of a day, one after another",
      es: "Los niveles de un día, uno tras otro",
      de: "Die Level eines Tages, eines nach dem anderen",
    },
    {
      fr: [
        "Avant l'ouverture, les niveaux sont posés : la veille, la nuit, le POC.",
        "Le prix va d'abord chercher le haut de la nuit, et s'y fait rejeter.",
        "Il revient alors vers le volume : le POC de la veille.",
        "Puis vers le bas de la nuit. Chaque niveau perdu désigne le suivant.",
      ],
      en: [
        "Before the open, the levels are set: the prior day, the night, the POC.",
        "Price first goes for the overnight high, and gets rejected there.",
        "It then comes back to volume: the prior day's POC.",
        "Then to the overnight low. Each level lost points to the next.",
      ],
      es: [
        "Antes de la apertura, los niveles ya están: el día anterior, la noche, el POC.",
        "El precio va primero a por el máximo de la noche, y ahí lo rechazan.",
        "Entonces vuelve hacia el volumen: el POC del día anterior.",
        "Luego hacia el mínimo de la noche. Cada nivel perdido señala el siguiente.",
      ],
      de: [
        "Vor der Eröffnung stehen die Level: Vortag, Overnight, POC.",
        "Der Preis läuft zuerst das Overnight-Hoch an und wird dort abgewiesen.",
        "Dann geht es zurück zum Volumen: zum POC des Vortags.",
        "Danach zum Overnight-Tief. Jedes verlorene Level zeigt auf das nächste.",
      ],
    }
  ),
  structure: F(
    13,
    [0, 3.6, 6.6, 9.2],
    {
      fr: "Ce qui casse une structure, et ce qui ne la casse pas",
      en: "What breaks a structure, and what does not",
      es: "Qué rompe una estructura, y qué no",
      de: "Was eine Struktur bricht und was nicht",
    },
    {
      fr: [
        "Des sommets et des creux de plus en plus hauts : la tendance est haussière.",
        "On surveille le dernier creux : tant qu'il tient, rien n'a changé.",
        "Une mèche en dessous n'est pas une cassure : la bougie clôture au-dessus.",
        "Une clôture en dessous, si : CHOCH, le marché change de caractère.",
      ],
      en: [
        "Higher highs and higher lows: the trend is up.",
        "Watch the last low: as long as it holds, nothing has changed.",
        "A wick below is not a break: the candle closes above.",
        "A close below is one: CHOCH, the market changes character.",
      ],
      es: [
        "Máximos y mínimos cada vez más altos: la tendencia es alcista.",
        "Se vigila el último mínimo: mientras aguante, nada ha cambiado.",
        "Una mecha por debajo no es una ruptura: la vela cierra por encima.",
        "Un cierre por debajo sí lo es: CHOCH, el mercado cambia de carácter.",
      ],
      de: [
        "Höhere Hochs und höhere Tiefs: Der Trend zeigt nach oben.",
        "Beobachte das letzte Tief: Solange es hält, hat sich nichts geändert.",
        "Ein Docht darunter ist kein Bruch: Die Kerze schließt darüber.",
        "Ein Schlusskurs darunter schon: CHOCH, der Markt ändert seinen Charakter.",
      ],
    }
  ),
  liquidite: F(
    13,
    [0, 3.4, 6.4, 9.2],
    {
      fr: "Un balayage de liquidité",
      en: "A liquidity sweep",
      es: "Un barrido de liquidez",
      de: "Ein Liquidity Sweep",
    },
    {
      fr: [
        "Deux sommets au même prix, deux creux au même prix : tout le monde les voit.",
        "Derrière eux s'accumulent les stops : BSL au-dessus, SSL en dessous.",
        "Le prix va les chercher, les déclenche, puis clôture de nouveau dessous.",
        "L'autre côté devient la cible naturelle : les stops sous les creux.",
      ],
      en: [
        "Two highs at the same price, two lows at the same price: everyone sees them.",
        "Stops pile up behind them: BSL above, SSL below.",
        "Price goes for them, triggers them, then closes back below.",
        "The other side becomes the natural target: the stops under the lows.",
      ],
      es: [
        "Dos máximos al mismo precio, dos mínimos al mismo precio: todo el mundo los ve.",
        "Detrás se acumulan los stops: BSL arriba, SSL abajo.",
        "El precio va a buscarlos, los activa y vuelve a cerrar por debajo.",
        "El otro lado pasa a ser el objetivo natural: los stops bajo los mínimos.",
      ],
      de: [
        "Zwei Hochs auf gleicher Höhe, zwei Tiefs auf gleicher Höhe: Jeder sieht sie.",
        "Dahinter sammeln sich die Stops: BSL oben, SSL unten.",
        "Der Preis holt sie ab, löst sie aus und schließt wieder darunter.",
        "Die andere Seite wird zum natürlichen Ziel: die Stops unter den Tiefs.",
      ],
    }
  ),
  fvg: F(
    13,
    [0, 3, 5.6, 9.3],
    {
      fr: "Un FVG, de sa naissance à son inversion",
      en: "An FVG, from birth to inversion",
      es: "Un FVG, de su nacimiento a su inversión",
      de: "Ein FVG, von der Entstehung bis zur Inversion",
    },
    {
      fr: [
        "Trois bougies. Celle du milieu va trop vite : presque personne n'a pu échanger dans l'autre sens.",
        "Entre la mèche de la première et celle de la troisième reste un vide : le FVG.",
        "Le prix revient le combler. Sa moitié, la CE, est le niveau à surveiller.",
        "S'il clôture de l'autre côté, la zone s'inverse : l'ancien support agit comme résistance.",
      ],
      en: [
        "Three candles. The middle one moves too fast: almost no one could trade the other way.",
        "Between the first candle's wick and the third's, a gap remains: the FVG.",
        "Price comes back to fill it. Its midpoint, the CE, is the level to watch.",
        "If price closes through it, the zone inverts: former support acts as resistance.",
      ],
      es: [
        "Tres velas. La del medio va demasiado rápido: casi nadie pudo negociar en el otro sentido.",
        "Entre la mecha de la primera y la de la tercera queda un hueco: el FVG.",
        "El precio vuelve a llenarlo. Su mitad, la CE, es el nivel a vigilar.",
        "Si cierra del otro lado, la zona se invierte: el antiguo soporte actúa como resistencia.",
      ],
      de: [
        "Drei Kerzen. Die mittlere läuft zu schnell: Kaum jemand konnte in die Gegenrichtung handeln.",
        "Zwischen dem Docht der ersten und dem der dritten bleibt eine Lücke: das FVG.",
        "Der Preis kommt zurück und füllt sie. Ihre Mitte, das CE, ist das entscheidende Level.",
        "Schließt er auf der anderen Seite, kehrt sich die Zone um: Aus Unterstützung wird Widerstand.",
      ],
    }
  ),
  orderblock: F(
    13,
    [0, 3, 5.6, 8.6],
    {
      fr: "Un order block, du balayage au retest",
      en: "An order block, from sweep to retest",
      es: "Un order block, del barrido al retest",
      de: "Ein Order Block, vom Sweep bis zum Retest",
    },
    {
      fr: [
        "Le prix balaye un creux : les stops posés dessous sont déclenchés.",
        "La dernière bougie baissière avant le départ : c'est l'order block.",
        "Le départ est net : il laisse un FVG et casse la structure.",
        "Au retour, on surveille la réaction dans la zone, autour de sa moitié (MT).",
      ],
      en: [
        "Price sweeps a low: the stops resting below are triggered.",
        "The last down candle before the move: that is the order block.",
        "The move is clean: it leaves an FVG and breaks structure.",
        "On the return, watch the reaction inside the zone, around its midpoint (MT).",
      ],
      es: [
        "El precio barre un mínimo: se activan los stops que había debajo.",
        "La última vela bajista antes del impulso: ese es el order block.",
        "El impulso es limpio: deja un FVG y rompe la estructura.",
        "A la vuelta se vigila la reacción en la zona, en torno a su mitad (MT).",
      ],
      de: [
        "Der Preis räumt ein Tief ab: Die Stops darunter werden ausgelöst.",
        "Die letzte Abwärtskerze vor dem Antritt: Das ist der Order Block.",
        "Der Antritt ist klar: Er hinterlässt ein FVG und bricht die Struktur.",
        "Beim Rücklauf zählt die Reaktion in der Zone, rund um ihre Mitte (MT).",
      ],
    }
  ),
  rejet: F(
    12.5,
    [0, 3.4, 5.9, 8.4],
    {
      fr: "Un rejection block : la mèche devient la zone",
      en: "A rejection block: the wick becomes the zone",
      es: "Un rejection block: la mecha se convierte en la zona",
      de: "Ein Rejection Block: Der Docht wird zur Zone",
    },
    {
      fr: [
        "Des sommets égaux, et des stops au-dessus.",
        "Une mèche les dépasse, mais le corps clôture dessous : ce prix est refusé.",
        "Cette mèche devient la zone : du haut du corps jusqu'à sa pointe.",
        "Si le prix y revient, c'est là qu'on guette une nouvelle réaction.",
      ],
      en: [
        "Equal highs, and stops above them.",
        "A wick goes through, but the body closes below: that price is rejected.",
        "That wick becomes the zone: from the top of the body to its tip.",
        "If price comes back, this is where to look for another reaction.",
      ],
      es: [
        "Máximos iguales, y stops por encima.",
        "Una mecha los supera, pero el cuerpo cierra por debajo: ese precio es rechazado.",
        "Esa mecha se convierte en la zona: del techo del cuerpo hasta su punta.",
        "Si el precio vuelve, ahí es donde se busca una nueva reacción.",
      ],
      de: [
        "Gleiche Hochs, und darüber Stops.",
        "Ein Docht geht darüber, doch der Körper schließt darunter: Dieser Preis wird abgelehnt.",
        "Der Docht wird zur Zone: vom oberen Ende des Körpers bis zur Spitze.",
        "Kommt der Preis zurück, achtest du genau hier auf eine neue Reaktion.",
      ],
    }
  ),
  po3: F(
    13,
    [0, 3.4, 6.4, 10.4],
    {
      fr: "Une journée en trois temps",
      en: "A day in three phases",
      es: "Un día en tres fases",
      de: "Ein Tag in drei Phasen",
    },
    {
      fr: [
        "Accumulation : l'Asie pose un range. À gauche, la bougie du jour reste minuscule.",
        "Manipulation : Londres part du mauvais côté et prend les stops sous le range.",
        "Distribution : New York pousse dans le vrai sens de la journée.",
        "Vu d'en haut, ce n'est qu'une bougie : ouverture, mèche, corps.",
      ],
      en: [
        "Accumulation: Asia sets a range. On the left, the daily candle stays tiny.",
        "Manipulation: London goes the wrong way and takes the stops under the range.",
        "Distribution: New York drives in the day's real direction.",
        "Seen from above, it is just one candle: open, wick, body.",
      ],
      es: [
        "Acumulación: Asia marca un rango. A la izquierda, la vela del día sigue siendo minúscula.",
        "Manipulación: Londres sale hacia el lado equivocado y se lleva los stops bajo el rango.",
        "Distribución: Nueva York empuja en el sentido real del día.",
        "Visto desde arriba, es solo una vela: apertura, mecha, cuerpo.",
      ],
      de: [
        "Akkumulation: Asien legt eine Range fest. Links bleibt die Tageskerze winzig.",
        "Manipulation: London läuft in die falsche Richtung und holt die Stops unter der Range.",
        "Distribution: New York läuft in die eigentliche Tagesrichtung.",
        "Von oben betrachtet ist es nur eine Kerze: Eröffnung, Docht, Körper.",
      ],
    }
  ),
  retest: F(
    13,
    [0, 3, 6.4, 9.8],
    {
      fr: "La même zone, deux footprints",
      en: "The same zone, two footprints",
      es: "La misma zona, dos footprints",
      de: "Dieselbe Zone, zwei Footprints",
    },
    {
      fr: [
        "Le même FVG, attaqué deux fois par des vendeurs : delta −380.",
        "À gauche, ils s'éteignent : −142. Puis les acheteurs prennent la main, +265.",
        "À droite, ils accélèrent : −520, puis −635. La zone cède.",
        "La zone dit où regarder. Le footprint dit ce qui s'y passe.",
      ],
      en: [
        "The same FVG, attacked twice by sellers: delta −380.",
        "On the left they fade: −142. Then buyers take over, +265.",
        "On the right they accelerate: −520, then −635. The zone gives way.",
        "The zone tells you where to look. The footprint tells you what happens there.",
      ],
      es: [
        "El mismo FVG, atacado dos veces por vendedores: delta −380.",
        "A la izquierda se apagan: −142. Luego mandan los compradores, +265.",
        "A la derecha aceleran: −520 y después −635. La zona cede.",
        "La zona dice dónde mirar. El footprint dice qué ocurre ahí.",
      ],
      de: [
        "Dasselbe FVG, zweimal von Verkäufern angegriffen: Delta −380.",
        "Links lassen sie nach: −142. Dann übernehmen die Käufer, +265.",
        "Rechts legen sie nach: −520, dann −635. Die Zone bricht.",
        "Die Zone sagt, wo du hinschaust. Der Footprint sagt, was dort passiert.",
      ],
    }
  ),
  couverture: F(
    13.5,
    [0, 3, 5.6, 9.4],
    {
      fr: "Comment un dealer se couvre",
      en: "How a dealer hedges",
      es: "Cómo se cubre un dealer",
      de: "Wie ein Dealer hedgt",
    },
    {
      fr: [
        "Tu achètes un call, un dealer te le vend. Le delta dit de combien l'option suit le prix.",
        "Pour rester neutre, il achète ce delta en futures.",
        "Le prix monte, il rachète ; il baisse, il revend. Short gamma : il pousse avec le mouvement.",
        "S'il a acheté l'option, tout s'inverse : il vend la hausse, achète la baisse. Long gamma : il freine.",
      ],
      en: [
        "You buy a call, a dealer sells it to you. Delta says how closely the option follows price.",
        "To stay neutral, the dealer buys that much delta in futures.",
        "Price rises, they buy more; it falls, they sell. Short gamma: they push with the move.",
        "If the dealer bought the option, it all flips: sell rallies, buy dips. Long gamma: they slow it down.",
      ],
      es: [
        "Compras un call y un dealer te lo vende. El delta dice cuánto sigue la opción al precio.",
        "Para seguir neutral, compra ese delta en futuros.",
        "El precio sube y compra más; baja y vende. Short gamma: empuja con el movimiento.",
        "Si compró la opción, todo se invierte: vende la subida, compra la bajada. Long gamma: frena.",
      ],
      de: [
        "Du kaufst einen Call, ein Dealer verkauft ihn dir. Das Delta sagt, wie stark die Option dem Preis folgt.",
        "Um neutral zu bleiben, kauft er dieses Delta in Futures.",
        "Steigt der Preis, kauft er nach; fällt er, verkauft er. Short Gamma: Er schiebt mit der Bewegung.",
        "Hat er die Option gekauft, dreht sich alles: Er verkauft Anstiege, kauft Rücksetzer. Long Gamma: Er bremst.",
      ],
    }
  ),
  regimes: F(
    13.5,
    [0, 3, 6.4, 9],
    {
      fr: "Long gamma, short gamma : ce que font les dealers",
      en: "Long gamma, short gamma: what dealers do",
      es: "Long gamma, short gamma: qué hacen los dealers",
      de: "Long Gamma, Short Gamma: was Dealer tun",
    },
    {
      fr: [
        "Au-dessus du flip, les dealers sont long gamma.",
        "Ils vendent les hausses et achètent les baisses : le prix oscille, amorti.",
        "Sous le flip, ils passent short gamma.",
        "Ils vendent les baisses et achètent les hausses : les mouvements s'allongent.",
      ],
      en: [
        "Above the flip, dealers are long gamma.",
        "They sell rallies and buy dips: price swings, dampened.",
        "Below the flip, they turn short gamma.",
        "They sell dips and buy rallies: moves stretch.",
      ],
      es: [
        "Por encima del flip, los dealers están long gamma.",
        "Venden las subidas y compran las bajadas: el precio oscila, amortiguado.",
        "Por debajo del flip, pasan a short gamma.",
        "Venden las bajadas y compran las subidas: los movimientos se alargan.",
      ],
      de: [
        "Über dem Flip sind Dealer long Gamma.",
        "Sie verkaufen Anstiege und kaufen Rücksetzer: Der Preis pendelt gedämpft.",
        "Unter dem Flip drehen sie auf short Gamma.",
        "Sie verkaufen Rücksetzer und kaufen Anstiege: Die Bewegungen werden länger.",
      ],
    }
  ),
  murs: F(
    13,
    [0, 3.4, 6.2, 9],
    {
      fr: "D'où viennent les murs et le flip",
      en: "Where the walls and the flip come from",
      es: "De dónde salen los muros y el flip",
      de: "Woher die Walls und der Flip kommen",
    },
    {
      fr: [
        "Chaque barre est un strike : gamma positif à droite, négatif à gauche.",
        "La plus grosse concentration de calls au-dessus du prix : le Call Wall.",
        "La plus grosse de puts en dessous : le Put Wall. Là où le signe change : le Gamma Flip.",
        "Un mur est une zone où une réaction est probable. Jamais une garantie.",
      ],
      en: [
        "Each bar is a strike: positive gamma to the right, negative to the left.",
        "The largest call concentration above price: the Call Wall.",
        "The largest put concentration below: the Put Wall. Where the sign changes: the Gamma Flip.",
        "A wall is a zone where a reaction is likely. Never a guarantee.",
      ],
      es: [
        "Cada barra es un strike: gamma positivo a la derecha, negativo a la izquierda.",
        "La mayor concentración de calls por encima del precio: el Call Wall.",
        "La mayor de puts por debajo: el Put Wall. Donde cambia el signo: el Gamma Flip.",
        "Un muro es una zona donde es probable una reacción. Nunca una garantía.",
      ],
      de: [
        "Jeder Balken ist ein Strike: positives Gamma rechts, negatives links.",
        "Die größte Call-Konzentration über dem Preis: die Call Wall.",
        "Die größte Put-Konzentration darunter: die Put Wall. Wo das Vorzeichen wechselt: der Gamma Flip.",
        "Eine Wall ist eine Zone, in der eine Reaktion wahrscheinlich ist. Nie eine Garantie.",
      ],
    }
  ),
  derive: F(
    13,
    [0, 3.4, 6.8, 10],
    {
      fr: "La dérive d'après-midi : vanna et charm",
      en: "The afternoon drift: vanna and charm",
      es: "La deriva de la tarde: vanna y charm",
      de: "Die Nachmittagsdrift: Vanna und Charm",
    },
    {
      fr: [
        "Le VIX est haut, les puts sont chers. Pour se couvrir, les dealers qui les ont vendus ont vendu des futures.",
        "Le VIX retombe, le delta de ces puts fond : ils rachètent. C'est la vanna.",
        "Le temps qui passe fait le même travail : c'est le charm. Le prix dérive, sans à-coups.",
        "Si le VIX remonte, le flux s'inverse et la dérive s'arrête net.",
      ],
      en: [
        "VIX is high, puts are expensive. To hedge, the dealers who sold them have sold futures.",
        "VIX falls, the delta of those puts melts: they buy back. That is vanna.",
        "The passing of time does the same work: that is charm. Price drifts, without jolts.",
        "If VIX turns up, the flow reverses and the drift stops dead.",
      ],
      es: [
        "El VIX está alto, los puts son caros. Para cubrirse, los dealers que los vendieron han vendido futuros.",
        "El VIX baja, el delta de esos puts se derrite: recompran. Eso es vanna.",
        "El paso del tiempo hace el mismo trabajo: eso es charm. El precio deriva, sin sobresaltos.",
        "Si el VIX repunta, el flujo se invierte y la deriva se corta en seco.",
      ],
      de: [
        "Der VIX ist hoch, Puts sind teuer. Zur Absicherung haben die Dealer, die sie verkauft haben, Futures verkauft.",
        "Der VIX fällt, das Delta dieser Puts schmilzt: Sie kaufen zurück. Das ist Vanna.",
        "Die verstreichende Zeit wirkt genauso: Das ist Charm. Der Preis driftet, ohne Rucke.",
        "Dreht der VIX nach oben, kehrt sich der Flow um und die Drift reißt ab.",
      ],
    }
  ),
  carte: F(
    13,
    [0, 3.2, 6, 9.4],
    {
      fr: "Lire une carte gamma",
      en: "Reading a gamma map",
      es: "Leer un mapa gamma",
      de: "Eine Gamma-Karte lesen",
    },
    {
      fr: [
        "Chaque bande est un strike. Plus elle est vive, plus il porte de gamma.",
        "La plus grosse est le King Node, le HGEX de GexDash : le repère de la séance.",
        "Sur la route, un gatekeeper : le prix doit d'abord en venir à bout.",
        "Derrière, presque rien : une poche d'air. Le prix la traverse vite, jusqu'au nœud suivant.",
      ],
      en: [
        "Each band is a strike. The brighter it is, the more gamma it carries.",
        "The largest is the King Node, HGEX in GexDash: the session's reference point.",
        "On the way, a gatekeeper: price has to get through it first.",
        "Behind it, almost nothing: an air pocket. Price crosses it fast, up to the next node.",
      ],
      es: [
        "Cada banda es un strike. Cuanto más viva, más gamma lleva.",
        "La mayor es el King Node, el HGEX de GexDash: la referencia de la sesión.",
        "En el camino, un gatekeeper: el precio tiene que superarlo primero.",
        "Detrás, casi nada: una bolsa de aire. El precio la cruza rápido, hasta el siguiente nodo.",
      ],
      de: [
        "Jedes Band ist ein Strike. Je heller, desto mehr Gamma trägt er.",
        "Das größte ist der King Node, in GexDash HGEX: der Bezugspunkt der Session.",
        "Auf dem Weg liegt ein Gatekeeper: Den muss der Preis zuerst überwinden.",
        "Dahinter fast nichts: ein Luftloch. Der Preis durchquert es schnell, bis zum nächsten Node.",
      ],
    }
  ),
  bande: F(
    12.5,
    [0, 3, 5.6, 8.6],
    {
      fr: "Un niveau est une bande, pas une ligne",
      en: "A level is a band, not a line",
      es: "Un nivel es una banda, no una línea",
      de: "Ein Level ist ein Band, keine Linie",
    },
    {
      fr: [
        "On trace un mur comme une ligne.",
        "Le prix, lui, réagit dans une bande : environ 20 points de chaque côté sur NQ.",
        "Un stop collé à la ligne saute sur un simple dépassement, alors que l'idée tient encore.",
        "Derrière la bande, il ne saute que si l'idée est fausse. La taille baisse, le risque en dollars reste le même.",
      ],
      en: [
        "A wall is drawn as a line.",
        "Price reacts inside a band: about 20 points either side on NQ.",
        "A stop glued to the line gets hit by a simple overshoot, while the idea still holds.",
        "Behind the band, it is hit only if the idea is wrong. Size goes down, dollar risk stays the same.",
      ],
      es: [
        "Un muro se dibuja como una línea.",
        "El precio reacciona dentro de una banda: unos 20 puntos a cada lado en NQ.",
        "Un stop pegado a la línea salta con un simple exceso, cuando la idea sigue en pie.",
        "Detrás de la banda, solo salta si la idea es errónea. El tamaño baja, el riesgo en dólares no cambia.",
      ],
      de: [
        "Eine Wall zeichnet man als Linie.",
        "Der Preis reagiert in einem Band: rund 20 Punkte auf jeder Seite beim NQ.",
        "Ein Stop direkt an der Linie wird schon von einem Überschießen geholt, obwohl die Idee noch gilt.",
        "Hinter dem Band wird er nur geholt, wenn die Idee falsch ist. Die Größe sinkt, das Dollar-Risiko bleibt gleich.",
      ],
    }
  ),
  terrain: F(
    13,
    [0, 3.2, 6.2, 9.4],
    {
      fr: "Le même achat, deux terrains",
      en: "The same buy, two terrains",
      es: "La misma compra, dos terrenos",
      de: "Derselbe Kauf, zwei Umgebungen",
    },
    {
      fr: [
        "Le même achat agressif, la même taille, au même prix.",
        "À gauche, presque pas de gamma au-dessus : rien ne le freine.",
        "À droite, un gros nœud positif : les dealers vendent dans la hausse, le prix cale.",
        "Le flux dit qui pousse. Le terrain dit jusqu'où ça peut aller.",
      ],
      en: [
        "The same aggressive buy, the same size, at the same price.",
        "On the left, almost no gamma above: nothing slows it down.",
        "On the right, a large positive node: dealers sell into the rally, price stalls.",
        "Flow tells you who is pushing. Terrain tells you how far it can go.",
      ],
      es: [
        "La misma compra agresiva, el mismo tamaño, al mismo precio.",
        "A la izquierda, casi no hay gamma por encima: nada la frena.",
        "A la derecha, un gran nodo positivo: los dealers venden la subida y el precio se atasca.",
        "El flujo dice quién empuja. El terreno dice hasta dónde puede llegar.",
      ],
      de: [
        "Derselbe aggressive Kauf, dieselbe Größe, derselbe Preis.",
        "Links liegt darüber kaum Gamma: Nichts bremst ihn.",
        "Rechts ein großer positiver Node: Dealer verkaufen in den Anstieg, der Preis bleibt hängen.",
        "Der Flow zeigt, wer schiebt. Die Umgebung zeigt, wie weit es gehen kann.",
      ],
    }
  ),
  contrat: F(
    12.5,
    [0, 3, 5.8, 8.8],
    {
      fr: "Un tick, un point, des dollars",
      en: "A tick, a point, dollars",
      es: "Un tick, un punto, dólares",
      de: "Ein Tick, ein Punkt, Dollar",
    },
    {
      fr: [
        "Le prix avance par ticks de 0,25 point. Un tick vaut 5 $ sur NQ, 0,50 $ sur MNQ.",
        "Quatre ticks font un point : 20 $ sur NQ, 2 $ sur MNQ.",
        "Dix points contre toi : 200 $ ou 20 $. Le même graphique, pas le même compte.",
        "Sur ES, le point vaut 50 $, mais l'indice bouge de bien moins de points.",
      ],
      en: [
        "Price moves in ticks of 0.25 point. One tick is worth $5 on NQ, $0.50 on MNQ.",
        "Four ticks make one point: $20 on NQ, $2 on MNQ.",
        "Ten points against you: $200 or $20. The same chart, not the same account.",
        "On ES, a point is worth $50, but the index moves far fewer points.",
      ],
      es: [
        "El precio avanza en ticks de 0,25 puntos. Un tick vale 5 $ en NQ y 0,50 $ en MNQ.",
        "Cuatro ticks son un punto: 20 $ en NQ, 2 $ en MNQ.",
        "Diez puntos en contra: 200 $ o 20 $. El mismo gráfico, no la misma cuenta.",
        "En ES, el punto vale 50 $, pero el índice se mueve muchos menos puntos.",
      ],
      de: [
        "Der Preis bewegt sich in Ticks von 0,25 Punkten. Ein Tick ist beim NQ 5 $ wert, beim MNQ 0,50 $.",
        "Vier Ticks sind ein Punkt: 20 $ beim NQ, 2 $ beim MNQ.",
        "Zehn Punkte gegen dich: 200 $ oder 20 $. Derselbe Chart, nicht dasselbe Konto.",
        "Beim ES ist der Punkt 50 $ wert, doch der Index bewegt sich um deutlich weniger Punkte.",
      ],
    }
  ),
  attendu: F(
    13,
    [0, 3.2, 6, 9.6],
    {
      fr: "L'expected move d'une séance",
      en: "A session's expected move",
      es: "El expected move de una sesión",
      de: "Der Expected Move einer Session",
    },
    {
      fr: [
        "Le straddle, un call et un put au prix du jour, dit combien le marché paie pour que ça bouge : ici 160 points.",
        "Reporté de part et d'autre de l'ouverture, il donne deux bornes : EM+ et EM−.",
        "La jauge montre la part déjà faite. À 71 %, il reste moins de route que le matin.",
        "58 % de chances de finir dedans : quatre fois sur dix, ça sort. Ce n'est pas un mur.",
      ],
      en: [
        "The straddle, a call and a put at today's price, shows what the market pays for movement: 160 points here.",
        "Projected either side of the open, it gives two bounds: EM+ and EM−.",
        "The gauge shows how much is already used. At 71%, less road is left than in the morning.",
        "A 58% chance of finishing inside: four times out of ten, it ends outside. It is not a wall.",
      ],
      es: [
        "El straddle, un call y un put al precio del día, dice cuánto paga el mercado por moverse: aquí, 160 puntos.",
        "Proyectado a ambos lados de la apertura, da dos límites: EM+ y EM−.",
        "El indicador muestra la parte ya hecha. Al 71 %, queda menos camino que por la mañana.",
        "Un 58 % de probabilidad de acabar dentro: cuatro de cada diez veces, sale. No es un muro.",
      ],
      de: [
        "Der Straddle, ein Call und ein Put zum aktuellen Preis, zeigt, was der Markt für Bewegung zahlt: hier 160 Punkte.",
        "Zu beiden Seiten der Eröffnung abgetragen, ergibt er zwei Grenzen: EM+ und EM−.",
        "Die Anzeige zeigt, wie viel schon gelaufen ist. Bei 71 % ist weniger Weg übrig als am Morgen.",
        "58 % Wahrscheinlichkeit, innerhalb zu schließen: In vier von zehn Fällen endet es außerhalb. Es ist keine Wall.",
      ],
    }
  ),
  seance: F(
    13.5,
    [0, 3.4, 6.4, 9.2],
    {
      fr: "De vingt-quatre lignes à deux scénarios",
      en: "From twenty-four lines to two scenarios",
      es: "De veinticuatro líneas a dos escenarios",
      de: "Von vierundzwanzig Linien zu zwei Szenarien",
    },
    {
      fr: [
        "Tous les niveaux à la fois : vingt-quatre lignes. Plus aucune ne compte.",
        "On fusionne ceux qui se touchent, on laisse les isolés : il reste cinq zones.",
        "Pour la plus proche, deux chemins écrits d'avance : le prix l'accepte, ou il est rejeté.",
        "L'ouverture choisit. Tu n'as plus qu'à reconnaître lequel se joue.",
      ],
      en: [
        "Every level at once: twenty-four lines. None of them matters any more.",
        "Merge those that touch, drop the isolated ones: five zones are left.",
        "For the nearest one, two paths written in advance: price accepts it, or gets rejected.",
        "The open chooses. You only have to recognise which one is playing out.",
      ],
      es: [
        "Todos los niveles a la vez: veinticuatro líneas. Ya ninguna importa.",
        "Se fusionan los que se tocan y se dejan los aislados: quedan cinco zonas.",
        "Para la más cercana, dos caminos escritos de antemano: el precio la acepta o es rechazado.",
        "La apertura elige. Tú solo tienes que reconocer cuál se está dando.",
      ],
      de: [
        "Alle Level auf einmal: vierundzwanzig Linien. Keine zählt mehr.",
        "Was sich berührt, wird zusammengefasst, Einzelnes fällt weg: Es bleiben fünf Zonen.",
        "Für die nächste gibt es zwei vorab notierte Wege: Der Preis akzeptiert sie oder wird abgewiesen.",
        "Die Eröffnung entscheidet. Du musst nur noch erkennen, welcher Weg läuft.",
      ],
    }
  ),
  risque: F(
    13,
    [0, 3.2, 6, 9.2],
    {
      fr: "Le stop d'abord, la taille ensuite",
      en: "Stop first, size second",
      es: "Primero el stop, después el tamaño",
      de: "Erst der Stop, dann die Größe",
    },
    {
      fr: [
        "Le stop se place là où l'idée devient fausse : sous le creux.",
        "22 points à 2 $ le point : chaque MNQ risque 44 $.",
        "200 $ de risque prévus, divisés par 44 : quatre contrats, pas cinq.",
        "Le stop doit s'éloigner ? La taille tombe à deux, le risque ne change pas.",
      ],
      en: [
        "The stop goes where the idea becomes wrong: below the low.",
        "22 points at $2 a point: each MNQ risks $44.",
        "$200 of planned risk, divided by 44: four contracts, not five.",
        "The stop needs more room? Size drops to two, the risk does not change.",
      ],
      es: [
        "El stop va donde la idea deja de ser válida: bajo el mínimo.",
        "22 puntos a 2 $ el punto: cada MNQ arriesga 44 $.",
        "200 $ de riesgo previsto entre 44: cuatro contratos, no cinco.",
        "¿El stop necesita más espacio? El tamaño baja a dos, el riesgo no cambia.",
      ],
      de: [
        "Der Stop liegt dort, wo die Idee falsch wird: unter dem Tief.",
        "22 Punkte zu 2 $ pro Punkt: Jeder MNQ riskiert 44 $.",
        "200 $ geplantes Risiko, geteilt durch 44: vier Kontrakte, nicht fünf.",
        "Der Stop braucht mehr Platz? Die Größe sinkt auf zwei, das Risiko ändert sich nicht.",
      ],
    }
  ),
  crush: F(
    13,
    [0, 3.0, 6.4, 9.4],
    {
      fr: "Une annonce : le bon sens, une volatilité qui s'effondre, une option qui perd",
      en: "A news release: right direction, collapsing volatility, an option that loses",
      es: "Una noticia: buena dirección, volatilidad que se hunde, una opción que pierde",
      de: "Eine Nachricht: richtige Richtung, einbrechende Volatilität, eine Option, die verliert",
    },
    {
      fr: [
        "Avant une annonce, le prix patiente. La volatilité implicite, elle, commence à monter.",
        "La prime du call passe de 130 à 250 points, alors que le prix n'a pas bougé.",
        "Le CPI tombe : le prix part dans le bon sens, la volatilité s'effondre.",
        "Le delta rapporte une trentaine de points, le vega en reprend plus de cent.",
      ],
      en: [
        "Before a release, price waits. Implied volatility starts to climb.",
        "The call's premium goes from 130 to 250 points, while price has not moved.",
        "CPI is out: price goes the right way, volatility collapses.",
        "Delta earns some thirty points, vega takes back more than a hundred.",
      ],
      es: [
        "Antes de un dato, el precio espera. La volatilidad implícita empieza a subir.",
        "La prima de la call pasa de 130 a 250 puntos sin que el precio se haya movido.",
        "Sale el CPI: el precio va en la buena dirección, la volatilidad se hunde.",
        "El delta aporta unos treinta puntos, el vega se lleva más de cien.",
      ],
      de: [
        "Vor einer Meldung wartet der Preis. Die implizite Volatilität beginnt zu steigen.",
        "Die Call-Prämie steigt von 130 auf 250 Punkte, obwohl sich der Preis nicht bewegt hat.",
        "Der CPI kommt: Der Preis läuft in die richtige Richtung, die Volatilität bricht ein.",
        "Das Delta bringt rund dreißig Punkte, das Vega nimmt mehr als hundert wieder weg.",
      ],
    }
  ),
  cisd: F(
    13,
    [0, 3.2, 6.4, 9.8],
    {
      fr: "Deux CISD identiques en bougies, opposés dans le footprint",
      en: "Two CISDs, identical as candles, opposite on the footprint",
      es: "Dos CISD idénticos en velas, opuestos en el footprint",
      de: "Zwei CISDs: als Kerzen gleich, im Footprint gegensätzlich",
    },
    {
      fr: [
        "Le prix passe sous un creux, prend les stops, et referme au-dessus.",
        "Il clôture ensuite au-dessus de l'ouverture de la dernière série rouge : c'est le CISD, deux fois.",
        "À gauche, +640 de delta et des imbalances empilées : des acheteurs ont poussé. Ça continue.",
        "À droite, +45 sur peu de volume : personne ne suit, et le prix retombe.",
      ],
      en: [
        "Price dips under a low, takes the stops, and closes back above.",
        "It then closes above the open of the last run of red candles: that is the CISD, twice.",
        "On the left, +640 of delta and stacked imbalances: buyers pushed. It carries on.",
        "On the right, +45 on thin volume: no one follows, and price falls back.",
      ],
      es: [
        "El precio baja de un mínimo, toma los stops y vuelve a cerrar por encima.",
        "Después cierra por encima de la apertura de la última serie roja: es el CISD, dos veces.",
        "A la izquierda, +640 de delta e imbalances apilados: los compradores empujaron. Continúa.",
        "A la derecha, +45 con poco volumen: nadie lo sigue y el precio vuelve a caer.",
      ],
      de: [
        "Der Preis läuft unter ein Tief, holt die Stops und schließt wieder darüber.",
        "Dann schließt er über der Eröffnung der letzten roten Serie: das CISD, gleich zweimal.",
        "Links +640 Delta und gestapelte Imbalances: Käufer haben geschoben. Es geht weiter.",
        "Rechts +45 bei dünnem Volumen: Niemand folgt, der Preis fällt zurück.",
      ],
    }
  ),
  aimant: F(
    13,
    [0, 3.2, 6.6, 9.6],
    {
      fr: "Le prix tenu entre deux gros nœuds positifs, puis libéré",
      en: "Price held between two large positive nodes, then released",
      es: "El precio retenido entre dos grandes nodos positivos y luego liberado",
      de: "Der Preis zwischen zwei großen positiven Nodes, dann frei",
    },
    {
      fr: [
        "Deux gros nœuds positifs : un au-dessus du prix, un en dessous.",
        "En haut, les dealers vendent. En bas, ils achètent. Chaque contact renvoie le prix vers le milieu.",
        "Les allers-retours se resserrent : le prix est épinglé.",
        "Un des deux nœuds s'efface. Plus rien ne freine de ce côté : le prix sort par là.",
      ],
      en: [
        "Two large positive nodes: one above price, one below.",
        "At the top, dealers sell. At the bottom, they buy. Each touch sends price back to the middle.",
        "The swings tighten: price is pinned.",
        "One of the two nodes fades. Nothing slows price on that side any more: it leaves that way.",
      ],
      es: [
        "Dos grandes nodos positivos: uno por encima del precio y otro por debajo.",
        "Arriba, los dealers venden. Abajo, compran. Cada contacto devuelve el precio al centro.",
        "Las idas y vueltas se estrechan: el precio queda clavado.",
        "Uno de los dos nodos se apaga. Nada lo frena ya por ese lado: el precio sale por ahí.",
      ],
      de: [
        "Zwei große positive Nodes: einer über dem Preis, einer darunter.",
        "Oben verkaufen die Dealer, unten kaufen sie. Jeder Kontakt schickt den Preis zur Mitte zurück.",
        "Das Hin und Her wird enger: Der Preis ist gepinnt.",
        "Einer der beiden Nodes verblasst. Auf dieser Seite bremst nichts mehr: Dort bricht der Preis aus.",
      ],
    }
  ),
};

/** Le film qui ouvre chaque leçon (slug de l'admin → nom du film). */
export const LESSON_FILM = {
  "orderflow-fondamentaux": "carnet",
  "volume-profile-vwap": "profil",
  "delta-cvd-divergences": "divergence",
  "orderflow-open-us": "ouvertures",
  "footprint-anatomie": "footprint",
  "breakout-mastery": "cassure",
  "breakout-mastery-2": "itineraire",
  "market-structure-bos-choch": "structure",
  "liquidity-pools": "liquidite",
  "fvg-ifvg-masterclass": "fvg",
  "order-blocks-breakers": "orderblock",
  "rejection-blocks": "rejet",
  "po3-amd": "po3",
  "footprint-execution-ict": "retest",
  "01-les-greeks": "couverture",
  "02-positionnement-dealer-gex": "regimes",
  "03-vex-regimes-volatilite": "derive",
  "04-lire-une-carte-gamma": "carte",
  "05-execution-et-regimes": "bande",
  "06-flux-institutionnel-dark-pools": "terrain",
  "gex-gamma-notes": "murs",
  "futures-nq-es": "contrat",
  "expected-move": "attendu",
  "preparer-sa-seance": "seance",
  "risque-et-taille": "risque",
};

// Les films du desk (lib/desk-films.js) : l'app elle-même, filmée.
Object.assign(FILMS, DESK_FILMS, SETUP_FILMS);
Object.assign(LESSON_FILM, DESK_LESSON_FILM, SETUP_LESSON_FILM);

/**
 * Le fichier d'un film, sans son extension. `f` : w (large), t (téléphone), s (aperçu) ou og.
 * Ceux du desk montrent l'interface de l'app : en français pour les lecteurs français, en anglais pour les autres.
 */
export const filmFile = (name, f, lang) => (FILMS[name]?.app ? `/films/desk/${name}-${f}-${lang === "fr" ? "fr" : "en"}` : `/films/${name}-${f}`);

export function filmNamed(name, lang) {
  const f = FILMS[name];
  if (!f) return null;
  const src = { w: filmFile(name, "w", lang), t: filmFile(name, "t", lang) };
  return { name, src, app: Boolean(f.app), dur: f.dur, steps: f.steps, title: typo(f.title[lang], lang), text: f.text[lang].map((s) => typo(s, lang)) };
}
export const filmOf = (slug, lang) => filmNamed(LESSON_FILM[slug], lang);

// Le film qui ouvre l'accueil. Il n'appartient à aucune leçon, et il a ses deux cadrages à lui (films/scenes/accueil.py) :
// h, 1440 × 1080, posé à côté du titre ; m, 1080 × 1080, pour le téléphone.
export const OPENING = F(
  14,
  [0, 4.4, 7.4, 9.6],
  {
    fr: "Une absorption, expliquée en quatorze secondes",
    en: "An absorption, explained in fourteen seconds",
    es: "Una absorción, explicada en catorce segundos",
    de: "Eine Absorption, in vierzehn Sekunden erklärt",
  },
  {
    fr: [
      "Le prix tombe sur un niveau surveillé.",
      "On ouvre la bougie : les ventes s'écrasent toutes sur ce prix.",
      "Il ne baisse plus. En face, quelqu'un achète tout.",
      "Et il repart. Ça s'appelle une absorption.",
    ],
    en: [
      "Price falls onto a level people are watching.",
      "Open the candle: the sell orders all hit that one price.",
      "It stops falling. Someone is buying all of it.",
      "Then it leaves. That's called an absorption.",
    ],
    es: [
      "El precio cae sobre un nivel vigilado.",
      "Abrimos la vela: las ventas chocan todas en ese precio.",
      "Ya no baja. Enfrente, alguien lo compra todo.",
      "Y vuelve a subir. Eso se llama absorción.",
    ],
    de: [
      "Der Preis fällt auf ein Level, das viele beobachten.",
      "Wir öffnen die Kerze: Alle Verkäufe treffen diesen einen Preis.",
      "Er fällt nicht weiter. Jemand kauft alles auf.",
      "Dann steigt er wieder. Das nennt man Absorption.",
    ],
  }
);
export const openingFilm = (lang) => ({
  name: "accueil",
  src: { w: "/films/accueil-h", t: "/films/accueil-m" },
  app: false,
  dur: OPENING.dur,
  steps: OPENING.steps,
  title: typo(OPENING.title[lang], lang),
  text: OPENING.text[lang].map((s) => typo(s, lang)),
});

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Deux modules côte à côte, l'un sous l'autre sur un téléphone.
const STACKED = new Set(["cassure", "retest", "terrain", "cisd", "configurations"]);

const BUTTON = (t) =>
  `<button type="button" class="film-btn" aria-label="${esc(t.play)}"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="currentColor"><path class="i-play" d="M8 5l11 7-11 7z"/><path class="i-pause" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg></button>`;

/** Le film de l'accueil : une phrase à la fois sous l'image, et quatre traits pour aller de l'une à l'autre. */
export const openingHtml = ({ src, title, text }, t) =>
  [
    '<div class="film-view"><div class="film-box"><picture>',
    `<source media="(max-width: 620px)" srcset="${src.t}.webp" width="1080" height="1080">`,
    `<img src="${src.w}.webp" alt="${esc(title)}" width="1440" height="1080" decoding="async" fetchpriority="high">`,
    '</picture><video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video></div>',
    BUTTON(t),
    `</div><ol class="open-steps">${text.map((x, i) => `<li><button type="button" aria-label="${esc(t.step(i + 1))}"></button><p aria-hidden="true">${esc(x)}</p></li>`).join("")}</ol>`,
  ].join("");

/** L'intérieur d'un lecteur. `first` : le film en tête de page, à charger tout de suite. */
export function filmHtml({ name, src, app, title, text }, { t, lang, first = false }) {
  const say = (x) => (STACKED.has(name) ? bothWays(esc(x), lang) : esc(x));
  const when = first ? 'fetchpriority="high"' : 'loading="lazy"';
  return [
    '<div class="film-view"><div class="film-box"><picture>',
    `<source media="(max-width: 620px)" srcset="${src.t}.webp" width="1080" height="1350">`,
    `<img src="${src.w}.webp" alt="${esc(title)}" width="1600" height="900" decoding="async" ${when}>`,
    '</picture><video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video></div>',
    BUTTON(t),
    // un film de l'app est long et plein de chiffres : on peut le ralentir et l'agrandir
    app
      ? `<p class="film-ctl"><button type="button" class="film-slow" aria-pressed="false">${esc(t.slow)}</button><button type="button" class="film-full" aria-label="${esc(t.full)}"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg></button></p></div>`
      : "</div>",
    `<ol class="film-steps">${text.map((x) => `<li><button type="button"><span>${say(x)}</span></button></li>`).join("")}</ol>`,
  ].join("");
}
