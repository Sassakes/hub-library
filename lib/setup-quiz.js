// La salle d'entraînement des setups : huit situations du parcours « Setups order flow ».
// Même format que lib/desk-quiz.js, qui les réunit et les rend.

const Q = (film, stop, dur, ctx, q, a, why, lesson) => ({ film, stop, dur, ctx, q, a, why, lesson });

export const SETUP_QUIZ = {
  q_adresse: Q(
    "q_adresse", 8.5, 16,
    { fr: "Gamma long. NQ se replie et s'arrête sur 27 822.", en: "Long gamma. NQ pulls back and stops at 27,822.", es: "Gamma largo. NQ retrocede y se detiene en 27.822.", de: "Long Gamma. NQ setzt zurück und hält bei 27.822." },
    { fr: "La tape écrit « Vendeurs absorbés ». Que fais-tu ?", en: "The tape says “Sellers absorbed”. What do you do?", es: "La tape escribe «Vendedores absorbidos» (Sellers absorbed). ¿Qué haces?", de: "Das Tape schreibt „Verkäufer absorbiert“ (Sellers absorbed). Was tust du?" },
    [
      { t: { fr: "J'achète : c'est la même absorption que sur un mur.", en: "I buy: it's the same absorption as on a wall.", es: "Compro: es la misma absorción que en un muro.", de: "Ich kaufe: Es ist dieselbe Absorption wie an einer Wand." } },
      { t: { fr: "Je vends : les vendeurs finiront par passer.", en: "I sell: sellers will get through in the end.", es: "Vendo: los vendedores acabarán pasando.", de: "Ich verkaufe: Die Verkäufer kommen am Ende durch." } },
      { ok: true, t: { fr: "Rien : il n'y a aucune raison d'être à ce prix.", en: "Nothing: there is no reason to be at this price.", es: "Nada: no hay ningún motivo para estar en ese precio.", de: "Nichts: Es gibt keinen Grund, an diesem Preis zu sein." } },
    ],
    {
      fr: "Le DOM et la case sont parfaits, et c'est le piège. 27 822 n'est ni un mur, ni un prix de la veille, ni un bord. L'acheteur était seul, il a lâché, et le prix a perdu quinze points en une minute. Vendre aurait marché cette fois, sans meilleure raison.",
      en: "The DOM and the cell look perfect, and that's the trap. 27,822 isn't a wall, or one of yesterday's prices, or an edge. The buyer was alone, he let go, and price lost fifteen points in a minute. Selling would have worked this time, for no better reason.",
      es: "El DOM y la celda son perfectos, y esa es la trampa. 27.822 no es ni un muro, ni un precio de la víspera, ni un borde. El comprador estaba solo, soltó, y el precio perdió quince puntos en un minuto. Vender habría funcionado esta vez, sin mejor motivo.",
      de: "DOM und Zelle sehen perfekt aus, und genau das ist die Falle. 27.822 ist keine Wand, kein Preis vom Vortag, kein Rand. Der Käufer war allein, er hat losgelassen, und der Preis verlor fünfzehn Punkte in einer Minute. Verkaufen hätte diesmal geklappt, ohne besseren Grund.",
    },
    "gamma-confluence"
  ),
  q_borne: Q(
    "q_borne", 8.5, 16,
    { fr: "NQ a ouvert au-dessus de la valeur de la veille, puis y est rentré. Il revient sur son bord, 27 745.", en: "NQ opened above the previous day's value, then came back in. It returns to the edge, 27,745.", es: "NQ abrió por encima del valor de la víspera y volvió a entrar. Regresa a su borde, 27.745.", de: "NQ hat über der Value Area des Vortags eröffnet und ist zurückgekehrt. Jetzt kommt er wieder an den Rand, 27.745." },
    { fr: "Près de mille achats sur le bord, pas un tick au-dessus. Que prépares-tu ?", en: "Nearly a thousand buys at the edge, not one tick above. What do you prepare?", es: "Casi mil compras en el borde, ni un tick por encima. ¿Qué preparas?", de: "Fast tausend Käufe am Rand, kein Tick darüber. Was bereitest du vor?" },
    [
      { ok: true, t: { fr: "Une vente, dès que le prix décolle du bord.", en: "A sell, as soon as price comes off the edge.", es: "Una venta, en cuanto el precio se despegue del borde.", de: "Einen Verkauf, sobald sich der Preis vom Rand löst." } },
      { t: { fr: "Un achat : avec autant d'acheteurs, il va repasser.", en: "A buy: with that many buyers, it will get back above.", es: "Una compra: con tantos compradores, volverá a pasar.", de: "Einen Kauf: Bei so vielen Käufern kommt er wieder drüber." } },
      { t: { fr: "Rien avant que le POC de la veille soit touché.", en: "Nothing until the previous day's POC is touched.", es: "Nada hasta que se toque el POC de la víspera.", de: "Nichts, bis der POC des Vortags berührt wird." } },
    ],
    {
      fr: "Deux clôtures à l'intérieur, puis un retour absorbé sur le bord : ceux qui avaient acheté dehors sont coincés, et les nouveaux acheteurs viennent de les rejoindre. Les ventes suivantes paient, et le POC de la veille est à cinquante points.",
      en: "Two closes inside, then a return absorbed at the edge: those who bought outside are stuck, and the new buyers have just joined them. The next sells pay, and the previous day's POC is fifty points away.",
      es: "Dos cierres dentro y luego un regreso absorbido en el borde: los que compraron fuera están atrapados y los nuevos compradores acaban de unirse a ellos. Las ventas siguientes dan fruto, y el POC de la víspera está a cincuenta puntos.",
      de: "Zwei Schlusskurse innen, dann eine am Rand absorbierte Rückkehr: Wer draußen gekauft hat, sitzt fest, und die neuen Käufer sitzen jetzt daneben. Die nächsten Verkäufe zahlen sich aus, und der POC des Vortags ist fünfzig Punkte entfernt.",
    },
    "setup-valeur"
  ),
  q_sommet: Q(
    "q_sommet", 8.5, 16,
    { fr: "NQ monte depuis un quart d'heure et fait un nouveau plus haut, à 27 876.", en: "NQ has been rising for a quarter of an hour and makes a new high, at 27,876.", es: "NQ sube desde hace un cuarto de hora y marca un nuevo máximo, en 27.876.", de: "NQ steigt seit einer Viertelstunde und macht ein neues Hoch bei 27.876." },
    { fr: "La vitesse est à quatre fois la normale, tout est acheteur. Que fais-tu ?", en: "Speed is at four times normal, it's all buying. What do you do?", es: "La velocidad es cuatro veces lo normal, todo son compras. ¿Qué haces?", de: "Das Tempo liegt beim Vierfachen des Normalen, alles kauft. Was tust du?" },
    [
      { t: { fr: "J'achète : une rafale pareille ne s'arrête pas là.", en: "I buy: a burst like that doesn't stop here.", es: "Compro: una ráfaga así no se para ahí.", de: "Ich kaufe: So ein Schub hört hier nicht auf." } },
      { ok: true, t: { fr: "J'attends une minute, pour voir si le prix garde le terrain.", en: "I wait a minute to see whether price keeps the ground.", es: "Espero un minuto para ver si el precio conserva el terreno.", de: "Ich warte eine Minute und schaue, ob der Preis das Gelände hält." } },
      { t: { fr: "Je vends tout de suite, au plus haut.", en: "I sell right away, at the high.", es: "Vendo ya, en el máximo.", de: "Ich verkaufe sofort, am Hoch." } },
    ],
    {
      fr: "Une rafale au départ d'un mouvement et une rafale au bout se ressemblent trait pour trait. La minute suivante les sépare : ici, tout est rendu avant 10h02. Vendre au plus haut, c'était deviner, avec une rafale contre soi.",
      en: "A burst at the start of a move and a burst at the end look exactly alike. The next minute tells them apart: here, it's all given back before 10:02. Selling the high was a guess, with a burst against you.",
      es: "Una ráfaga al principio de un movimiento y otra al final son idénticas. El minuto siguiente las separa: aquí, todo se devuelve antes de las 10:02. Vender en el máximo era adivinar, con una ráfaga en contra.",
      de: "Ein Schub am Anfang und einer am Ende einer Bewegung sehen genau gleich aus. Die nächste Minute trennt sie: Hier ist vor 10:02 Uhr alles zurückgegeben. Am Hoch zu verkaufen war geraten, mit einem Schub gegen dich.",
    },
    "tape-rafale"
  ),
  q_aimant: Q(
    "q_aimant", 8.5, 16,
    { fr: "Gamma long. NQ tourne autour de HGEX, 27 800, depuis vingt minutes.", en: "Long gamma. NQ has been circling HGEX, 27,800, for twenty minutes.", es: "Gamma largo. NQ gira alrededor de HGEX, 27.800, desde hace veinte minutos.", de: "Long Gamma. NQ kreist seit zwanzig Minuten um HGEX, 27.800." },
    { fr: "Une rafale acheteuse l'emmène dix points au-dessus. Que fais-tu ?", en: "A burst of buying takes it ten points above. What do you do?", es: "Una ráfaga compradora lo lleva diez puntos por encima. ¿Qué haces?", de: "Ein Kaufschub trägt ihn zehn Punkte darüber. Was tust du?" },
    [
      { t: { fr: "J'achète la cassure : il est enfin sorti.", en: "I buy the breakout: it's finally out.", es: "Compro la ruptura: por fin ha salido.", de: "Ich kaufe den Ausbruch: Er ist endlich draußen." } },
      { t: { fr: "Je place un achat à 27 815, au cas où.", en: "I place a buy at 27,815, just in case.", es: "Pongo una compra en 27.815, por si acaso.", de: "Ich lege einen Kauf bei 27.815, nur für den Fall." } },
      { ok: true, t: { fr: "Rien : dans un aimant, une rafale se rend.", en: "Nothing: inside a magnet, a burst gets given back.", es: "Nada: dentro de un imán, una ráfaga se devuelve.", de: "Nichts: In einem Magneten wird ein Schub zurückgegeben." } },
    ],
    {
      fr: "Sur HGEX, en gamma long, chaque point de hausse fait vendre ceux qui se couvrent. La rafale est effacée en deux minutes. Si tu tiens à trader ici, c'est le retour vers 27 800 qui se joue, en petit, une fois la moitié rendue.",
      en: "On HGEX, in long gamma, every point up makes hedgers sell. The burst is erased in two minutes. If you insist on trading here, the return towards 27,800 is the trade, small, once half has been given back.",
      es: "En HGEX, en gamma largo, cada punto de subida hace vender a quienes se cubren. La ráfaga se borra en dos minutos. Si insistes en operar aquí, lo que se juega es el regreso hacia 27.800, en pequeño, una vez devuelta la mitad.",
      de: "Auf HGEX, in Long Gamma, lässt jeder Punkt nach oben die Absicherer verkaufen. Der Schub ist in zwei Minuten ausgelöscht. Willst du hier unbedingt traden, dann die Rückkehr zu 27.800, klein, sobald die Hälfte zurückgegeben ist.",
    },
    "gamma-hgex"
  ),
  q_frontiere: Q(
    "q_frontiere", 8.5, 16,
    { fr: "NQ a repris le Gamma Flip, 27 700, il y a dix minutes. Deux bougies de cinq minutes se sont fermées au-dessus. Il revient dessus.", en: "NQ reclaimed the Gamma Flip, 27,700, ten minutes ago. Two five-minute candles closed above. It comes back to it.", es: "NQ recuperó el Gamma Flip, 27.700, hace diez minutos. Dos velas de cinco minutos cerraron por encima. Vuelve a él.", de: "NQ hat den Gamma Flip, 27.700, vor zehn Minuten zurückerobert. Zwei Fünfminutenkerzen schlossen darüber. Er kommt darauf zurück." },
    { fr: "Plus de mille ventes sur la ligne, pas un tick en dessous. Que fais-tu ?", en: "More than a thousand sells on the line, not one tick below. What do you do?", es: "Más de mil ventas en la línea, ni un tick por debajo. ¿Qué haces?", de: "Über tausend Verkäufe auf der Linie, kein Tick darunter. Was tust du?" },
    [
      { t: { fr: "Je vends : la reprise a échoué.", en: "I sell: the reclaim has failed.", es: "Vendo: la recuperación ha fracasado.", de: "Ich verkaufe: Die Rückeroberung ist gescheitert." } },
      { ok: true, t: { fr: "J'achète quand le prix décolle, stop sous la ligne.", en: "I buy when price lifts off, stop below the line.", es: "Compro cuando el precio despegue, stop bajo la línea.", de: "Ich kaufe, wenn der Preis abhebt, Stop unter der Linie." } },
      { t: { fr: "J'attends qu'il refasse son plus haut pour acheter.", en: "I wait for a new high before buying.", es: "Espero a que marque un nuevo máximo para comprar.", de: "Ich warte auf ein neues Hoch, bevor ich kaufe." } },
    ],
    {
      fr: "Accepté, puis retesté : c'est l'entrée que la plupart ratent parce qu'elle ressemble à un échec. La ligne tient, les achats paient, et six points de risque suffisent. Au nouveau plus haut, tu paierais vingt points de plus pour la même idée.",
      en: "Accepted, then retested: it's the entry most people miss because it looks like a failure. The line holds, buying pays, and six points of risk are enough. At the new high, you'd pay twenty more points for the same idea.",
      es: "Aceptado y luego probado: es la entrada que la mayoría pierde porque parece un fracaso. La línea aguanta, las compras dan fruto y bastan seis puntos de riesgo. En el nuevo máximo pagarías veinte puntos más por la misma idea.",
      de: "Akzeptiert, dann getestet: der Einstieg, den die meisten verpassen, weil er nach Scheitern aussieht. Die Linie hält, die Käufe zahlen sich aus, und sechs Punkte Risiko reichen. Am neuen Hoch zahlst du zwanzig Punkte mehr für dieselbe Idee.",
    },
    "gamma-flip"
  ),
  q_bord: Q(
    "q_bord", 8.5, 16,
    { fr: "Gamma long, 12h47. NQ touche EM+, 27 835, après trois heures de montée.", en: "Long gamma, 12:47. NQ touches EM+, 27,835, after three hours of climbing.", es: "Gamma largo, 12:47. NQ toca EM+, 27.835, tras tres horas de subida.", de: "Long Gamma, 12:47 Uhr. NQ berührt EM+, 27.835, nach drei Stunden Anstieg." },
    { fr: "La tape est presque à l'arrêt. Que fais-tu ?", en: "The tape is almost at a standstill. What do you do?", es: "La tape está casi parada. ¿Qué haces?", de: "Das Tape steht fast still. Was tust du?" },
    [
      { t: { fr: "Je vends tout de suite : c'est le bord.", en: "I sell right away: it's the edge.", es: "Vendo ya: es el borde.", de: "Ich verkaufe sofort: Das ist der Rand." } },
      { ok: true, t: { fr: "J'attends la première minute de ventes qui paie.", en: "I wait for the first minute of selling that pays.", es: "Espero el primer minuto de ventas que dé fruto.", de: "Ich warte auf die erste Verkaufsminute, die sich auszahlt." } },
      { t: { fr: "J'achète : rien ne l'arrête.", en: "I buy: nothing is stopping it.", es: "Compro: nada lo detiene.", de: "Ich kaufe: Nichts hält ihn auf." } },
    ],
    {
      fr: "Le bord de l'expected move ne repousse personne : il n'y a ni mur, ni ordres. Un marché sans acheteurs peut encore dériver de trois points et te sortir. À 12h48, les vendeurs arrivent et avancent : maintenant tu as une raison, et un stop.",
      en: "The edge of the expected move pushes nobody back: there's no wall, no orders. A market without buyers can still drift three points and stop you out. At 12:48, sellers arrive and make progress: now you have a reason, and a stop.",
      es: "El borde del expected move no rechaza a nadie: no hay ni muro ni órdenes. Un mercado sin compradores aún puede derivar tres puntos y sacarte. A las 12:48 llegan los vendedores y avanzan: ahora tienes un motivo, y un stop.",
      de: "Der Rand des Expected Move weist niemanden ab: Dort gibt es keine Wand und keine Orders. Ein Markt ohne Käufer kann noch drei Punkte weiterdriften und dich rauswerfen. Um 12:48 Uhr kommen die Verkäufer und machen Boden gut: Jetzt hast du einen Grund und einen Stop.",
    },
    "gamma-em"
  ),
  q_stop: Q(
    "q_stop", 8.5, 16,
    { fr: "Tu viens d'acheter à 27 693. Le creux, 27 690, est marqué UA : 65 ventes et 195 achats sur la dernière rangée.", en: "You've just bought at 27,693. The low, 27,690, is marked UA: 65 sells and 195 buys on the last row.", es: "Acabas de comprar en 27.693. El mínimo, 27.690, está marcado UA: 65 ventas y 195 compras en la última fila.", de: "Du hast gerade bei 27.693 gekauft. Das Tief, 27.690, ist mit UA markiert: 65 Verkäufe und 195 Käufe in der letzten Zeile." },
    { fr: "Où mets-tu ton stop ?", en: "Where do you put your stop?", es: "¿Dónde pones el stop?", de: "Wohin legst du deinen Stop?" },
    [
      { t: { fr: "À 27 689,75, un tick sous le creux.", en: "At 27,689.75, one tick below the low.", es: "En 27.689,75, un tick bajo el mínimo.", de: "Auf 27.689,75, einen Tick unter das Tief." } },
      { t: { fr: "À mon prix d'entrée, dès maintenant.", en: "At my entry price, right now.", es: "En mi precio de entrada, ya mismo.", de: "Auf meinen Einstiegspreis, sofort." } },
      { ok: true, t: { fr: "À 27 687 : le marché peut revenir finir ce creux.", en: "At 27,687: the market may come back to finish this low.", es: "En 27.687: el mercado puede volver a terminar ese mínimo.", de: "Auf 27.687: Der Markt kann zurückkommen und dieses Tief fertig machen." } },
    ],
    {
      fr: "Des achats et des ventes mêlés au plus bas : l'enchère n'est pas terminée. Douze minutes plus tard, le prix descend à 27 688,75, une dernière rangée sans achat, et repart. Un tick sous le creux, tu avais raison sur tout, sauf sur le stop.",
      en: "Buys and sells mixed at the very low: the auction isn't finished. Twelve minutes later, price goes down to 27,688.75, one last row with no buys, and takes off. One tick below the low, you were right about everything except the stop.",
      es: "Compras y ventas mezcladas en el mínimo: la subasta no ha terminado. Doce minutos después, el precio baja a 27.688,75, una última fila sin compras, y arranca. Un tick bajo el mínimo, tenías razón en todo menos en el stop.",
      de: "Käufe und Verkäufe gemischt am Tief: Die Auktion ist nicht fertig. Zwölf Minuten später geht der Preis auf 27.688,75, eine letzte Zeile ohne Käufe, und dreht. Mit dem Stop einen Tick unter dem Tief hattest du in allem recht, nur beim Stop nicht.",
    },
    "setup-enchere"
  ),
  q_sortie: Q(
    "q_sortie", 8.5, 16,
    { fr: "Tu es acheteur depuis 27 715. NQ traverse le creux du profil et arrive à 27 734.", en: "You've been long since 27,715. NQ crosses the dip in the profile and reaches 27,734.", es: "Estás comprado desde 27.715. NQ cruza el valle del perfil y llega a 27.734.", de: "Du bist seit 27.715 long. NQ durchquert die Senke im Profil und erreicht 27.734." },
    { fr: "La tape est au plus fort, tout va dans ton sens. Que fais-tu ?", en: "The tape is at its strongest, everything goes your way. What do you do?", es: "La tape está en su punto más fuerte, todo va a tu favor. ¿Qué haces?", de: "Das Tape ist am stärksten, alles läuft in deine Richtung. Was tust du?" },
    [
      { t: { fr: "J'ajoute : le mouvement est lancé.", en: "I add: the move is under way.", es: "Añado: el movimiento está lanzado.", de: "Ich stocke auf: Die Bewegung läuft." } },
      { ok: true, t: { fr: "Je sors : la bosse d'en face commence ici.", en: "I get out: the opposite bump starts here.", es: "Salgo: el bulto de enfrente empieza aquí.", de: "Ich steige aus: Hier beginnt die Beule gegenüber." } },
      { t: { fr: "Je laisse courir jusqu'à ce que la tape ralentisse.", en: "I let it run until the tape slows down.", es: "Dejo correr hasta que la tape frene.", de: "Ich lasse es laufen, bis das Tape langsamer wird." } },
    ],
    {
      fr: "Le trade était la traversée, et elle est finie. Peu après, la vitesse est retombée à la moitié de la normale, et le prix va tourner vingt minutes dans la bosse. On vend quand ça court encore, pas quand ça s'arrête.",
      en: "The trade was the crossing, and it's over. Moments later, speed has dropped to half of normal, and price will spend twenty minutes turning inside the bump. You sell while it's still running, not once it stops.",
      es: "El trade era la travesía, y ha terminado. Poco después, la velocidad ha caído a la mitad de lo normal, y el precio dará vueltas veinte minutos dentro del bulto. Se vende mientras aún corre, no cuando se para.",
      de: "Der Trade war die Durchquerung, und die ist vorbei. Kurz darauf ist das Tempo auf die Hälfte des Normalen gefallen, und der Preis dreht sich zwanzig Minuten lang in der Beule. Verkauft wird, solange es läuft, nicht wenn es steht.",
    },
    "setup-couloir"
  ),
};
