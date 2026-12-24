// Les figures des parcours order flow et footprint : carnet, tape, delta, profils, cassures, niveaux.
import { footprint, seq, textWidth } from "./kit.js";

const BUY = ["Acheteurs", "Buyers", "Compradores", "Käufer"];
const SELL = ["Vendeurs", "Sellers", "Vendedores", "Verkäufer"];

/** Un profil horizontal : des barres collées à droite de x (ou à gauche si dir = −1). */
function profile(f, x, y, h, vals, w, { dir = 1, k = "b", va = null, poc = true, on = "v" } = {}) {
  const m = Math.max(...vals);
  const bh = h / vals.length;
  const p = vals.indexOf(m);
  vals.forEach((v, i) => {
    const L = (v / m) * w;
    const c = poc && i === p ? "poc" : va && i >= va[0] && i <= va[1] ? on : k;
    f.rect(dir > 0 ? x : x - L, y + i * bh + 1, L, bh - 2, c, { rx: 1.5, o: c === "poc" ? 1 : va && !(i >= va[0] && i <= va[1]) ? 0.35 : 0.72 });
  });
  return { bh, poc: y + (p + 0.5) * bh, at: (i) => y + i * bh };
}

/** Prix au-dessus, CVD en dessous : deux sommets qui ne disent plus la même chose. */
function regular(f, seed) {
  const s = seq(100, seed).go(101, 4, 0.9).go(112, 8, 1);
  const a = s.ext(1, 6);
  s.go(106, 6, 0.9).go(115, 9, 0.8, { cap: 116 });
  const b = s.ext(1, a + 4);
  s.go(108, 5, 1);
  const split = f.H * 0.6;
  const c = f.chart(s, { box: { x: 0, y: 6, w: f.W, h: split - 12 }, n: [0, 25], lo: 97, hi: 121 });
  let v = 0;
  const cvd = s.b.map(([o, , , k], i) => (v += i > a + 2 && i <= b ? (k - o) * (k > o ? 0.34 : 0.62) : (k - o) * 1.05));
  const Y = c.pane(cvd, { y: split, h: f.H - split - 4, label: "CVD" });
  const pk = (i) => cvd.indexOf(Math.max(...cvd.slice(i - 1, i + 2)));
  const [i0, i1] = [pk(a), pk(b)];
  f.step(() => c.line(a, s.hi(a), b, s.hi(b), "u", { w: 2.4 }).dot(a, s.hi(a), "u").dot(b, s.hi(b), "u").note(b, s.hi(b), ["sommet plus haut", "higher high", "máximo más alto", "höheres Hoch"], { k: "u", gap: 10, anchor: "end", dx: 14 }));
  f.step(() => {
    f.line(c.X(i0), Y(cvd[i0]), c.X(i1), Y(cvd[i1]), "d", { w: 2.4 }).dot(c.X(i0), Y(cvd[i0]), "d").dot(c.X(i1), Y(cvd[i1]), "d");
    f.text(c.X(i1) - 4, Y(cvd[i1]) + 22, ["sommet plus bas", "lower high", "máximo más bajo", "tieferes Hoch"], { k: "d", anchor: "end", halo: true });
  });
  f.step(() => f.line(c.X(b), c.Y(s.lo(b)) + 8, c.X(b), Y(cvd[i1]) - 8, "d", { dash: "3 5", o: 0.7 }));
}

export const FLOW = {
  /* ── Order flow : les fondamentaux ── */
  "of-ladder": {
    h: [330, 320],
    alt: ["Un carnet d'ordres : acheteurs passifs en bas à gauche, vendeurs passifs en haut à droite, l'écart au milieu", "An order book: passive buyers bottom left, passive sellers top right, the spread in between", "Un libro de órdenes: compradores pasivos abajo a la izquierda, vendedores pasivos arriba a la derecha y el spread en medio", "Ein Orderbuch: passive Käufer unten links, passive Verkäufer oben rechts, dazwischen der Spread"],
    keys: [
      ["Un gros mur affiché est une intention, pas un engagement : il peut être retiré avant d'être touché.", "A large displayed wall is an intention, not a commitment: it can be pulled before it is hit.", "Un gran muro a la vista es una intención, no un compromiso: puede retirarse antes de que lo toquen.", "Eine große angezeigte Wand ist eine Absicht, keine Verpflichtung: Sie kann verschwinden, bevor sie getroffen wird."],
      ["Un ask mince juste au-dessus : le chemin le plus facile est vers le haut.", "A thin ask just above: the easiest path is up.", "Un ask fino justo encima: el camino más fácil es hacia arriba.", "Ein dünner Ask direkt darüber: Der leichteste Weg führt nach oben."],
      ["Le spread : l'écart entre le meilleur bid et le meilleur ask.", "The spread: the gap between best bid and best ask.", "El spread: la distancia entre el mejor bid y el mejor ask.", "Der Spread: der Abstand zwischen bestem Bid und bestem Ask."],
    ],
    draw(f) {
      const R = [[23107.25, 0, 248], [23107, 0, 112], [23106.75, 0, 64], [23106.5, 0, 38], [23106.25, 55, 0], [23106, 107, 0], [23105.75, 231, 0], [23105.5, 168, 0]];
      const rh = (f.H - 34) / 8;
      const mid = f.W / 2;
      const pw = f.pick(130, 92);
      const L = f.pick(270, 104);
      f.text(mid - pw / 2 - 8, 16, f.pick(["Bid : acheteurs qui attendent", "Bid: waiting buyers", "Bid: compradores que esperan", "Bid: wartende Käufer"], "Bid"), { anchor: "end", w: 600 }).text(mid + pw / 2 + 8, 16, f.pick(["Ask : vendeurs qui attendent", "Ask: waiting sellers", "Ask: vendedores que esperan", "Ask: wartende Verkäufer"], "Ask"), { w: 600 });
      f.rect(mid - pw / 2, 26, pw, 8 * rh, "p");
      R.forEach(([p, b, a], i) => {
        const y = 26 + i * rh;
        const w = ((b || a) / 248) * L;
        f.step(() => {
          f.rect(b ? mid - pw / 2 - 6 - w : mid + pw / 2 + 6, y + 3, w, rh - 6, b ? "buy" : "sell", { rx: 3, o: b ? 0.55 : 0.9 });
          const inside = w > 46;
          f.text(b ? mid - pw / 2 - (inside ? 14 : 12 + w) : mid + pw / 2 + (inside ? 14 : 12 + w), y + rh / 2 + 4.8, String(b || a), { k: "w", anchor: b ? "end" : "start", w: 600 });
          f.text(mid, y + rh / 2 + 4.8, p.toFixed(2), { k: i === 3 || i === 4 ? "w" : "m", anchor: "middle", w: i === 3 || i === 4 ? 600 : 500 });
        }, 0.07);
      });
      f.step(() => f.num(mid + pw / 2 + 6 + L - 16, 26 + rh / 2, 1));
      f.step(() => f.num(mid + pw / 2 + f.pick(100, 66), 26 + 3.5 * rh, 2));
      f.step(() => f.line(mid - pw / 2 - f.pick(140, 60), 26 + 4 * rh, mid + pw / 2 + f.pick(140, 40), 26 + 4 * rh, "g", { dash: "5 5", w: 2 }).num(mid + pw / 2 + f.pick(156, 40), 26 + 4 * rh, 3));
    },
  },
  "of-tape": {
    h: [300, 300],
    alt: ["Le tape : chaque transaction, son prix, sa taille et son côté", "The tape: every trade, its price, its size and its side", "El tape: cada operación, su precio, su tamaño y su lado", "Das Tape: jeder Trade mit Preis, Größe und Seite"],
    keys: [
      ["La vitesse : un tape qui s'emballe à un niveau clé annonce une décision.", "Speed: a tape that takes off at a key level announces a decision.", "La velocidad: un tape que se acelera en un nivel clave anuncia una decisión.", "Das Tempo: Ein Tape, das an einem Schlüssel-Level losrennt, kündigt eine Entscheidung an."],
      ["La taille : les gros lots sont souvent professionnels, une pluie de petits vient du détail ou d'algos qui découpent.", "Size: large lots are often professional, a shower of small ones comes from retail or slicing algos.", "El tamaño: los lotes grandes suelen ser profesionales; una lluvia de pequeños viene del minorista o de algos que trocean.", "Die Größe: Große Lots sind oft professionell, ein Schauer kleiner kommt von Privaten oder zerlegenden Algos."],
      ["Le côté : à l'ask on achète, au bid on vend. Leur suite à un niveau dit qui gagne l'enchère.", "The side: at the ask they buy, at the bid they sell. The run of sides at a level says who is winning.", "El lado: en el ask se compra, en el bid se vende. La secuencia en un nivel dice quién gana la subasta.", "Die Seite: Am Ask wird gekauft, am Bid verkauft. Ihre Abfolge an einem Level zeigt, wer gewinnt."],
    ],
    draw(f) {
      const R = [["31:02.114", 23106.25, 3, 1], ["31:02.117", 23106.25, 7, 1], ["31:02.290", 23106, 2, 0], ["31:02.305", 23106.25, 42, 1], ["31:02.306", 23106.5, 11, 1], ["31:02.309", 23106.5, 9, 1], ["31:02.412", 23106.75, 55, 1], ["31:02.640", 23106.5, 4, 0]];
      const w = f.pick(560, 344);
      const x = (f.W - w) / 2;
      const rh = (f.H - 34) / 8;
      const X = [x + 14, x + w * 0.38, x + w * 0.7, x + w - 14];
      f.text(X[0], 15, ["Heure", "Time", "Hora", "Zeit"]).text(X[1], 15, ["Prix", "Price", "Precio", "Preis"]).text(X[2], 15, ["Taille", "Size", "Tamaño", "Größe"], { anchor: "end" }).text(X[3], 15, ["Côté", "Side", "Lado", "Seite"], { anchor: "end" });
      R.forEach(([t, p, q, b], i) => {
        const y = 26 + i * rh;
        f.step(() => {
          if (q > 40) f.rect(x, y + 1, w, rh - 2, b ? "buy" : "sell", { o: 0.16, rx: 5 });
          const k = b ? "buy" : "v";
          f.text(X[0], y + rh / 2 + 4.6, t, { k: "q" }).text(X[1], y + rh / 2 + 4.6, p.toFixed(2), { k, w: q > 40 ? 600 : 500 }).text(X[2], y + rh / 2 + 4.6, String(q), { k: q > 40 ? "w" : k, anchor: "end", w: q > 40 ? 700 : 500, size: q > 40 ? 15 : 13 }).text(X[3], y + rh / 2 + 4.6, b ? "ASK" : "BID", { k, anchor: "end", w: 600 });
        }, 0.12);
      });
      f.step(() => f.num(X[0] + textWidth(f.T(["Heure", "Time", "Hora", "Zeit"]), 13) + 16, 11, 1).num(X[2] - textWidth(f.T(["Taille", "Size", "Tamaño", "Größe"]), 13) - 16, 11, 2).num(X[3] - textWidth(f.T(["Côté", "Side", "Lado", "Seite"]), 13) - 16, 11, 3));
    },
  },
  "of-div": { h: [330, 330], alt: ["Le prix fait un sommet plus haut, le CVD un sommet plus bas", "Price makes a higher high, CVD a lower high", "El precio marca un máximo más alto y el CVD uno más bajo", "Der Preis macht ein höheres Hoch, das CVD ein tieferes"], draw: (f) => regular(f, 7) },
  "of-ice": {
    h: [300, 330],
    alt: ["Un iceberg : 8 contrats affichés, repris et rechargés sans cesse ; plus de 300 exécutés au même prix", "An iceberg: 8 contracts displayed, taken and refilled over and over; more than 300 executed at the same price", "Un iceberg: 8 contratos a la vista, tomados y recargados sin parar; más de 300 ejecutados al mismo precio", "Ein Iceberg: 8 angezeigte Kontrakte, immer wieder genommen und nachgefüllt; über 300 zum selben Preis ausgeführt"],
    draw(f) {
      const n = f.pick(13, 9);
      const x0 = f.pick(150, 8);
      const w = (f.W - x0 - 10) / n;
      const y = f.pick(70, 84);
      const lab = (yy, s, k) => (f.wide ? f.text(0, yy, s, { k, w: 600, max: 140 }) : null);
      f.text(f.pick(0, 8), 16, ["Même prix, vingt secondes", "Same price, twenty seconds", "Mismo precio, veinte segundos", "Gleicher Preis, zwanzig Sekunden"], { k: "w", w: 600, size: 14 });
      lab(y + 5, ["Affiché au carnet", "Shown in the book", "A la vista", "Im Buch angezeigt"], "v");
      if (!f.wide) f.text(8, y - 34, ["Affiché : 8, toujours 8", "Shown: 8, always 8", "A la vista: 8, siempre 8", "Angezeigt: 8, immer 8"], { k: "v", w: 600 });
      const base = f.H - 26;
      let sum = 0;
      for (let i = 0; i < n; i++) {
        const cx = x0 + (i + 0.5) * w;
        sum = Math.round((312 * (i + 1)) / n);
        f.step(() => {
          f.rect(cx - w * 0.36, y - 13, w * 0.72, 26, "sell", { rx: 5, o: 0.95 }).text(cx, y + 4.8, "8", { k: "w", anchor: "middle", w: 700 });
          f.arrow(cx, y + 50, cx, y + 20, "buy", { w: 2 });
          const H = (sum / 312) * (base - y - 78);
          f.rect(cx - w * 0.36, base - H, w * 0.72, H, "buy", { rx: 3, o: 0.22 + 0.5 * (i / n) });
          if (i === n - 1 || i === Math.floor(n / 2)) f.text(cx, base - H - 7, String(sum), { k: "w", anchor: "middle", w: 700 });
        }, 0.13);
      }
      lab(y + 44, ["Achats au marché", "Market buys", "Compras a mercado", "Market-Käufe"], "buy");
      lab(base - 6, ["Exécuté au total", "Executed so far", "Ejecutado en total", "Insgesamt ausgeführt"], "m");
      f.line(x0, base, f.W - 4, base, "l", { w: 1 });
      if (!f.wide) f.text(8, f.H - 6, ["Exécuté : plus de 300 contrats", "Executed: more than 300 contracts", "Ejecutado: más de 300 contratos", "Ausgeführt: über 300 Kontrakte"], { k: "m", w: 600 });
      else f.text(x0, f.H - 6, ["petite taille visible, gros volume exécuté, prix immobile : iceberg", "small visible size, large executed volume, frozen price: iceberg", "poco a la vista, mucho ejecutado, precio inmóvil: iceberg", "wenig sichtbar, viel ausgeführt, Preis steht: Iceberg"], {});
    },
  },
  "of-ends": {
    h: [330, 0],
    alt: ["Absorption : volume maximal au sommet, prix figé. Exhaustion : volume qui s'assèche vers le sommet", "Absorption: maximum volume at the top, price frozen. Exhaustion: volume dries up towards the top", "Absorption: volumen máximo en el techo, precio inmóvil. Exhaustion: el volumen se seca hacia el techo", "Absorption: maximales Volumen am Hoch, Preis steht. Exhaustion: Volumen versiegt zum Hoch hin"],
    draw(f) {
      const bs = f.split(2, { titles: ["Absorption", "Exhaustion"], ks: ["d", "g"], height: 220 });
      bs.forEach((b, j) => {
        const s = seq(100, 6 + j).bar(2.4, 0.5, 0.8).bar(2.2, 0.6, 0.5).bar(2.8, 0.5, 0.6).bar(2.6, 0.7, 0.5);
        if (j === 0) s.bar(0.9, 2.2, 0.8).bar(-0.7, 2.3, 0.9).bar(0.4, 2, 1).bar(-3.8, 0.4, 0.8).bar(-4, 0.5, 0.8).bar(-2.6, 0.6, 0.9);
        else s.bar(1.6, 0.6, 0.5).bar(1.1, 0.5, 0.4).bar(0.5, 0.4, 0.4).bar(-0.8, 0.4, 0.4).bar(-0.9, 0.5, 0.5).bar(-1.2, 0.4, 0.6);
        const V = j === 0 ? [40, 46, 58, 70, 118, 126, 112, 84, 72, 50] : [92, 84, 70, 54, 40, 26, 16, 22, 26, 30];
        const vh = f.pick(84, 60);
        const c = f.chart(s, { box: { x: b.x, y: b.y, w: b.w, h: b.h - vh - 12 }, lo: 98, hi: 117, right: 1, left: 0.4 });
        const base = b.y + b.h - 6;
        const hot = j === 0 ? [4, 5, 6] : [4, 5, 6];
        V.forEach((v, i) => f.rect(c.X(i) - c.bw * 0.55, base - (v / 126) * (vh - 14), c.bw * 1.1, (v / 126) * (vh - 14), hot.includes(i) ? (j ? "g" : "d") : "q", { rx: 2, o: hot.includes(i) ? 0.95 : 0.45 }));
        f.line(b.x, base, b.x + b.w, base, "l", { w: 1 });
        if (j === 0) f.step(() => c.zone(3.4, 6.6, 112.6, 115.2, "d", { o: 0.2 }).note(5, 115.2, ["le mur encaisse tout", "the wall takes it all", "el muro lo encaja todo", "die Wand schluckt alles"], { k: "d", gap: 8 }));
        else f.step(() => c.note(6, 116.4, ["plus personne ne suit", "nobody follows any more", "ya nadie sigue", "niemand folgt mehr"], { k: "g", gap: 4 }));
        f.step(() => f.text(b.x + b.w - 2, base - vh + 12, j === 0 ? ["volume maximal", "maximum volume", "volumen máximo", "maximales Volumen"] : ["volume qui s'éteint", "volume dying out", "volumen que se apaga", "Volumen versiegt"], { anchor: "end", k: j ? "g" : "d", halo: true }));
      });
    },
  },

  /* ── Volume profile, VWAP ── */
  "vp-build": {
    h: [320, 320],
    alt: ["Les bougies d'une séance et, à droite, le même volume rangé par prix : POC, VAH, VAL", "A session's candles and, on the right, the same volume sorted by price: POC, VAH, VAL", "Las velas de una sesión y, a la derecha, el mismo volumen ordenado por precio: POC, VAH, VAL", "Die Kerzen einer Session und rechts dasselbe Volumen nach Preis sortiert: POC, VAH, VAL"],
    draw(f) {
      const s = seq(108, 30).go(112, 4, 1.4).go(105, 6, 1.4).go(109, 5, 1.3).go(104, 5, 1.3).go(107.5, 5, 1.2).go(103, 4, 1.2).go(106, 4, 1.2);
      const pw = f.pick(270, 128);
      const c = f.chart(s, { box: { x: 0, y: 8, w: f.W - pw - 10, h: f.H - 16 }, n: [0, 20], lo: 99.5, hi: 115.5, right: 1, axis: 0 });
      const N = 16;
      const V = Array.from({ length: N }, () => 0);
      s.b.forEach(([o, h, l, k]) => {
        for (let i = 0; i < N; i++) {
          const p = 115.5 - i - 0.5;
          if (p < h + 0.5 && p > l - 0.5) V[i] += Math.exp(-(((p - (o + k) / 2) / (h - l + 0.6)) ** 2)) + 0.1;
        }
      });
      const tot = V.reduce((a, b) => a + b, 0);
      const p = V.indexOf(Math.max(...V));
      let [a, b, got] = [p, p, V[p]];
      while (got < 0.7 * tot) (V[a - 1] || 0) >= (V[b + 1] || 0) ? (got += V[--a]) : (got += V[++b]);
      const x = f.W - 2;
      const q = profile(f, x, 8, f.H - 16, V, pw - f.pick(20, 10), { dir: -1, va: [a, b], k: "q" });
      f.step(() => f.rect(0, q.at(a), f.W, q.at(b + 1) - q.at(a), "v", { o: 0.07 }).line(0, q.at(a), f.W, q.at(a), "v", { w: 1.5 }).line(0, q.at(b + 1), f.W, q.at(b + 1), "v", { w: 1.5 }));
      f.step(() => f.line(0, q.poc, f.W, q.poc, "poc", { w: 2 }).tag(6, q.poc, "POC", "poc"));
      f.step(() => f.tag(6, q.at(a), "VAH", "v").tag(6, q.at(b + 1), "VAL", "v"));
      // écrit dans la barre juste sous le POC, la plus longue après lui
      f.step(() => f.text(x - 7, (q.at(p + 1) + q.at(p + 2)) / 2 + 4, ["70 % du volume", "70% of the volume", "70 % del volumen", "70 % des Volumens"], { anchor: "end", k: "ink", w: 600, size: f.pick(12.5, 10.5) }));
    },
  },
  "vp-shapes": {
    h: [230, 420],
    alt: ["Quatre formes de profil : P, b, D et double distribution", "Four profile shapes: P, b, D and double distribution", "Cuatro formas de perfil: P, b, D y doble distribución", "Vier Profilformen: P, b, D und Doppelverteilung"],
    draw(f) {
      shapes(f, [
        ["P", [30, 62, 96, 100, 78, 40, 22, 16, 12, 8], "u", ["volume en haut", "volume at the top", "volumen arriba", "Volumen oben"]],
        ["b", [8, 12, 16, 22, 40, 78, 100, 96, 62, 30], "d", ["volume en bas", "volume at the bottom", "volumen abajo", "Volumen unten"]],
        ["D", [14, 34, 60, 84, 100, 96, 80, 56, 32, 12], "b", ["équilibre", "balance", "equilibrio", "Gleichgewicht"]],
        [["Double", "Double", "Doble", "Doppelt"], [34, 82, 96, 60, 18, 14, 54, 100, 78, 30], "v", ["deux valeurs", "two values", "dos valores", "zwei Werte"]],
      ]);
    },
  },
  "vp-vwap": {
    h: [300, 0],
    alt: ["En tendance le prix colle à la bande extérieure du VWAP ; en range il traverse les trois lignes", "In a trend price hugs the outer VWAP band; in a range it crosses all three lines", "En tendencia el precio se pega a la banda exterior del VWAP; en rango cruza las tres líneas", "Im Trend klebt der Preis am äußeren VWAP-Band; in der Range kreuzt er alle drei Linien"],
    draw(f) {
      const bs = f.split(2, { titles: [["Tendance", "Trend", "Tendencia", "Trend"], "Range"], ks: ["u", "b"], height: 180 });
      bs.forEach((b, j) => {
        const s = j ? seq(105, 9).go(109, 4, 1).go(101, 5, 1).go(108, 5, 1).go(102, 5, 1).go(107, 4, 1) : seq(99, 4).go(101, 3, 0.8).go(119, 20, 0.9);
        const c = f.chart(s, { box: b, lo: j ? 95 : 95, hi: j ? 115 : 123, right: 1 });
        let [pv, n, p2] = [0, 0, 0];
        const W = s.b.map(([o, h, l, k]) => {
          const m = (h + l + k) / 3;
          pv += m;
          p2 += m * m;
          n++;
          const v = pv / n;
          return [v, Math.max(0.6, Math.sqrt(Math.max(0, p2 / n - v * v)))];
        });
        const pt = (g) => W.map((w, i) => [c.X(i), c.Y(g(w))]);
        f.step(() => f.curve(pt(([v, d]) => v + d), "b", { w: 1.5, dash: "5 5" }).curve(pt(([v, d]) => v - d), "b", { w: 1.5, dash: "5 5" }).curve(pt(([v]) => v), "g", { w: 2.6 }));
        const e = W[W.length - 1];
        const xr = b.x + b.w - 2;
        f.step(() => f.text(xr, c.Y(e[0]) + 4, "VWAP", { k: "g", anchor: "end", w: 600, halo: true }).text(xr, c.Y(e[0] + e[1]) - 5, "+1σ", { k: "b", anchor: "end", halo: true }).text(xr, c.Y(e[0] - e[1]) + 15, "−1σ", { k: "b", anchor: "end", halo: true }));
      });
    },
  },

  /* ── Delta et CVD ── */
  "cvd-regular": { h: [340, 330], alt: ["La divergence régulière : sommet plus haut sur le prix, sommet plus bas sur le CVD", "The regular divergence: higher high in price, lower high in CVD", "La divergencia regular: máximo más alto en el precio, más bajo en el CVD", "Die reguläre Divergenz: höheres Hoch im Preis, tieferes im CVD"], draw: (f) => regular(f, 19) },
  "cvd-hidden": {
    h: [340, 330],
    alt: ["La divergence cachée : creux plus haut sur le prix, creux plus bas sur le CVD", "The hidden divergence: higher low in price, lower low in CVD", "La divergencia oculta: mínimo más alto en el precio, más bajo en el CVD", "Die versteckte Divergenz: höheres Tief im Preis, tieferes im CVD"],
    draw(f) {
      const s = seq(103, 8).go(108, 4, 0.9).go(100, 6, 0.9, { floor: 99 });
      const a = s.ext(-1, 4);
      s.go(110, 7, 0.9).go(104, 6, 0.8, { floor: 103 });
      const b = s.ext(-1, a + 5);
      s.go(115, 8, 0.9);
      const split = f.H * 0.6;
      const c = f.chart(s, { box: { x: 0, y: 6, w: f.W, h: split - 12 }, n: [0, 26], lo: 95, hi: 119 });
      let v = 0;
      const cvd = s.b.map(([o, , , k], i) => (v += i > a + 7 && i <= b ? (k - o) * 2.1 : (k - o) * 0.95));
      const Y = c.pane(cvd, { y: split, h: f.H - split - 4, label: "CVD" });
      const pk = (i) => cvd.indexOf(Math.min(...cvd.slice(i - 1, i + 2)));
      const [i0, i1] = [pk(a), pk(b)];
      f.step(() => c.line(a, s.lo(a), b, s.lo(b), "u", { w: 2.4 }).dot(a, s.lo(a), "u").dot(b, s.lo(b), "u").note(b, s.lo(b), ["creux plus haut", "higher low", "mínimo más alto", "höheres Tief"], { k: "u", side: -1, gap: 10 }));
      f.step(() => f.line(c.X(i0), Y(cvd[i0]), c.X(i1), Y(cvd[i1]), "d", { w: 2.4 }).dot(c.X(i0), Y(cvd[i0]), "d").dot(c.X(i1), Y(cvd[i1]), "d").text((c.X(i0) + c.X(i1)) / 2, (Y(cvd[i0]) + Y(cvd[i1])) / 2 - 12, ["creux plus bas", "lower low", "mínimo más bajo", "tieferes Tief"], { anchor: "middle", k: "d", halo: true }));
    },
  },
  "cvd-anchor": {
    h: [310, 330],
    alt: ["Le même flux, ancré sur la séance puis sur le sweep : la seconde courbe rend visible l'agression qui a suivi", "The same flow anchored to the session, then to the sweep: the second curve reveals the aggression that followed", "El mismo flujo anclado a la sesión y al sweep: la segunda curva hace visible la agresión posterior", "Derselbe Flow, an der Session und am Sweep verankert: Die zweite Kurve zeigt die folgende Aggression"],
    draw(f) {
      const n = 40;
      const x = (i) => 6 + (i * (f.W - 12)) / (n - 1);
      const k = 24;
      const d = Array.from({ length: n }, (_, i) => (i < 9 ? 1.1 : i < 16 ? -1.5 : i < 21 ? 1 : i < k ? -1.3 : i < 34 ? 0.95 : 0.3) + Math.sin(i * 1.9) * 0.5);
      let v = 0;
      const A = d.map((q) => (v += q));
      v = 0;
      const B = d.map((q, i) => (i < k ? 0 : (v += q)));
      const h = f.H / 2 - 16;
      const band = (V, y, lo, hi) => V.map((q, i) => [x(i), y + h - ((q - lo) / (hi - lo)) * h]);
      f.text(6, 16, ["Ancré sur la séance", "Anchored to the session", "Anclado a la sesión", "An der Session verankert"], { k: "w", w: 600, size: 14 });
      f.step(() => f.curve(band(A, 18, -6, 18), "q", { w: 2.4, base: 18 + h }));
      f.line(x(k), 24, x(k), f.H - 4, "v", { dash: "4 5" });
      f.step(() => f.tag(x(k), 34, "Sweep", "v", { anchor: "middle" }));
      const y2 = f.H / 2 + 12;
      f.line(0, y2 - 10, f.W, y2 - 10, "l", { w: 1 });
      f.text(6, y2 + 10, ["Ancré sur le sweep", "Anchored to the sweep", "Anclado al sweep", "Am Sweep verankert"], { k: "u", w: 600, size: 14 });
      f.step(() => f.curve(band(B, y2 - 8, -1, 13).slice(k), "u", { w: 2.8, base: y2 - 8 + h }).line(6, band([0], y2 - 8, -1, 13)[0][1], x(k), band([0], y2 - 8, -1, 13)[0][1], "q", { dash: "3 5" }));
      f.step(() => f.text(x(n - 1), band(B, y2 - 8, -1, 13)[n - 1][1] - 10, ["achats nets depuis le sweep", "net buying since the sweep", "compras netas desde el sweep", "Netto-Käufe seit dem Sweep"], { k: "u", anchor: "end", halo: true }));
    },
  },
  "cvd-tired": {
    h: [270, 0],
    alt: ["Un trend day aux corps larges, et une série dont les corps rétrécissent avant de céder", "A trend day with wide bodies, and a run whose bodies shrink before it gives way", "Un trend day de cuerpos amplios y una serie cuyos cuerpos se encogen antes de ceder", "Ein Trend Day mit großen Körpern und eine Serie, deren Körper vor dem Bruch schrumpfen"],
    draw(f) {
      const bs = f.split(2, { titles: [["Trend day : elle se répète sans effet", "Trend day: it repeats, nothing gives", "Trend day: se repite sin efecto", "Trend Day: Sie wiederholt sich folgenlos"], ["Série fatiguée : celle-ci cède", "Tired run: this one gives way", "Serie cansada: esta cede", "Müde Serie: Diese gibt nach"]], ks: ["m", "d"], height: 175 });
      bs.forEach((b, j) => {
        const s = seq(100, 3);
        const D = j ? [4, -1.2, 3.4, -1, 2.6, -0.8, 1.8, -0.7, 1, -0.4, 0.5, -2.8, -3.4, -2] : [3.4, -1, 3.2, -1.2, 3.6, -0.9, 3.1, -1.1, 3.5, -1, 3.2, -0.9, 3.3, 2.6];
        D.forEach((d) => s.bar(d, 0.5, 0.5));
        const c = f.chart(s, { box: b, lo: 97, hi: j ? 116 : 126, right: 1 });
        const T = j ? [0, 2, 4, 6, 8, 10] : [0, 2, 4, 6, 8, 10, 12];
        T.slice(1).forEach((i) => f.step(() => c.dot(i, s.hi(i) + (j ? 0.9 : 1.4), j && i === 10 ? "d" : "g", 3.6), 0.1));
        if (j) f.step(() => c.glow(10, s.hi(10), "d", 30).note(10, s.hi(10) + 1, ["corps minuscules", "tiny bodies", "cuerpos diminutos", "winzige Körper"], { k: "d", gap: 14 }));
      });
    },
  },

  /* ── L'open US ── */
  "uo-inventory": {
    h: [340, 330],
    alt: ["Une nuit qui monte sans pause, un flush à l'open, puis la hausse reprend", "A night that rises without a pause, a flush at the open, then the rise resumes", "Una noche que sube sin pausa, un flush en la apertura y luego la subida continúa", "Eine Nacht mit pausenlosem Anstieg, ein Flush zur Eröffnung, dann geht der Anstieg weiter"],
    keys: [
      ["Le flush : les acheteurs de la nuit prennent leurs profits. Gros volume, mais le delta vendeur s'éteint vite.", "The flush: overnight buyers take their profits. Heavy volume, but selling delta fades fast.", "El flush: los compradores de la noche recogen beneficios. Mucho volumen, pero el delta vendedor se apaga rápido.", "Der Flush: Die Käufer der Nacht nehmen Gewinne mit. Viel Volumen, aber das Verkaufs-Delta erlischt schnell."],
      ["L'inventaire est corrigé : la vraie direction reprend.", "Inventory is corrected: the real direction resumes.", "El inventario está corregido: vuelve la dirección real.", "Das Inventar ist korrigiert: Die eigentliche Richtung setzt sich fort."],
    ],
    draw(f) {
      const s = seq(100, 15).go(115, 18, 0.7);
      const o = s.i + 1;
      s.bar(-3.4, 0.6, 0.6).bar(-3, 0.5, 0.7).bar(-1.4, 0.6, 1).bar(-0.4, 0.6, 1.2);
      const l = s.i;
      s.bar(1.8, 0.5, 0.4).go(121, 10, 0.9);
      const split = f.H * 0.72;
      const c = f.chart(s, { box: { x: 0, y: 0, w: f.W, h: split - 8 }, n: [0, 27], lo: 97, hi: 125 });
      const d = s.b.map(([a, , , k], i) => (i < o ? (k - a) * 0.5 : i <= l ? [-9, -6.5, -2.6, -0.8][i - o] : (k - a) * 1.5));
      c.pane(d, { y: split, h: f.H - split - 2, type: "bars", label: "Delta" });
      f.step(() => {
        c.shade(c.i0, o - 1, "b", ["Nuit (Globex)", "Night (Globex)", "Noche (Globex)", "Nacht (Globex)"], { o: 0.08 });
        f.line(c.X(o - 0.5), 0, c.X(o - 0.5), f.H - 2, "w", { dash: "4 5", o: 0.6, w: 1.4 });
        f.text(c.X(o - 0.5) + 7, 16, "9:30 NY", { k: "w", w: 600, halo: true });
      });
      f.step(() => c.num(o + 1, s.lo(o + 1), 1, { side: -1, gap: 22, dx: -24 }));
      f.step(() => c.glow(l, s.lo(l) + 1, "u", 30).num(l + 3, s.lo(l + 3), 2, { side: -1, gap: 24 }));
    },
  },
  "uo-tests": {
    h: [340, 0],
    alt: ["Un Judas va jusqu'au pool puis se retourne ; un open drive le traverse et continue", "A Judas reaches the pool then turns; an open drive goes through it and continues", "Un Judas llega al pool y se da la vuelta; un open drive lo atraviesa y sigue", "Ein Judas läuft bis zum Pool und dreht; ein Open Drive geht hindurch und weiter"],
    keys: [
      ["La profondeur : le Judas s'arrête juste derrière les stops ; le drive traverse et s'étend.", "Depth: the Judas stops just behind the stops; the drive goes through and extends.", "La profundidad: el Judas se para justo tras los stops; el drive los atraviesa y se extiende.", "Die Tiefe: Der Judas stoppt knapp hinter den Stops; der Drive geht durch und dehnt sich aus."],
      ["Le flux à l'extrême : absorption et delta qui diverge, ou imbalances empilées et delta qui accélère.", "Flow at the extreme: absorption and diverging delta, or stacked imbalances and accelerating delta.", "El flujo en el extremo: absorption y delta divergente, o imbalances apilados y delta que acelera.", "Der Flow am Extrem: Absorption und divergierendes Delta oder gestapelte Imbalances und beschleunigendes Delta."],
      ["Le premier repli : l'open lâche sans défenseur, ou il est racheté tout de suite.", "The first pullback: the open gives way with no defender, or it is bought right away.", "El primer retroceso: la apertura cede sin defensor, o se recompra enseguida.", "Der erste Rücksetzer: Die Eröffnung bricht ohne Verteidiger oder wird sofort gekauft."],
    ],
    draw(f) {
      const bs = f.split(2, { titles: ["Judas", "Open drive"], ks: ["d", "u"], height: 215 });
      bs.forEach((b, j) => {
        const s = seq(100, 6).go(99.4, 3, 0.7, { cap: 102, floor: 97 }).bar(100 - 99.4, 0.4, 0.4);
        const o = s.i + 1;
        if (j === 0) s.bar(3.4, 0.5, 0.3).bar(3, 0.5, 0.4).bar(1.6, 2.6, 0.6).bar(-0.8, 1.9, 0.6).bar(-3.6, 0.4, 0.6).bar(-3.4, 0.5, 0.5).bar(-3.6, 0.5, 0.6).bar(-2.8, 0.6, 0.8).bar(-1.6, 0.6, 0.8);
        else s.bar(3.4, 0.4, 0.2).bar(3.2, 0.5, 0.3).bar(3.6, 0.5, 0.3).bar(3.2, 0.5, 0.4).bar(-1.5, 0.5, 0.7).bar(3, 0.5, 0.4).bar(2.8, 0.6, 0.4).bar(2, 0.7, 0.5).bar(2.2, 0.6, 0.5);
        const c = f.chart(s, { box: b, lo: 88, hi: 125, right: 1 });
        f.step(() => c.level(108.4, "g", { dash: "7 6" }).stops(o, s.i, 108.4, 1, "g", 18));
        f.step(() => f.tag(b.x + 4, c.Y(108.4) - 28, "ONH / PDH", "g"));
        f.step(() => c.level(100, "w", { dash: "4 5", o: 0.55, w: 1.4 }).note(s.i, 100, "Open", { k: "w", side: j ? -1 : 1, gap: j ? 7 : 6, anchor: "end", dx: 14 }));
        if (j === 0) {
          f.step(() => c.num(o + 2, 111, 1, { gap: 18 }));
          f.step(() => c.glow(o + 2.5, 109.4, "d", 28).num(o + 3, 109, 2, { gap: 4, dx: 26 }));
          f.step(() => c.num(o + 6, 100, 3, { gap: 14, dx: 18 }));
        } else {
          f.step(() => c.num(o + 3, s.hi(o + 3), 1, { gap: 18, dx: -4 }));
          f.step(() => c.num(o + 2, s.lo(o + 2), 2, { side: -1, gap: 16, dx: 14 }));
          f.step(() => c.glow(o + 4, s.lo(o + 4), "u", 26).num(o + 4, s.lo(o + 4), 3, { side: -1, gap: 18 }));
        }
      });
    },
  },

  /* ── Footprint ── */
  "fp-anatomy": {
    h: [300, 300],
    alt: ["Une bougie ouverte : à chaque prix, les ventes à gauche, les achats à droite, et son POC", "A candle opened up: at each price, sells on the left, buys on the right, and its POC", "Una vela abierta: en cada precio, ventas a la izquierda, compras a la derecha, y su POC", "Eine geöffnete Kerze: je Preis links Verkäufe, rechts Käufe, und ihr POC"],
    draw(f) {
      const R = [[18, 244], [34, 312], [96, 104], [228, 40], [190, 22], [28, 14]];
      const P = [23112, 23110, 23108, 23106, 23104, 23102];
      const cw = f.pick(96, 74);
      const rh = (f.H - 40) / 6;
      const x = f.pick(250, 84);
      f.text(x + cw - 6, 18, SELL, { anchor: "end", k: "v", w: 600 }).text(x + cw + 6, 18, BUY, { k: "buy", w: 600 });
      const fp = footprint(f, x, 28, R, { cw, rh, size: 15 });
      P.forEach((p, i) => f.text(x - 14, 28 + (i + 0.5) * rh + 5, f.nf(p), { anchor: "end", k: "m" }));
      const nx = x + cw * 2 + 14;
      f.step(() => f.tag(nx, 28 + (fp.poc + 0.5) * rh, "POC", "poc"));
      if (f.wide) {
        f.step(() => f.text(nx, 28 + 0.5 * rh + 5, ["13 fois plus d'achats", "13 times more buying", "13 veces más compras", "13-mal mehr Käufe"], { k: "m" }));
        f.step(() => f.text(nx + 58, 28 + 1.5 * rh + 5, ["le prix le plus échangé", "the most traded price", "el precio más negociado", "der meistgehandelte Preis"], { k: "m" }));
        f.step(() => f.text(nx, 28 + 2.5 * rh + 5, ["équilibre : personne ne domine", "balance: no one dominates", "equilibrio: nadie domina", "ausgeglichen: Keiner dominiert"], { k: "m" }));
        f.step(() => f.text(nx, 28 + 3.5 * rh + 5, ["les vendeurs dominent", "sellers dominate", "dominan los vendedores", "Verkäufer dominieren"], { k: "v" }));
      }
    },
  },
  "fp-diagonal": {
    h: [270, 0],
    alt: ["La comparaison en diagonale sous le seuil, puis trois imbalances empilées", "The diagonal comparison below threshold, then three stacked imbalances", "La comparación en diagonal bajo el umbral y luego tres imbalances apilados", "Der diagonale Vergleich unter der Schwelle, dann drei gestapelte Imbalances"],
    draw(f) {
      const [a, b] = f.split(2, { titles: [["198 contre 184 : rien à signaler", "198 against 184: nothing to see", "198 contra 184: nada que señalar", "198 gegen 184: nichts Auffälliges"], ["Trois d'affilée : un stacking", "Three in a row: a stack", "Tres seguidas: un stacking", "Drei in Folge: ein Stacking"]], ks: ["m", "g"], height: 190 });
      const cw = f.pick(82, 78);
      const rh = 38;
      const at = (q, n, side = 0) => [q.x + (q.w - cw * 2 - side) / 2, q.y + (q.h - n * rh) / 2];
      let [x, y] = at(a, 3);
      footprint(f, x, y, [[22, 198], [184, 31], [40, 56]], { cw, rh, size: 15, poc: false, mark: {} });
      f.step(() => {
        f.rect(x + cw, y, cw, rh, "none", { s: "w", rx: 3 }).rect(x, y + rh, cw, rh, "none", { s: "v", rx: 3 });
        f.path(`M${x + cw} ${y + rh - 9}l9 9l-9 9l-9 -9z`, "g", { fill: "g", w: 1 });
        f.tag(x + cw * 2 + 8, y + rh / 2, ["×1,1", "×1.1", "×1,1", "×1,1"], "m");
      });
      [x, y] = at(b, 4, 60);
      footprint(f, x, y, [[14, 210], [22, 190], [31, 176], [58, 64]], { cw, rh, size: 15, poc: false });
      f.step(() => {
        const X = x + cw * 2 + 10;
        f.path(`M${X} ${y + 4}h9v${3 * rh - 8}h-9`, "g", { w: 2.2 });
        f.tag(X + 16, y + 1.5 * rh, "×3", "g", { size: 15 });
      });
    },
  },
  "fp-cvd": {
    h: [250, 260],
    alt: ["Le CVD d'une séance : il monte, se stabilise, puis redescend", "A session's CVD: it rises, levels off, then falls", "El CVD de una sesión: sube, se estabiliza y luego baja", "Das CVD einer Session: Es steigt, stabilisiert sich und fällt dann"],
    draw(f) {
      const n = 44;
      const V = Array.from({ length: n }, (_, i) => (i < 15 ? i * 1.05 : i < 28 ? 15 + Math.sin(i) * 0.7 : 15 - (i - 28) * 1.25) + Math.sin(i * 2.1) * 0.5);
      const X = (i) => (i * f.W) / (n - 1);
      const Y = (v) => f.H - 26 - ((v + 5) / 22) * (f.H - 66);
      f.line(0, Y(0), f.W, Y(0), "l", { w: 1 }).text(2, Y(0) + 16, "0", { k: "q" });
      f.step(() => f.curve(V.map((v, i) => [X(i), Y(v)]), "v", { w: 2.8, base: f.H - 26 }));
      const L = [[7, "buy", ["achats nets", "net buying", "compras netas", "Netto-Käufe"]], [21, "m", ["équilibre", "balance", "equilibrio", "ausgeglichen"]], [36, "v", ["ventes nettes", "net selling", "ventas netas", "Netto-Verkäufe"]]];
      L.forEach(([i, k, s], j) => f.step(() => f.text(X(i), j === 1 ? Y(15) - 16 : f.H - 6, s, { k, anchor: "middle", w: 600 })));
      f.step(() => f.line(X(14.5), 10, X(14.5), f.H - 26, "l", { dash: "4 5" }).line(X(28), 10, X(28), f.H - 26, "l", { dash: "4 5" }));
    },
  },
  "fp-shapes": {
    h: [230, 420],
    alt: ["Quatre formes de bougie au footprint : D, P, b et uniforme", "Four candle shapes on the footprint: D, P, b and flat", "Cuatro formas de vela en el footprint: D, P, b y uniforme", "Vier Kerzenformen im Footprint: D, P, b und gleichmäßig"],
    draw(f) {
      shapes(f, [
        ["D", [16, 44, 78, 100, 82, 46, 18], "b", ["enchère à deux sens", "two-way auction", "subasta de dos sentidos", "beidseitige Auktion"]],
        ["P", [70, 100, 88, 46, 20, 14, 9], "u", ["volume au sommet", "volume at the top", "volumen en el techo", "Volumen am Hoch"]],
        ["b", [9, 14, 20, 46, 88, 100, 70], "d", ["volume à la base", "volume at the base", "volumen en la base", "Volumen am Boden"]],
        [["Uniforme", "Flat", "Uniforme", "Gleichmäßig"], [66, 72, 64, 74, 68, 70, 64], "q", ["personne ne décide", "nobody decides", "nadie decide", "niemand entscheidet"]],
      ], false);
    },
  },

  /* ── Breakout Mastery ── */
  "bk-pools": {
    h: [290, 280],
    alt: ["Un range propre : des stops au-dessus des sommets égaux et sous le bas du range", "A clean range: stops above the equal highs and below the range low", "Un rango limpio: stops sobre los máximos iguales y bajo el mínimo del rango", "Eine saubere Range: Stops über den gleichen Hochs und unter dem Range-Tief"],
    draw(f) {
      const s = seq(104, 22).go(110.4, 5, 1.2, { cap: 111, floor: 99 }).go(101, 7, 1.3, { cap: 111, floor: 99 }).go(110.4, 7, 1.3, { cap: 111, floor: 99 }).go(100.6, 7, 1.3, { cap: 111, floor: 99 }).go(106, 4, 1.2, { cap: 111, floor: 99 });
      const c = f.chart(s, { n: [0, 26], lo: 92.5, hi: 117.5, right: 4 });
      f.step(() => c.level(111, "g", { dash: "7 6" }).stops(c.i0, s.i + 3, 111, 1, "g", f.pick(50, 26)));
      f.step(() => f.text(c.x + 4, c.Y(111) - 30, ["stops des vendeurs, ordres d'achat sur cassure", "sellers' stops, breakout buy orders", "stops de los vendedores, compras por ruptura", "Stops der Verkäufer, Kauforders auf den Bruch"], { k: "g", halo: true, w: 600, max: f.W - 12 }));
      f.step(() => c.level(99, "v", { dash: "7 6" }).stops(c.i0, s.i + 3, 99, -1, "v", f.pick(50, 26)));
      f.step(() => f.text(c.x + 4, c.Y(99) + 40, ["stops des acheteurs, ordres de vente sur cassure", "buyers' stops, breakout sell orders", "stops de los compradores, ventas por ruptura", "Stops der Käufer, Verkaufsorders auf den Bruch"], { k: "v", halo: true, w: 600, max: f.W - 12 }));
    },
  },
  "bk-true": {
    h: [350, 340],
    alt: ["Un vrai breakout : traversée en volume, acceptation au-dessus, retest tenu, extension", "A true breakout: crossing on volume, acceptance above, retest held, extension", "Una ruptura real: cruce con volumen, aceptación por encima, retest que aguanta, extensión", "Ein echter Breakout: Durchbruch mit Volumen, Akzeptanz darüber, gehaltener Retest, Ausdehnung"],
    keys: [
      ["La traversée, avec un volume qui gonfle.", "The crossing, on swelling volume.", "El cruce, con un volumen que crece.", "Der Durchbruch, mit anschwellendem Volumen."],
      ["L'acceptation : le prix reste au-dessus et s'y échange.", "Acceptance: price stays above and trades there.", "La aceptación: el precio se queda arriba y se negocia allí.", "Die Akzeptanz: Der Preis bleibt darüber und handelt dort."],
      ["Le retest est acheté : l'ancien plafond sert de plancher.", "The retest is bought: the old ceiling acts as a floor.", "El retest se compra: el antiguo techo hace de suelo.", "Der Retest wird gekauft: Aus der alten Decke wird ein Boden."],
    ],
    draw(f) {
      const s = seq(101, 5).go(107, 5, 1.1, { cap: 110 }).go(103, 5, 1.1, { cap: 110 }).go(108.6, 5, 1, { cap: 110 }).bar(3, 0.6, 0.4).bar(2.4, 0.7, 0.5);
      const x = s.i - 1;
      s.go(116, 3, 0.9).go(114, 4, 0.9, { floor: 112 }).go(111.4, 3, 0.7, { floor: 110.6 }).raw(111.4, 112, 109.8, 111.8);
      const r = s.i;
      s.bar(2, 0.5, 0.3).go(122, 6, 1);
      const split = f.H * 0.78;
      const c = f.chart(s, { box: { x: 0, y: 0, w: f.W, h: split - 8 }, n: [0, 28], lo: 98, hi: 126 });
      const V = s.b.map((_, i) => (i === x ? 10 : i === x + 1 ? 9 : i > x && i < r ? 5 + (i % 3) * 0.6 : i === r + 1 ? 7 : 3 + ((i * 7) % 4) * 0.5));
      V.slice(c.i0).forEach((v, j) => {
        const i = c.i0 + j;
        f.rect(c.X(i) - c.bw / 2, f.H - 2 - (v / 10) * (f.H - split - 8), c.bw, (v / 10) * (f.H - split - 8), i === x || i === x + 1 ? "u" : "q", { rx: 1.5, o: i === x || i === x + 1 ? 0.9 : 0.42 });
      });
      f.text(2, split + 8, "Volume", { size: 12, halo: true });
      f.step(() => c.level(110, "g", { w: 2.2 }));
      f.step(() => c.num(x, s.lo(x), 1, { side: -1, gap: 16, dx: 6 }));
      f.step(() => c.num(x + 5, s.hi(x + 5), 2, { gap: 22 }));
      f.step(() => c.glow(r, 110, "u", 32).num(r, 109.8, 3, { side: -1, gap: 18 }));
    },
  },
  "bk-fake": {
    h: [350, 340],
    alt: ["Un faux breakout : les stops sont déclenchés, un mur vendeur les absorbe, le prix rentre dans le range", "A false breakout: stops are triggered, a sell wall absorbs them, price falls back into the range", "Una ruptura falsa: se activan los stops, un muro vendedor los absorbe y el precio vuelve al rango", "Ein falscher Breakout: Stops werden ausgelöst, eine Verkaufswand absorbiert sie, der Preis fällt in die Range zurück"],
    keys: [
      ["Les stops partent au marché : une rafale d'achats forcés.", "The stops fire at market: a burst of forced buying.", "Los stops saltan a mercado: una ráfaga de compras forzadas.", "Die Stops gehen als Market-Orders raus: eine Salve erzwungener Käufe."],
      ["Un mur de ventes, souvent un iceberg, les encaisse : effort énorme, progression nulle.", "A sell wall, often an iceberg, takes them all: huge effort, zero progress.", "Un muro de ventas, a menudo un iceberg, las encaja: esfuerzo enorme, avance nulo.", "Eine Verkaufswand, oft ein Iceberg, nimmt sie auf: riesiger Aufwand, kein Fortschritt."],
      ["Les acheteurs piégés coupent : leur sortie alimente la chute.", "Trapped buyers cut: their exit feeds the drop.", "Los compradores atrapados cortan: su salida alimenta la caída.", "Gefangene Käufer steigen aus: Ihr Ausstieg nährt den Fall."],
    ],
    draw(f) {
      const s = seq(101, 5).go(107, 5, 1.1, { cap: 110 }).go(103, 5, 1.1, { cap: 110 }).go(108.6, 5, 1, { cap: 110 }).bar(3.2, 1.4, 0.4).bar(0.5, 1.9, 0.7).bar(-0.4, 2, 0.6);
      const x = s.i - 2;
      s.bar(-4, 0.4, 0.5).bar(-3.6, 0.5, 0.6).go(99, 6, 1).go(97, 3, 0.9);
      const split = f.H * 0.76;
      const c = f.chart(s, { box: { x: 0, y: 0, w: f.W, h: split - 8 }, n: [0, 26], lo: 94, hi: 119 });
      const d = s.b.map(([a, , , k], i) => (i === x ? 8 : i === x + 1 ? 10 : i === x + 2 ? 8.6 : i > x + 2 ? (k - a) * 1.5 : (k - a) * 1.1));
      c.pane(d, { y: split, h: f.H - split - 2, type: "bars", label: "Delta" });
      f.step(() => c.level(110, "g", { w: 2.2 }).stops(c.i0 + 2, x, 110, 1, "g", 24));
      f.step(() => f.rect(c.X(x - 0.6), c.Y(114.6), c.X(x + 3.2) - c.X(x - 0.6), c.Y(113.2) - c.Y(114.6), "sell", { rx: 4 }).num(c.X(x + 3.2) + 16, c.Y(113.9), 2));
      f.step(() => c.num(x, 110, 1, { gap: 32, dx: -22 }));
      f.step(() => c.num(x + 5, s.hi(x + 5), 3, { gap: 14, dx: 18 }));
    },
  },
  "bk-two": {
    h: [400, 0],
    alt: ["La même bougie de cassure, vraie ou fausse, vue au footprint", "The same breakout candle, true or false, seen on the footprint", "La misma vela de ruptura, real o falsa, vista en el footprint", "Dieselbe Ausbruchskerze, echt oder falsch, im Footprint"],
    keys: [
      ["La vraie : quatre imbalances d'achat empilées à travers le niveau, les acheteurs tiennent toute la zone.", "The real one: four stacked buy imbalances through the level, buyers hold the whole zone.", "La real: cuatro imbalances de compra apilados a través del nivel, los compradores controlan toda la zona.", "Der echte: vier gestapelte Kauf-Imbalances durch das Level hindurch, die Käufer halten die ganze Zone."],
      ["La fausse : 3 contre 8 au sommet, il ne reste plus personne pour acheter.", "The false one: 3 against 8 at the top, no one is left to buy.", "La falsa: 3 contra 8 en el techo, ya no queda nadie que compre.", "Der falsche: 3 gegen 8 am Hoch, es ist niemand mehr da, der kauft."],
      ["Juste dessous, 1 240 achats qui ne font rien monter : ils sont absorbés.", "Just below, 1,240 buys that lift nothing: they are absorbed.", "Justo debajo, 1.240 compras que no hacen subir nada: se absorben.", "Direkt darunter 1.240 Käufe, die nichts bewegen: Sie werden absorbiert."],
      ["Sous le niveau, les vendeurs reprennent : delta positif, clôture rouge. C'est le piège.", "Below the level, sellers take over: positive delta, red close. That is the trap.", "Bajo el nivel mandan los vendedores: delta positivo, cierre rojo. Es la trampa.", "Unter dem Level übernehmen die Verkäufer: positives Delta, roter Schluss. Das ist die Falle."],
    ],
    draw(f) {
      const bs = f.split(2, { titles: [["Vrai breakout", "True breakout", "Ruptura real", "Echter Breakout"], ["Faux breakout", "False breakout", "Ruptura falsa", "Falscher Breakout"]], ks: ["u", "d"], height: 300 });
      const A = [[41, 310], [62, 448], [88, 512], [104, 689], [156, 402], [134, 210]];
      const B = [[3, 8], [95, 1240], [112, 880], [88, 720], [310, 95], [468, 72]];
      const P = [23108, 23106, 23104, 23102, 23100, 23098];
      bs.forEach((b, j) => {
        const cw = f.pick(88, 84);
        const rh = (b.h - 62) / 6;
        const x = b.x + f.pick(86, 74);
        const y = b.y + 10;
        footprint(f, x, y, j ? B : A, { cw, rh, size: 14.5, mark: j ? { buy: new Set([1, 2, 3]), sell: new Set([4, 5]) } : { buy: new Set([0, 1, 2, 3]) } });
        P.forEach((p, i) => f.text(x - 12, y + (i + 0.5) * rh + 5, f.nf(p), { anchor: "end", k: "m" }));
        f.step(() => f.line(b.x, y + 4 * rh, b.x + b.w, y + 4 * rh, "g", { dash: "6 5", w: 2 }));
        const X = x + cw * 2 + 12;
        if (j === 0) f.step(() => f.path(`M${X} ${y + 4}h8v${4 * rh - 8}h-8`, "g", { w: 2.2 }).num(X + 24, y + 2 * rh, 1));
        else [[0.5, 2], [1.5, 3], [5, 4]].forEach(([r, n]) => f.step(() => f.num(X + 14, y + r * rh, n)));
        const dl = (j ? B : A).reduce((q, [s, a]) => q + a - s, 0);
        f.step(() => f.text(x + cw, b.y + b.h - 18, `Delta +${f.nf(dl)}`, { anchor: "middle", k: "buy", w: 600, size: 15 }).text(x + cw, b.y + b.h - 1, j ? ["clôture rouge", "red close", "cierre rojo", "roter Schluss"] : ["clôture au-dessus du niveau", "close above the level", "cierre sobre el nivel", "Schluss über dem Level"], { anchor: "middle", k: j ? "d" : "u" }));
      });
    },
  },
  "bk-cvd": { h: [330, 330], alt: ["Le prix casse le plus haut de la veille, le CVD ne suit pas", "Price breaks the prior day's high, CVD does not follow", "El precio rompe el máximo del día anterior y el CVD no acompaña", "Der Preis bricht das Vortageshoch, das CVD folgt nicht"], draw: (f) => regular(f, 33) },
  "bk-gamma": {
    h: [300, 0],
    alt: ["La même cassure en gamma positif, vendue, et en gamma négatif, amplifiée", "The same break in positive gamma, sold, and in negative gamma, amplified", "La misma ruptura en gamma positivo, vendida, y en gamma negativo, amplificada", "Derselbe Bruch bei positivem Gamma, verkauft, und bei negativem, verstärkt"],
    draw(f) {
      const bs = f.split(2, { titles: [["Gamma positif : les dealers vendent la hausse", "Positive gamma: dealers sell the rally", "Gamma positivo: los dealers venden la subida", "Positives Gamma: Dealer verkaufen den Anstieg"], ["Gamma négatif : ils l'achètent", "Negative gamma: they buy it", "Gamma negativo: la compran", "Negatives Gamma: Sie kaufen ihn"]], ks: ["pos", "neg"], height: 190 });
      bs.forEach((b, j) => {
        const s = seq(101, 5).go(107, 4, 1, { cap: 110 }).go(103.6, 4, 1, { cap: 110 }).go(108.8, 4, 0.9, { cap: 110 }).bar(2.4, 0.8, 0.4);
        const x = s.i;
        if (j === 0) s.bar(0.8, 1.2, 0.8).bar(-1.6, 1, 0.5).bar(-2.2, 0.6, 0.6).go(105, 4, 0.9).go(107.5, 3, 0.8);
        else s.bar(2.6, 0.6, 0.4).bar(3, 0.6, 0.4).bar(-1, 0.6, 0.6).bar(3.4, 0.5, 0.4).bar(2.8, 0.7, 0.5).bar(-0.8, 0.6, 0.6).bar(2.6, 0.8, 0.4);
        const c = f.chart(s, { box: b, lo: 98, hi: j ? 129 : 119, right: 1 });
        f.step(() => c.level(110, "g", { w: 2.2 }));
        f.step(() => {
          for (let i = x; i <= s.i; i += 2) {
            const d = j ? 1 : -1;
            const Y = d > 0 ? c.Y(s.lo(i)) + 16 : c.Y(s.hi(i)) - 16;
            f.path(`M${c.X(i) - 5} ${Y + d * 4}h10l-5 ${-d * 9}z`, "g", { fill: "g", w: 1 });
          }
        });
      });
    },
  },

  /* ── Breakout Mastery 2 : les niveaux ── */
  "kl-hours": {
    h: [270, 330],
    alt: ["À quelle heure chaque niveau est visité : Asie, nuit, Londres, veille, zone de valeur (heure de New York)", "When each level tends to be visited: Asia, overnight, London, prior day, value area (New York time)", "A qué hora se visita cada nivel: Asia, noche, Londres, día anterior, área de valor (hora de Nueva York)", "Wann welches Level angelaufen wird: Asien, Overnight, London, Vortag, Value Area (New Yorker Zeit)"],
    draw(f) {
      const R = [
        ["Asia H/L", 2, 5, "b", ["Londres vient les chercher", "London comes for them", "Londres va a por ellos", "London holt sie ab"]],
        ["ONH / ONL", 9.5, 10.5, "g", ["l'open US corrige la nuit", "the US open corrects the night", "la apertura corrige la noche", "die US-Eröffnung korrigiert die Nacht"]],
        ["London H/L", 9.5, 11, "g", ["première cible du Judas US", "first target of the US Judas", "primer objetivo del Judas de EE. UU.", "erstes Ziel des US-Judas"]],
        ["PDH / PDL", 10, 12.5, "u", ["une fois la nuit purgée", "once the night is cleared", "una vez purgada la noche", "sobald die Nacht geräumt ist"]],
        ["VAH · VAL · POC", 10.5, 16, "v", ["toute la séance", "all session long", "toda la sesión", "die ganze Session"]],
      ];
      const x0 = f.pick(130, 6);
      const X = (h) => x0 + ((h - 1.5) / 15) * (f.W - x0 - 6);
      const top = 26;
      const rh = (f.H - top - 4) / R.length;
      [[2, "2:00"], [5, "5:00"], [9.5, "9:30"], [12, "12:00"], [16, "16:00"]].forEach(([h, s]) => f.line(X(h), top - 4, X(h), f.H, "l", { w: 1, dash: h === 9.5 ? "" : "3 6" }).text(X(h), 14, s, { anchor: h === 16 ? "end" : "middle", k: h === 9.5 ? "w" : "q", w: h === 9.5 ? 600 : 500 }));
      R.forEach(([n, a, b, k, s], i) => {
        const y = top + i * rh;
        f.step(() => {
          if (f.wide) {
            f.text(0, y + rh / 2 + 5, n, { k: "w", w: 600 }).rect(X(a), y + rh / 2 - 9, X(b) - X(a), 18, k, { rx: 5, o: 0.9 });
            const right = X(b) + 10 + 200 < f.W;
            f.text(right ? X(b) + 10 : X(a) - 10, y + rh / 2 + 5, s, { anchor: right ? "start" : "end", halo: true });
          } else f.text(6, y + 20, n, { k: "w", w: 600, halo: true }).text(f.W - 6, y + 20, s, { anchor: "end", halo: true, max: 230 }).rect(X(a), y + 28, X(b) - X(a), 14, k, { rx: 4, o: 0.9 });
        });
      });
    },
  },
  "kl-three": {
    h: [320, 300],
    alt: ["Trois bougies au contact d'un plus haut de la veille : approche, contact, verdict", "Three candles at a prior day high: approach, contact, verdict", "Tres velas en el máximo del día anterior: aproximación, contacto, veredicto", "Drei Kerzen am Vortageshoch: Annäherung, Kontakt, Urteil"],
    keys: [
      ["L'approche : comment le prix arrive. Construit, avec des replis tenus, il a de l'essence ; vertical et sans respirer, il est à bout.", "The approach: how price arrives. Built up, with pullbacks held, it has fuel; vertical and breathless, it is spent.", "La aproximación: cómo llega el precio. Construido, con retrocesos que aguantan, tiene gasolina; vertical y sin respirar, está agotado.", "Die Annäherung: wie der Preis ankommt. Aufgebaut, mit gehaltenen Rücksetzern, hat er Sprit; senkrecht und ohne Atem ist er am Ende."],
      ["Le contact : qui gagne au-delà du niveau. Ici 2 contre 6 au sommet, puis 740 achats absorbés.", "The contact: who wins beyond the level. Here 2 against 6 at the top, then 740 buys absorbed.", "El contacto: quién gana más allá del nivel. Aquí, 2 contra 6 en el techo y luego 740 compras absorbidas.", "Der Kontakt: wer jenseits des Levels gewinnt. Hier 2 gegen 6 am Hoch, dann 740 absorbierte Käufe."],
      ["Le verdict : le marché accepte ou rejette. La bougie reclôture dessous : sweep confirmé.", "The verdict: the market accepts or rejects. The candle closes back below: sweep confirmed.", "El veredicto: el mercado acepta o rechaza. La vela vuelve a cerrar debajo: sweep confirmado.", "Das Urteil: Der Markt akzeptiert oder lehnt ab. Die Kerze schließt wieder darunter: Sweep bestätigt."],
    ],
    draw(f) {
      const lv = f.pick(108, 104);
      const w = f.W / 3;
      const u = (f.H - 30) / 26;
      const Y = (p) => lv - (p - 100) * u;
      const candle = (cx, o, h, l, c, bw) => f.add(`<g class="k ${c >= o ? "u" : "d"}" style="--i:${(f.n += 6)}"><path d="M${cx} ${Y(h)}V${Y(l)}"/><rect x="${cx - bw / 2}" y="${Y(Math.max(o, c))}" width="${bw}" height="${Math.abs(Y(o) - Y(c))}" rx="2"/></g>`);
      const bw = f.pick(40, 26);
      candle(w * 0.5, 84, 98.6, 82.6, 97.4, bw);
      const cw = f.pick(62, 44);
      const rh = u * 3.1;
      const cx = w * 1.5;
      f.t = 0.7;
      f.step(() => footprint(f, cx - cw, Y(105.6), [[2, 6], [98, 740], [64, 485], [71, 210], [58, 122]], { cw, rh, size: f.pick(13.5, 12), mark: { buy: new Set([1, 2]) } }), 0.5);
      candle(w * 2.5, 96.8, 104.4, 84.4, 87, bw);
      f.step(() => f.line(0, lv, f.W, lv, "g", { w: 2.2 }).tag(f.pick(6, 4), lv - 16, "PDH", "g"));
      [1, 2, 3].forEach((n) => f.step(() => f.num(w * (n - 0.5), n === 2 ? 14 : n === 3 ? Y(104.4) - 18 : Y(98.6) - 32, n)));
      f.step(() => f.glow(w * 2.5, lv - 10, "d", 30));
    },
  },
  "kl-wear": {
    h: [320, 310],
    alt: ["Trois tests d'une résistance : la défense faiblit de l'un à l'autre, puis le niveau cède", "Three tests of a resistance: the defence weakens each time, then the level gives way", "Tres tests de una resistencia: la defensa se debilita en cada uno y el nivel cede", "Drei Tests eines Widerstands: Die Verteidigung wird jedes Mal schwächer, dann bricht das Level"],
    draw(f) {
      const s = seq(102, 14).go(109.4, 5, 0.9, { cap: 110 });
      const T = [s.i];
      s.go(101.6, 6, 0.9, { cap: 109.6 }).go(109.4, 6, 0.8, { cap: 110 });
      T.push(s.i);
      s.go(104.6, 5, 0.8, { cap: 109.6 }).go(109.5, 5, 0.7, { cap: 110 });
      T.push(s.i);
      s.go(107.4, 3, 0.5, { cap: 109.8 }).go(109.4, 2, 0.4, { cap: 110 }).bar(3, 0.5, 0.3).go(118, 4, 0.9);
      const c = f.chart(s, { n: [0, 34], lo: 98, hi: 124 });
      f.step(() => c.level(110, "g", { w: 2.2 }));
      const V = [3400, 1900, 800];
      T.forEach((i, j) =>
        f.step(() => {
          const h = (V[j] / 3400) * f.pick(62, 54);
          if (i < c.i0) return;
          f.rect(c.X(i) - 11, c.Y(110) - 6 - h, 22, h, "sell", { rx: 3 }).text(c.X(i), c.Y(110) - 12 - h, f.nf(V[j]), { anchor: "middle", k: "w", w: 600, halo: true });
        })
      );
      f.step(() => f.text(2, 16, ["contrats encaissés à chaque test", "contracts absorbed at each test", "contratos encajados en cada test", "absorbierte Kontrakte je Test"], { k: "v", w: 600 }));
      f.step(() => c.glow(s.i - 4, 111, "u", 32));
    },
  },
  "kl-judas": {
    h: [330, 330],
    alt: ["Un Judas au-dessus du plus haut de Londres, puis la descente jusqu'au bas de la nuit", "A Judas above the London high, then the drop to the overnight low", "Un Judas sobre el máximo de Londres y la bajada hasta el mínimo de la noche", "Ein Judas über dem Londoner Hoch, dann der Fall bis zum Overnight-Tief"],
    keys: [
      ["15h34 : le prix dépasse le London High de quatre ticks. Au contact, 3 contre 9 au sommet et 1 240 achats absorbés.", "9:34: price exceeds the London high by four ticks. At contact, 3 against 9 at the top and 1,240 buys absorbed.", "9:34: el precio supera el máximo de Londres en cuatro ticks. En el contacto, 3 contra 9 en el techo y 1.240 compras absorbidas.", "9:34: Der Preis überschreitet das Londoner Hoch um vier Ticks. Beim Kontakt 3 gegen 9 am Hoch und 1.240 absorbierte Käufe."],
      ["15h36 : clôture sous le niveau, le delta bascule. La vente se prend au retour.", "9:36: close below the level, delta flips. The short is taken on the return.", "9:36: cierre bajo el nivel, el delta gira. La venta se toma en el regreso.", "9:36: Schluss unter dem Level, das Delta kippt. Der Short kommt beim Rücklauf."],
      ["17h05 : le bas de la nuit est atteint. La cible était connue avant l'open.", "11:05: the overnight low is reached. The target was known before the open.", "11:05: se alcanza el mínimo de la noche. El objetivo se conocía antes de la apertura.", "11:05: Das Overnight-Tief ist erreicht. Das Ziel stand vor der Eröffnung fest."],
    ],
    draw(f) {
      const s = seq(108, 12).go(109, 4, 0.9, { cap: 113 }).bar(110 - 109, 0.4, 0.5);
      const o = s.i + 1;
      s.bar(1.8, 0.6, 0.4).bar(2.4, 0.5, 0.4).raw(s.p, 116.2, 113.6, 114.6);
      const j = s.i;
      s.bar(-3.2, 0.5, 0.4).bar(1.8, 1, 0.4).bar(-3.4, 0.4, 0.5).go(105, 5, 0.9).go(107, 3, 0.7).go(101, 6, 0.9).raw(s.p, s.p + 0.6, 98, 99.4);
      const e = s.i;
      s.go(101.6, 3, 0.7);
      const c = f.chart(s, { n: [0, 28], lo: 94, hi: 121 });
      f.step(() => c.level(115, "g", { dash: "7 6" }).tag(s.i, 115, "London High", "g", { gap: 16 }));
      f.step(() => f.line(c.X(o - 0.5), 0, c.X(o - 0.5), f.H, "w", { dash: "4 5", o: 0.45, w: 1.4 }).text(c.X(o - 0.5) + 6, f.H - 6, "9:30 NY", { k: "w", halo: true }));
      f.step(() => c.level(99, "v", { dash: "7 6" }).tag(c.i0 + 1, 99, "ONL", "v", { side: -1, gap: 16, dx: 10 }));
      f.step(() => c.glow(j, 115.6, "g", 30).num(j, 116.2, 1, { gap: 16 }));
      f.step(() => c.num(j + 3, s.hi(j + 3), 2, { gap: 14, dx: 18 }));
      f.step(() => c.glow(e, 98.6, "v", 30).num(e, 98, 3, { side: -1, gap: 16 }));
    },
  },
  "kl-trend": {
    h: [330, 330],
    alt: ["Un trend day : le haut de la nuit est traversé, retesté et tenu, puis le plus haut de la veille est dépassé", "A trend day: the overnight high is crossed, retested and held, then the prior day high is passed", "Un trend day: se cruza el máximo de la noche, se retestea y aguanta, y luego se supera el máximo del día anterior", "Ein Trend Day: Das Overnight-Hoch wird durchbrochen, getestet und gehalten, dann das Vortageshoch überschritten"],
    keys: [
      ["15h42 : le haut de la nuit est traversé, quatre imbalances empilées, delta et CVD d'accord.", "9:42: the overnight high is crossed, four stacked imbalances, delta and CVD agree.", "9:42: se cruza el máximo de la noche, cuatro imbalances apilados, delta y CVD de acuerdo.", "9:42: Das Overnight-Hoch wird durchbrochen, vier gestapelte Imbalances, Delta und CVD einig."],
      ["15h47 : retest par au-dessus, les ventes sont absorbées. C'est l'entrée.", "9:47: retest from above, the selling is absorbed. That is the entry.", "9:47: retest desde arriba, las ventas se absorben. Es la entrada.", "9:47: Retest von oben, die Verkäufe werden absorbiert. Das ist der Einstieg."],
      ["16h20 : le plus haut de la veille ne tient pas trois bougies. En trend day, un niveau est une étape.", "10:20: the prior day high does not last three candles. On a trend day, a level is a stage.", "10:20: el máximo del día anterior no dura ni tres velas. En un trend day, un nivel es una etapa.", "10:20: Das Vortageshoch hält keine drei Kerzen. An einem Trend Day ist ein Level nur eine Etappe."],
    ],
    draw(f) {
      const s = seq(99, 8).go(100, 4, 0.8, { cap: 103 }).bar(1.6, 0.5, 0.3).bar(1.8, 0.4, 0.3);
      s.bar(3.2, 0.4, 0.2);
      const x = s.i;
      s.bar(2, 0.6, 0.4).bar(1, 0.8, 0.5).bar(-1.6, 0.5, 0.4).bar(-1.4, 0.4, 0.3).raw(s.p, s.p + 0.5, 103.7, s.p + 0.2);
      const r = s.i;
      s.bar(2.2, 0.4, 0.2).go(113.4, 7, 0.8, { cap: 115 }).bar(2.8, 0.5, 0.3);
      const e = s.i;
      s.go(122, 5, 0.9);
      const c = f.chart(s, { n: [0, 27], lo: 95, hi: 126 });
      f.step(() => c.level(104, "b", { w: 2 }).tag(s.i, 104, "ONH", "b", { side: -1, gap: 16 }));
      f.step(() => c.level(115, "g", { w: 2 }).tag(c.i0 + 1, 115, "PDH", "g", { gap: 16, dx: 10 }));
      f.step(() => c.num(x, s.hi(x), 1, { gap: 16, dx: -14 }));
      f.step(() => c.glow(r, 104, "u", 30).num(r, 103.7, 2, { side: -1, gap: 18 }));
      f.step(() => c.num(e, s.hi(e), 3, { gap: 16, dx: -14 }));
    },
  },

  /* ── Footprint × ICT ── */
  "fi-retests": {
    h: [420, 0],
    alt: ["Le même FVG retesté deux fois : à gauche les ventes s'éteignent, à droite elles accélèrent", "The same FVG retested twice: on the left selling fades, on the right it accelerates", "El mismo FVG retesteado dos veces: a la izquierda las ventas se apagan, a la derecha se aceleran", "Dasselbe FVG zweimal getestet: Links versiegen die Verkäufe, rechts beschleunigen sie"],
    draw(f) {
      const bs = f.split(2, { titles: [["Le défenseur est là", "The defender is there", "El defensor está ahí", "Der Verteidiger ist da"], ["Personne ne défend", "Nobody defends", "Nadie defiende", "Niemand verteidigt"]], ks: ["u", "d"], height: 330 });
      bs.forEach((b, j) => {
        const s = seq(116, 6).go(113, 3, 0.7).bar(-3, 0.4, 0.5).bar(j ? -2.6 : -1.8, 0.4, 0.6);
        if (j === 0) s.raw(s.p, s.p + 0.5, 105.4, s.p - 0.3).bar(2.6, 0.5, 0.3).go(117, 4, 0.7);
        else s.bar(-3, 0.4, 0.6).bar(-3.2, 0.4, 0.6).go(94, 3, 0.7);
        const fh = 122;
        const c = f.chart(s, { box: { x: b.x, y: b.y, w: b.w, h: b.h - fh }, lo: 92, hi: 120, right: 1 });
        f.step(() => c.zone(0, null, 104.6, 109.4, j ? "d" : "u", { mid: "" }).tag(0, 109.4, "FVG", j ? "d" : "u", { gap: -14, anchor: "start", dx: 2 }));
        const D = j ? [[520, 40], [635, 27], [488, 19]] : [[380, 64], [142, 88], [31, 410]];
        const cw = f.pick(66, 64);
        const x = b.x + (b.w - cw * 2) / 2 - f.pick(40, 34);
        const y = b.y + b.h - fh + 26;
        f.text(x + cw - 6, y - 8, SELL, { anchor: "end", k: "v" }).text(x + cw + 6, y - 8, BUY, { k: "buy" });
        f.step(() => footprint(f, x, y, D, { cw, rh: 30, size: 15, poc: false, mark: j ? { sell: new Set([0, 1, 2]) } : { buy: new Set([2]) } }));
        const S = j ? [["il insiste", "it presses on", "insiste", "er drängt"], ["il accélère", "it accelerates", "acelera", "er beschleunigt"], ["il traverse", "it breaks through", "atraviesa", "er bricht durch"]] : [["ils vendent", "they sell", "venden", "sie verkaufen"], ["ils s'éteignent", "they fade", "se apagan", "sie erlahmen"], ["les acheteurs reprennent", "buyers take over", "mandan los compradores", "Käufer übernehmen"]];
        S.forEach((t, i) => f.step(() => f.text(x + cw * 2 + 10, y + i * 30 + 20, t, { k: i === 2 ? (j ? "d" : "u") : "m", max: b.x + b.w - x - cw * 2 - 12 })));
      });
    },
  },
  "fi-defence": {
    h: [330, 330],
    alt: ["La défense d'un order block : les ventes entrent, le mur se recharge, les acheteurs contre-attaquent", "The defence of an order block: selling comes in, the wall refills, buyers counter-attack", "La defensa de un order block: entran las ventas, el muro se recarga, los compradores contraatacan", "Die Verteidigung eines Order Blocks: Verkäufe kommen, die Wand füllt sich nach, Käufer schlagen zurück"],
    keys: [
      ["Le prix entre dans la zone : les ventes dominent, c'est normal.", "Price enters the zone: selling dominates, that is normal.", "El precio entra en la zona: dominan las ventas, es normal.", "Der Preis tritt in die Zone ein: Verkäufe dominieren, das ist normal."],
      ["Le mur encaisse et se recharge : beaucoup d'exécutions, un prix qui ne descend plus.", "The wall takes it and refills: many executions, a price that no longer falls.", "El muro encaja y se recarga: muchas ejecuciones, un precio que ya no baja.", "Die Wand nimmt auf und füllt sich nach: viele Ausführungen, ein Preis, der nicht mehr fällt."],
      ["Des imbalances d'achat au ras de la zone : c'est là qu'on entre, pas avant.", "Buy imbalances right at the zone: this is where you enter, not before.", "Imbalances de compra a ras de la zona: ahí se entra, no antes.", "Kauf-Imbalances direkt an der Zone: Hier steigst du ein, nicht vorher."],
    ],
    draw(f) {
      const s = seq(118, 11).go(115, 4, 0.8).go(108, 5, 0.7).bar(-1.8, 0.4, 0.5);
      const a = s.i;
      s.bar(0.4, 0.5, 1.4).bar(-0.5, 0.6, 1.3).bar(0.3, 0.5, 1.5).bar(-0.2, 0.6, 1.4);
      const m = s.i;
      s.bar(3, 0.5, 0.3).bar(2.6, 0.6, 0.4).go(119, 5, 0.9);
      const split = f.H * 0.76;
      const c = f.chart(s, { box: { x: 0, y: 0, w: f.W, h: split - 8 }, n: [0, 21], lo: 99, hi: 123 });
      const d = s.b.map(([o, , , k], i) => (i === a ? -6 : i > a && i <= m ? [-9, -10, -8, -5][i - a - 1] : i === m + 1 ? 9 : i === m + 2 ? 8 : (k - o) * 1.6));
      c.pane(d, { y: split, h: f.H - split - 2, type: "bars", label: "Delta" });
      f.step(() => c.zone(c.i0, null, 104, 108, "b").tag(c.i0, 104, "OB", "b", { gap: 12, anchor: "start", dx: 4 }));
      f.step(() => c.num(a, s.hi(a), 1, { gap: 16 }));
      f.step(() => f.rect(c.X(a + 0.5), c.Y(104.6), c.X(m + 0.5) - c.X(a + 0.5), 7, "buy", { rx: 3 }).num(c.X((a + 1 + m) / 2), c.Y(104.6) + 22, 2));
      f.step(() => c.glow(m + 1, 108, "u", 32).num(m + 1, s.hi(m + 1), 3, { gap: 16, dx: -12 }));
    },
  },
};

/** Des silhouettes de profil : quatre de front en large, deux par deux en étroit. */
function shapes(f, L, stem = true) {
  const cols = f.pick(4, 2);
  const w = f.W / cols;
  const rows = L.length / cols;
  const h = f.H / rows;
  L.forEach(([n, v, k, s], i) => {
    const x = (i % cols) * w;
    const y = Math.floor(i / cols) * h;
    f.step(() => {
      const x0 = x + w * 0.24;
      f.line(x0 - 2, y + 8, x0 - 2, y + h - 52, "q", { w: stem ? 2 : 5, o: 0.6 });
      profile(f, x0 + 2, y + 8, h - 60, v, w * 0.6, { k, poc: true });
      f.text(x + w / 2, y + h - 28, n, { k: k === "q" ? "m" : k, anchor: "middle", w: 700, size: 16 }).text(x + w / 2, y + h - 9, s, { anchor: "middle", max: w - 8 });
    });
  });
}
