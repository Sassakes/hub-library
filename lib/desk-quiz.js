// Les salles d'entraînement : des situations filmées dans l'app (huit ici, huit dans
// lib/setup-quiz.js). Le film s'arrête à `stop`,
// le lecteur choisit, puis la suite se joue. Les films sont dans public/films/desk, comme les autres.
//
// a : les réponses, la bonne marquée par `ok` ; why : ce qu'il fallait voir.

import { LESSONS, filmFileOf } from "./desk-refs.js";
import { SETUP_QUIZ } from "./setup-quiz.js";
import { typo } from "./typo.js";

const Q = (film, stop, dur, ctx, q, a, why, lesson) => ({ film, stop, dur, ctx, q, a, why, lesson });

export const DESK_QUIZ = {
  q_mur: Q(
    "q_mur", 8.5, 16,
    { fr: "Gamma long. NQ est sur le Put Wall, 27 650.", en: "Long gamma. NQ is on the Put Wall, 27,650.", es: "Gamma largo. NQ está en el Put Wall, 27.650.", de: "Long Gamma. NQ liegt an der Put Wall, 27.650." },
    { fr: "Le prix est collé au mur depuis quarante secondes. Que fais-tu ?", en: "Price has been glued to the wall for forty seconds. What do you do?", es: "El precio lleva cuarenta segundos pegado al muro. ¿Qué haces?", de: "Der Preis klebt seit vierzig Sekunden an der Wand. Was tust du?" },
    [
      { t: { fr: "J'achète tout de suite : le mur tient.", en: "I buy right away: the wall is holding.", es: "Compro ya: el muro aguanta.", de: "Ich kaufe sofort: Die Wand hält." } },
      { ok: true, t: { fr: "Je prépare l'achat et j'attends que le prix quitte le mur.", en: "I prepare the buy and wait for price to leave the wall.", es: "Preparo la compra y espero a que el precio deje el muro.", de: "Ich bereite den Kauf vor und warte, bis der Preis die Wand verlässt." } },
      { t: { fr: "Je vends : les vendeurs dominent largement.", en: "I sell: sellers are clearly in control.", es: "Vendo: los vendedores dominan con claridad.", de: "Ich verkaufe: Die Verkäufer sind klar im Vorteil." } },
    ],
    {
      fr: "Plus de mille contrats vendus sans un tick de baisse : c'est une absorption. Mais tant que le prix est collé au mur, elle peut encore céder. La bougie se ferme trois points plus haut, les achats prennent le relais, et c'est là qu'on entre.",
      en: "More than a thousand contracts sold without a single tick lower: that's absorption. But while price is glued to the wall, it can still give way. The candle closes three points higher, buyers take over, and that is where you get in.",
      es: "Más de mil contratos vendidos sin un solo tick de caída: es una absorción. Pero mientras el precio esté pegado al muro, aún puede ceder. La vela cierra tres puntos más arriba, las compras toman el relevo, y ahí es donde se entra.",
      de: "Über tausend verkaufte Kontrakte, ohne dass der Preis einen Tick tiefer geht: Das ist Absorption. Solange der Preis an der Wand klebt, kann sie aber noch nachgeben. Die Kerze schließt drei Punkte höher, die Käufer übernehmen, und dort steigt man ein.",
    },
    "desk-absorption"
  ),
  q_fond: Q(
    "q_fond", 8.5, 16,
    { fr: "Gamma court, sous le flip. NQ est sur le Put Wall, 27 600.", en: "Short gamma, below the flip. NQ is on the Put Wall, 27,600.", es: "Gamma corto, por debajo del flip. NQ está en el Put Wall, 27.600.", de: "Short Gamma, unter dem Flip. NQ liegt an der Put Wall, 27.600." },
    { fr: "Un acheteur prend tout ce qui vient, encore une fois. Qu'est-ce qui change ?", en: "A buyer is taking everything that comes, once again. What is different?", es: "Un comprador se queda con todo lo que llega, otra vez. ¿Qué cambia?", de: "Wieder nimmt ein Käufer alles, was kommt. Was ist anders?" },
    [
      { t: { fr: "Rien : même absorption, même achat.", en: "Nothing: same absorption, same buy.", es: "Nada: la misma absorción, la misma compra.", de: "Nichts: gleiche Absorption, gleicher Kauf." } },
      { t: { fr: "Le volume est trop faible pour conclure.", en: "Volume is too low to conclude.", es: "El volumen es demasiado bajo para concluir.", de: "Das Volumen ist zu gering für ein Urteil." } },
      { ok: true, t: { fr: "La taille qu'il affiche fond : il recharge de moins en moins.", en: "The size he shows is melting: he refills less and less.", es: "El tamaño que muestra se derrite: recarga cada vez menos.", de: "Die gezeigte Größe schmilzt: Er lädt immer weniger nach." } },
    ],
    {
      fr: "124 contrats affichés, moins de 50 trente secondes plus tard, et on est sous le flip : la couverture des dealers vend avec le mouvement. Le mur lâche, et le prix fait dix points en vingt secondes. L'absorption n'est pas un bouton d'achat.",
      en: "124 contracts displayed, fewer than 50 thirty seconds later, and we are below the flip: dealer hedging sells with the move. The wall gives way, and price covers ten points in twenty seconds. Absorption isn't a buy button.",
      es: "124 contratos mostrados, menos de 50 treinta segundos después, y estamos por debajo del flip: la cobertura de los dealers vende con el movimiento. El muro cede y el precio recorre diez puntos en veinte segundos. La absorción no es un botón de compra.",
      de: "124 angezeigte Kontrakte, dreißig Sekunden später weniger als 50, und wir sind unter dem Flip: Das Hedging der Dealer verkauft mit der Bewegung. Die Wand gibt nach, und der Preis läuft zehn Punkte in zwanzig Sekunden. Absorption ist kein Kaufknopf.",
    },
    "desk-cassure"
  ),
  q_objectif: Q(
    "q_objectif", 8.5, 16,
    { fr: "Tu es acheteur depuis 27 653. NQ arrive au HGEX, 27 750.", en: "You have been long since 27,653. NQ reaches HGEX, 27,750.", es: "Estás comprado desde 27.653. NQ llega al HGEX, 27.750.", de: "Du bist seit 27.653 long. NQ erreicht HGEX, 27.750." },
    { fr: "Un vendeur caché tient 27 752 et recharge sans arrêt. Que fais-tu ?", en: "A hidden seller holds 27,752 and keeps refilling. What do you do?", es: "Un vendedor oculto aguanta 27.752 y recarga sin parar. ¿Qué haces?", de: "Ein versteckter Verkäufer hält 27.752 und lädt ständig nach. Was tust du?" },
    [
      { ok: true, t: { fr: "Je sors, au moins une partie : c'était mon objectif.", en: "I get out, at least partly: this was my target.", es: "Salgo, al menos en parte: era mi objetivo.", de: "Ich steige aus, mindestens teilweise: Das war mein Ziel." } },
      { t: { fr: "J'ajoute : il va finir par céder.", en: "I add: he'll give way eventually.", es: "Añado: acabará cediendo.", de: "Ich stocke auf: Er wird schon nachgeben." } },
      { t: { fr: "Je retourne ma position et je vends avec lui.", en: "I flip my position and sell with him.", es: "Doy la vuelta a la posición y vendo con él.", de: "Ich drehe die Position und verkaufe mit ihm." } },
    ],
    {
      fr: "L'objectif est atteint, et un gros vendeur s'y trouve : tu encaisses. Oui, il finit par céder, et le prix continue sans toi. Un plan respecté ne se juge pas à ce que le marché fait ensuite.",
      en: "The target is reached, and a big seller is sitting on it: you take the money. Yes, he eventually gives way, and price goes on without you. A plan you followed isn't judged by what the market does next.",
      es: "El objetivo está alcanzado y ahí hay un gran vendedor: recoges. Sí, acaba cediendo y el precio sigue sin ti. Un plan cumplido no se juzga por lo que hace después el mercado.",
      de: "Das Ziel ist erreicht, und dort sitzt ein großer Verkäufer: Du nimmst den Gewinn mit. Ja, er gibt irgendwann nach, und der Preis läuft ohne dich weiter. Einen eingehaltenen Plan beurteilt man nicht danach, was der Markt danach tut.",
    },
    "desk-iceberg"
  ),
  q_souffle: Q(
    "q_souffle", 8.5, 16,
    { fr: "NQ touche le plus haut de la veille, 27 812.", en: "NQ touches the previous day's high, 27,812.", es: "NQ toca el máximo del día anterior, 27.812.", de: "NQ berührt das Vortageshoch, 27.812." },
    { fr: "Il monte encore, avec de moins en moins de contrats. Que fais-tu ?", en: "It's still rising, on fewer and fewer contracts. What do you do?", es: "Sigue subiendo, con cada vez menos contratos. ¿Qué haces?", de: "Er steigt noch, mit immer weniger Kontrakten. Was tust du?" },
    [
      { t: { fr: "J'achète la cassure du plus haut.", en: "I buy the break of the high.", es: "Compro la ruptura del máximo.", de: "Ich kaufe den Ausbruch über das Hoch." } },
      { t: { fr: "Je vends maintenant : il n'y a plus d'acheteurs.", en: "I sell now: there are no buyers left.", es: "Vendo ahora: ya no hay compradores.", de: "Ich verkaufe jetzt: Es gibt keine Käufer mehr." } },
      { ok: true, t: { fr: "Rien encore : j'attends que des vendeurs arrivent.", en: "Nothing yet: I wait for sellers to show up.", es: "Todavía nada: espero a que lleguen vendedores.", de: "Noch nichts: Ich warte, bis Verkäufer auftauchen." } },
    ],
    {
      fr: "C'est un épuisement : les acheteurs s'en vont. Mais un marché sans acheteurs peut encore flotter longtemps. Une vingtaine de secondes plus tard, les vendeurs prennent le relais et la bougie se ferme avec un delta de −769. Là, tu as deux raisons au lieu d'une.",
      en: "It's exhaustion: buyers are leaving. But a market without buyers can still float for a long time. Some twenty seconds later, sellers take over and the candle closes with a delta of −769. Now you have two reasons instead of one.",
      es: "Es un agotamiento: los compradores se van. Pero un mercado sin compradores puede flotar todavía mucho rato. Unos veinte segundos después, los vendedores toman el relevo y la vela cierra con un delta de −769. Ahora tienes dos razones en lugar de una.",
      de: "Das ist Erschöpfung: Die Käufer gehen. Aber ein Markt ohne Käufer kann noch lange schweben. Rund zwanzig Sekunden später übernehmen die Verkäufer, und die Kerze schließt mit einem Delta von −769. Jetzt hast du zwei Gründe statt einem.",
    },
    "desk-epuisement"
  ),
  q_compter: Q(
    "q_compter", 8.5, 16,
    { fr: "Gamma long. Le Call Wall 27 850 vient de sauter, près de neuf mille contrats en une minute.", en: "Long gamma. The 27,850 Call Wall has just popped, nearly nine thousand contracts in one minute.", es: "Gamma largo. Acaba de saltar el Call Wall 27.850, casi nueve mil contratos en un minuto.", de: "Long Gamma. Die Call Wall 27.850 ist gerade gefallen, fast neuntausend Kontrakte in einer Minute." },
    { fr: "La bougie se ferme douze points plus haut. Que fais-tu ?", en: "The candle closes twelve points higher. What do you do?", es: "La vela cierra doce puntos más arriba. ¿Qué haces?", de: "Die Kerze schließt zwölf Punkte höher. Was tust du?" },
    [
      { ok: true, t: { fr: "Je compte les bougies suivantes avant de décider.", en: "I count the next candles before deciding.", es: "Cuento las velas siguientes antes de decidir.", de: "Ich zähle die nächsten Kerzen, bevor ich entscheide." } },
      { t: { fr: "J'achète : avec un tel volume, ça ne peut que continuer.", en: "I buy: with that much volume, it can only go on.", es: "Compro: con ese volumen solo puede seguir.", de: "Ich kaufe: Bei diesem Volumen kann es nur weitergehen." } },
      { t: { fr: "Je vends : un Call Wall ne casse jamais.", en: "I sell: a Call Wall never breaks.", es: "Vendo: un Call Wall nunca se rompe.", de: "Ich verkaufe: Eine Call Wall bricht nie." } },
    ],
    {
      fr: "La bougie suivante échange encore 5 350 contrats sans aller plus haut, et se ferme sous le mur. La cassure a duré deux minutes. Un mur peut très bien céder : c'est pour ça qu'on compte au lieu de parier.",
      en: "The next candle still trades 5,350 contracts without going any higher, and closes below the wall. The break lasted two minutes. A wall can perfectly well give way: that's why you count instead of betting.",
      es: "La vela siguiente todavía negocia 5.350 contratos sin llegar más arriba y cierra por debajo del muro. La ruptura duró dos minutos. Un muro puede ceder perfectamente: por eso se cuenta en vez de apostar.",
      de: "Die nächste Kerze handelt noch einmal 5.350 Kontrakte, ohne höher zu kommen, und schließt unter der Wand. Der Ausbruch dauerte zwei Minuten. Eine Wand kann sehr wohl nachgeben: Deshalb zählt man, statt zu wetten.",
    },
    "desk-fausse-cassure"
  ),
  q_dessous: Q(
    "q_dessous", 8.5, 16,
    { fr: "Gamma court. Le Put Wall 27 600 a cassé il y a six minutes, et le marché échange dessous depuis.", en: "Short gamma. The 27,600 Put Wall broke six minutes ago, and the market has been trading below it since.", es: "Gamma corto. El Put Wall 27.600 se rompió hace seis minutos y el mercado negocia por debajo desde entonces.", de: "Short Gamma. Die Put Wall 27.600 ist vor sechs Minuten gebrochen, seitdem handelt der Markt darunter." },
    { fr: "Le prix remonte toucher le mur : douze cents achats, et il ne passe pas. Que fais-tu ?", en: "Price climbs back to touch the wall: twelve hundred buys, and it doesn't get through. What do you do?", es: "El precio sube a tocar el muro: mil doscientas compras, y no pasa. ¿Qué haces?", de: "Der Preis steigt zurück an die Wand: zwölfhundert Käufe, und er kommt nicht durch. Was tust du?" },
    [
      { t: { fr: "J'achète : les acheteurs sont de retour.", en: "I buy: the buyers are back.", es: "Compro: los compradores han vuelto.", de: "Ich kaufe: Die Käufer sind zurück." } },
      { ok: true, t: { fr: "Je vends si la bougie se ferme sous le mur, stop au-dessus.", en: "I sell if the candle closes below the wall, stop above it.", es: "Vendo si la vela cierra bajo el muro, stop por encima.", de: "Ich verkaufe, wenn die Kerze unter der Wand schließt, Stop darüber." } },
      { t: { fr: "J'attends un nouveau plus bas pour vendre.", en: "I wait for a new low to sell.", es: "Espero un nuevo mínimo para vender.", de: "Ich warte auf ein neues Tief, um zu verkaufen." } },
    ],
    {
      fr: "L'ancien plancher est devenu un plafond, et les achats s'y font absorber. À la clôture, ton stop tient en six points et demi. Attendre un nouveau plus bas, c'est entrer vingt points plus loin, avec le même stop au-dessus du mur.",
      en: "The old floor has become a ceiling, and buying gets absorbed there. At the close, your stop fits in six and a half points. Waiting for a new low means getting in twenty points further away, with the same stop above the wall.",
      es: "El antiguo suelo se ha convertido en techo, y ahí se absorben las compras. Al cierre, tu stop cabe en seis puntos y medio. Esperar un nuevo mínimo es entrar veinte puntos más lejos, con el mismo stop por encima del muro.",
      de: "Der alte Boden ist zur Decke geworden, und dort werden die Käufe absorbiert. Beim Schluss passt dein Stop in sechseinhalb Punkte. Auf ein neues Tief zu warten heißt, zwanzig Punkte weiter entfernt einzusteigen, mit demselben Stop über der Wand.",
    },
    "desk-cassure"
  ),
  q_promesse: Q(
    "q_promesse", 8.5, 16,
    { fr: "Un vendeur affiche plus de 150 contrats à 27 826. Les prix voisins en montrent une vingtaine.", en: "A seller displays more than 150 contracts at 27,826. Neighbouring prices show about twenty.", es: "Un vendedor muestra más de 150 contratos en 27.826. Los precios vecinos enseñan unos veinte.", de: "Ein Verkäufer zeigt über 150 Kontrakte bei 27.826. Die Nachbarpreise zeigen rund zwanzig." },
    { fr: "Le prix n'est plus qu'à un point de lui. Que fais-tu ?", en: "Price is now one point away from him. What do you do?", es: "El precio está a un punto de él. ¿Qué haces?", de: "Der Preis ist einen Punkt von ihm entfernt. Was tust du?" },
    [
      { t: { fr: "Je vends juste devant : il va arrêter le prix.", en: "I sell right in front of him: he will stop price.", es: "Vendo justo delante: va a frenar el precio.", de: "Ich verkaufe direkt davor: Er wird den Preis stoppen." } },
      { t: { fr: "J'achète : un gros ordre attire toujours le prix.", en: "I buy: a big order always attracts price.", es: "Compro: una orden grande siempre atrae el precio.", de: "Ich kaufe: Eine große Order zieht den Preis immer an." } },
      { ok: true, t: { fr: "Je regarde s'il encaisse, ou s'il s'en va.", en: "I watch whether he takes the hits, or leaves.", es: "Miro si encaja los golpes o se va.", de: "Ich schaue, ob er einsteckt oder verschwindet." } },
    ],
    {
      fr: "Il s'en va, sans avoir vendu un contrat, et le Stack affiche son retrait. Il réapparaît quatre points plus haut, puis s'efface encore. Une taille affichée n'est qu'une promesse : on la juge au contact.",
      en: "He leaves without having sold a contract, and the Stack shows the withdrawal. He reappears four points higher, then fades again. A displayed size is only a promise: you judge it on contact.",
      es: "Se va sin haber vendido un contrato, y el Stack muestra la retirada. Reaparece cuatro puntos más arriba y se esfuma otra vez. Un tamaño mostrado es solo una promesa: se juzga en el contacto.",
      de: "Er verschwindet, ohne einen Kontrakt verkauft zu haben, und der Stack zeigt den Rückzug. Vier Punkte höher taucht er wieder auf und löst sich erneut auf. Eine angezeigte Größe ist nur ein Versprechen: Man beurteilt sie bei Berührung.",
    },
    "desk-murs"
  ),
  q_retour: Q(
    "q_retour", 8.5, 16,
    { fr: "Le prix a quitté le Put Wall il y a dix minutes et revient vers une zone de déséquilibres acheteurs.", en: "Price left the Put Wall ten minutes ago and is coming back to a zone of buying imbalances.", es: "El precio dejó el Put Wall hace diez minutos y vuelve hacia una zona de desequilibrios compradores.", de: "Der Preis hat die Put Wall vor zehn Minuten verlassen und kommt zu einer Zone mit Kauf-Imbalances zurück." },
    { fr: "Le retour est lent, sans delta. Que fais-tu ?", en: "The return is slow, without delta. What do you do?", es: "El regreso es lento, sin delta. ¿Qué haces?", de: "Die Rückkehr ist langsam, ohne Delta. Was tust du?" },
    [
      { t: { fr: "Je vends : le mouvement est terminé.", en: "I sell: the move is over.", es: "Vendo: el movimiento ha terminado.", de: "Ich verkaufe: Die Bewegung ist vorbei." } },
      { ok: true, t: { fr: "J'achète si les achats reviennent dans la zone, stop dessous.", en: "I buy if buying returns in the zone, stop below it.", es: "Compro si las compras vuelven en la zona, stop por debajo.", de: "Ich kaufe, wenn in der Zone Käufe zurückkehren, Stop darunter." } },
      { t: { fr: "J'achète dès le premier contact, sans attendre.", en: "I buy on first contact, without waiting.", es: "Compro al primer contacto, sin esperar.", de: "Ich kaufe bei der ersten Berührung, ohne zu warten." } },
    ],
    {
      fr: "Un retour calme n'est pas un retournement : personne ne vend vraiment. Les achats reviennent juste au-dessus de la zone, la vitesse aussi. Entrer au premier contact aurait marché cette fois, mais sans rien pour te dire que la zone était défendue.",
      en: "A quiet return isn't a reversal: nobody is really selling. Buying comes back just above the zone, and so does speed. Getting in on first contact would have worked this time, but with nothing to tell you the zone was being defended.",
      es: "Un regreso tranquilo no es un giro: nadie vende de verdad. Las compras vuelven justo encima de la zona, y la velocidad también. Entrar al primer contacto habría funcionado esta vez, pero sin nada que te dijera que la zona se defendía.",
      de: "Eine ruhige Rückkehr ist keine Umkehr: Niemand verkauft wirklich. Die Käufe kommen direkt über der Zone zurück, das Tempo auch. Bei der ersten Berührung einzusteigen hätte diesmal geklappt, aber ohne einen Hinweis darauf, dass die Zone verteidigt wird.",
    },
    "desk-desequilibres"
  ),
};

Object.assign(DESK_QUIZ, SETUP_QUIZ);

// Les photos de l'app (public/desk) : leur taille, pour que la page ne saute pas.
export const SHOTS = { complet: [2400, 1350], scalp: [2400, 1350], ecran1: [2400, 1350], ecran2: [2400, 1350], telephone: [1580, 1616], profil: [2400, 1350], gamma: [2400, 1350] };

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Le film d'une question, la question, ses réponses. Sans JavaScript, tout se lit, la réponse comprise. */
export function quizHtml(name, { lang, t, n, total, hrefOf }) {
  const q = DESK_QUIZ[name];
  const say = (x) => esc(typo(x[lang], lang));
  const src = { w: filmFileOf(q.film, "w", lang), t: filmFileOf(q.film, "t", lang) };
  const href = hrefOf(q.lesson);
  const data = esc(JSON.stringify({ name, src, stop: q.stop, dur: q.dur, ok: q.a.findIndex((a) => a.ok), t: { play: t.play, pause: t.pause, good: t.quiz.good, bad: t.quiz.bad } }));
  return `<figure class="film app quiz" data-quiz-mount="${data}" aria-label="${say(q.q)}">
<div class="film-view"><div class="film-box"><picture><source media="(max-width: 620px)" srcset="${src.t}.webp" width="1080" height="1350"><img src="${src.w}.webp" alt="" width="1600" height="900" loading="lazy" decoding="async"></picture><video muted playsinline preload="none" aria-hidden="true" tabindex="-1"></video><p class="qz-stop" aria-hidden="true">${esc(t.quiz.ask)}</p></div><button type="button" class="film-btn" aria-label="${esc(t.play)}"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="currentColor"><path class="i-play" d="M8 5l11 7-11 7z"/><path class="i-pause" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg></button></div>
<div class="qz"><p class="qz-ctx"><span>${n} / ${total}</span>${say(q.ctx)}</p><p class="qz-q">${say(q.q)}</p><ol class="qz-a">${q.a.map((a) => `<li><button type="button"${a.ok ? ' data-ok=""' : ""}>${say(a.t)}</button></li>`).join("")}</ol><div class="qz-why"><p><b></b>${say(q.why)}</p>${href ? `<p class="qz-more">${esc(t.quiz.read)} <a href="${esc(href)}">${esc(typo(LESSONS[q.lesson].title[lang], lang))}</a></p>` : ""}</div></div>
</figure>`;
}
