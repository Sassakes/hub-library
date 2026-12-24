// Les figures de PO3 et des leçons de base : le contrat, le risque, la séance, l'expected move.
import { clamp, seq } from "./kit.js";

const pdf = (x) => Math.exp((-x * x) / 2);
const pts = (x0, x1, fn, n = 60) => Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / n, fn(i / n)]);

/** Une journée d'horloge : des plages de couleur sur une ligne d'heures (heure de New York, 18 h → 17 h). */
function clock(f, y, h, spans, marks, { x0 = 0, x1 = f.W, from = 18, hours = 23 } = {}) {
  const X = (t) => x0 + (((t - from + 24) % 24) / hours) * (x1 - x0);
  f.rect(x0, y, x1 - x0, h, "p", { rx: 6 });
  spans.forEach(([a, b, k, label, o = 0.85]) => f.step(() => {
    const w = X(b) - X(a);
    f.rect(X(a), y, w, h, k, { rx: 5, o });
    if (label) f.text(X(a) + w / 2, y + h / 2 + 5, label, { k: "ink", w: 700, anchor: "middle", max: w - 8 });
  }));
  marks.forEach(([t, s, side = 1, k = "m", anchor = "middle"]) => {
    const x = X(t);
    f.line(x, side > 0 ? y + h : y - 6, x, side > 0 ? y + h + 6 : y, k === "m" ? "q" : k, { w: 1.4 });
    f.text(x, side > 0 ? y + h + 20 : y - 11, s, { k, anchor, w: k === "m" ? 500 : 600, size: 12.5 });
  });
  return X;
}

export const BASE = {
  /* ── PO3 / AMD ── */
  "po-candle": {
    h: [340, 350],
    alt: ["Une bougie journalière haussière et la même journée en petites bougies : range, faux départ, expansion", "A bullish daily candle and the same day in small candles: range, false start, expansion", "Una vela diaria alcista y el mismo día en velas pequeñas: rango, salida falsa, expansión", "Eine bullische Tageskerze und derselbe Tag in kleinen Kerzen: Range, Fehlstart, Expansion"],
    draw(f) {
      const s = seq(100, 41).go(101, 3, 0.5, { cap: 102.4, floor: 98.4 }).go(99.4, 4, 0.5, { cap: 102.4, floor: 98.4 }).go(101.2, 4, 0.5, { cap: 102.4, floor: 98.4 }).go(99.6, 3, 0.4, { cap: 102.4, floor: 98.4 });
      const a = s.i;
      s.bar(-2, 0.4, 0.4).bar(-2.4, 0.4, 0.5).raw(s.p, s.p + 0.4, 92.6, 94.6);
      const m = s.i;
      s.bar(2.6, 0.4, 0.3).bar(2.4, 0.5, 0.3).go(109, 6, 0.7).go(107.6, 2, 0.5).go(115, 6, 0.7);
      const x = f.pick(96, 40);
      const c = f.chart(s, { box: { x: f.pick(210, 84), y: 6, w: f.W - f.pick(210, 84), h: f.H - 12 }, lo: 90, hi: 118, right: 1, draw: false });
      const w = f.pick(54, 34);
      f.step(() => f.line(x, c.Y(115.8), x, c.Y(92.6), "u", { w: 2.4 }).rect(x - w / 2, c.Y(115), w, c.Y(100) - c.Y(115), "u", { rx: 3 }), 0.1);
      [[100, "m"], [92.6, "g"], [115, "u"]].forEach(([p, k]) => f.line(x + w / 2 + 4, c.Y(p), c.x + c.w, c.Y(p), k === "m" ? "w" : k, { dash: "3 6", o: 0.4, w: 1.2 }));
      c.candles();
      f.step(() => {
        c.shade(0, a, "b", null, { o: 0.09 }).shade(a + 1, m, "g", null, { o: 0.09 }).shade(m + 1, s.i, "u", null, { o: 0.07 });
        const L = [[0, a, "b", ["Accumulation", "Accumulation", "Acumulación", "Akkumulation"]], [a + 1, m, "g", ["Manipulation", "Manipulation", "Manipulación", "Manipulation"]], [m + 1, s.i, "u", ["Distribution", "Distribution", "Distribución", "Distribution"]]];
        L.forEach(([i0, i1, k, t], j) => f.text(j === 1 ? (c.X(i0) + c.X(i1)) / 2 : c.X(i0 - 0.5) + 8, j === 1 ? c.Y(92.6) + f.pick(24, 22) : 26, t, { k, w: 600, anchor: j === 1 ? "middle" : "start", halo: true }));
      });
      f.step(() => f.text(x, c.Y(92.6) + 20, ["mèche", "wick", "mecha", "Docht"], { k: "g", anchor: "middle", w: 600 }).text(x, c.Y(115.8) - 10, ["corps", "body", "cuerpo", "Körper"], { k: "u", anchor: "middle", w: 600 }));
    },
  },
  "po-clock": {
    h: [190, 330],
    alt: ["Les trois phases sur l'horloge de New York et de Paris", "The three phases on the New York and Paris clocks", "Las tres fases en el reloj de Nueva York y París", "Die drei Phasen auf der New Yorker und Pariser Uhr"],
    draw(f) {
      const A = ["Accumulation", "Accumulation", "Acumulación", "Akkumulation"];
      const M = ["Manipulation", "Manipulation", "Manipulación", "Manipulation"];
      const D = ["Distribution", "Distribution", "Distribución", "Distribution"];
      const ny = [["20:00", 20], ["0:00", 0], ["2:00", 2], ["5:00", 5], ["8:30", 8.5], ["11:00", 11]];
      const pa = ["2:00", "6:00", "8:00", "11:00", "14:30", "17:00"];
      if (f.wide) {
        const X = clock(f, 72, 46, [[20, 0, "b", A], [2, 5, "g", M], [8.5, 11, "u", D]], ny.map(([s, t]) => [t, s, -1]), { from: 19, hours: 17.5, x0: 96 });
        ny.forEach(([, t], i) => f.text(X(t), 140, pa[i], { anchor: "middle", size: 12.5 }));
        f.text(X(9.75), 166, ["ou l'open US à 9:30", "or the US open at 9:30", "o la apertura de EE. UU. a las 9:30", "oder die US-Eröffnung um 9:30"], { k: "u", anchor: "middle" });
        f.text(0, 61, ["New York", "New York", "Nueva York", "New York"], { k: "w", w: 600 }).text(0, 140, ["Paris", "Paris", "París", "Paris"], { k: "w", w: 600 });
        f.text(X(2.1), 34, ["Londres", "London", "Londres", "London"], { k: "g", w: 600 }).text(X(20.1), 34, ["Asie", "Asia", "Asia", "Asien"], { k: "b", w: 600 }).text(X(8.6), 34, "New York", { k: "u", w: 600 });
      } else {
        const R = [["b", A, ["Asie", "Asia", "Asia", "Asien"], "20:00 – 0:00", "2:00 – 6:00"], ["g", M, ["Londres", "London", "Londres", "London"], "2:00 – 5:00", "8:00 – 11:00"], ["u", D, "New York", "8:30 – 11:00", "14:30 – 17:00"]];
        f.text(196, 15, "New York", { k: "m", w: 600, anchor: "middle" }).text(306, 15, ["Paris", "Paris", "París", "Paris"], { k: "m", w: 600, anchor: "middle" });
        R.forEach(([k, n, s, a, b], i) => f.step(() => {
          const y = 30 + i * 98;
          f.rect(0, y, f.W, 84, k, { rx: 10, o: 0.09, s: k, so: 0.6 }).text(14, y + 36, s, { k: "w", w: 700, size: 16 }).text(14, y + 58, n, { k, w: 600, max: 118 });
          f.text(196, y + 48, a, { k: "w", anchor: "middle", w: 600 }).text(306, y + 48, b, { k: "w", anchor: "middle", w: 600 });
        }));
        f.H = 322;
      }
    },
  },
  "po-judas": {
    h: [330, 0],
    alt: ["Un faux départ sous le range, repris aussitôt ; un vrai départ, accepté sous le range", "A false start below the range, reclaimed at once; a real start, accepted below the range", "Una salida falsa bajo el rango, recuperada enseguida; una salida real, aceptada bajo el rango", "Ein Fehlstart unter der Range, sofort zurückgeholt; ein echter Start, unter der Range akzeptiert"],
    draw(f) {
      const bs = f.split(2, { titles: [["Faux départ", "False start", "Salida falsa", "Fehlstart"], ["Vrai départ", "Real start", "Salida real", "Echter Start"]], ks: ["g", "d"], height: 210 });
      bs.forEach((b, j) => {
        const s = seq(103, 9).go(106, 4, 0.7, { cap: 108, floor: 100 }).go(101.4, 4, 0.7, { cap: 108, floor: 100 }).go(105.6, 4, 0.7, { cap: 108, floor: 100 }).go(101.4, 3, 0.6, { cap: 108, floor: 100 });
        const a = s.i;
        if (j === 0) s.bar(-3, 0.3, 0.4).raw(s.p, s.p + 0.3, 94.2, 97.6).bar(4, 0.3, 0.2).bar(3.4, 0.5, 0.3).go(113, 6, 0.8);
        else s.bar(-3.2, 0.3, 0.3).bar(-3, 0.3, 0.4).go(97.6, 3, 0.5, { cap: 99.6 }).raw(98, 99.9, 97.2, 97.4).go(86, 6, 0.8);
        const c = f.chart(s, { box: b, lo: j ? 82 : 88, hi: j ? 113 : 119, right: 1, draw: false });
        c.zone(0, a, 100, 108, "b", { o: 0.12 });
        c.candles();
        f.step(() => c.level(100, "g", { dash: "7 6" }).stops(1, a, 100, -1, "g", 20));
        if (j === 0) {
          f.step(() => c.glow(a + 2, 95, "g", 32));
          f.step(() => f.text(c.X(a + 2.4), c.Y(94.2) + 24, ["mèche, puis retour dans le range", "a wick, then back in the range", "mecha y vuelta al rango", "Docht, dann zurück in die Range"], { k: "g", w: 600, anchor: f.pick("middle", "middle"), halo: true, max: f.pick(230, 210) }));
        } else {
          f.step(() => c.glow(a + 6, 99.4, "d", 32));
          f.step(() => f.text(c.X(a + 6.8), c.Y(100) - 12, ["le retour est vendu", "the return is sold", "el regreso se vende", "der Rücklauf wird verkauft"], { k: "d", w: 600, halo: true, anchor: "middle", max: 190 }));
        }
      });
    },
  },
  "po-entry": {
    h: [360, 350],
    alt: ["Le trade complet : range, sweep, changement de structure, retest du gap, cible en face", "The full trade: range, sweep, structure shift, gap retest, target on the other side", "El trade completo: rango, sweep, cambio de estructura, retest del gap, objetivo enfrente", "Der komplette Trade: Range, Sweep, Strukturwechsel, Gap-Retest, Ziel gegenüber"],
    keys: [
      ["Le range de l'Asie : ses deux bords sont tes deux pools. Tu ne trades rien dedans.", "The Asia range: its two edges are your two pools. You trade nothing inside.", "El rango de Asia: sus dos bordes son tus dos pools. No operas nada dentro.", "Die Asien-Range: Ihre beiden Ränder sind deine beiden Pools. Innerhalb handelst du nichts."],
      ["Londres balaie un seul côté, puis revient. Pas encore d'entrée.", "London sweeps one side only, then comes back. No entry yet.", "Londres barre un solo lado y vuelve. Todavía sin entrada.", "London sweept nur eine Seite und kommt zurück. Noch kein Einstieg."],
      ["Clôture au-dessus du dernier sommet interne : la structure a changé de sens.", "Close above the last internal high: structure has changed direction.", "Cierre por encima del último máximo interno: la estructura ha cambiado de sentido.", "Schluss über dem letzten internen Hoch: Die Struktur hat gedreht."],
      ["Retour dans le gap laissé par le mouvement : c'est l'entrée. Stop sous le sweep, cible en face.", "Return into the gap left by the move: that is the entry. Stop below the sweep, target on the other side.", "Regreso al gap que dejó el movimiento: es la entrada. Stop bajo el sweep, objetivo enfrente.", "Rücklauf in das Gap der Bewegung: Das ist der Einstieg. Stop unter dem Sweep, Ziel gegenüber."],
    ],
    draw(f) {
      const s = seq(103, 9).go(106.4, 4, 0.7, { cap: 108, floor: 100 }).go(101.4, 4, 0.7, { cap: 108, floor: 100 }).go(106, 4, 0.7, { cap: 108, floor: 100 }).go(102.4, 3, 0.6, { cap: 108, floor: 100 });
      const a = s.i;
      s.bar(1, 0.5, 0.4).bar(-2.6, 0.4, 0.4).bar(-2.8, 0.3, 0.4).raw(s.p, s.p + 0.3, 94.4, 97.4);
      const w = s.i;
      const top = s.hi(a + 1);
      s.bar(2.2, 0.3, 0.3).bar(4.6, 0.3, 0.2);
      const x = s.i;
      const [g0, g1] = [s.hi(x - 1), 102.2];
      s.bar(1.6, 0.5, 0.2).bar(-1, 0.5, 0.4).raw(s.p, s.p + 0.3, 101.2, 103);
      const r = s.i;
      s.bar(2, 0.4, 0.3).go(108.6, 4, 0.7).bar(1.4, 0.6, 0.4);
      const c = f.chart(s, { n: [0, 25], lo: 89, hi: 115, right: 3, draw: false });
      c.zone(null, Math.max(c.i0 + 2, a), 100, 108, "b", { o: 0.1 });
      c.candles();
      f.step(() => c.num(Math.max(c.i0 + 1, 4), 108, 1, { gap: 16 }).level(108, "u", { dash: "7 6", from: Math.max(c.i0, 0) }).tag(s.i, 108, ["cible", "target", "objetivo", "Ziel"], "u", { gap: -18, dx: 20 }));
      f.step(() => c.stops(Math.max(c.i0, 1), a, 100, -1, "g", 18).glow(w, 95.4, "g", 30).num(w, 94.4, 2, { side: -1, gap: 17 }));
      f.step(() => f.line(c.X(a + 1), c.Y(top), c.X(x + 0.6), c.Y(top), "v", { w: 1.8, dash: "5 5" }).num(c.X(x) - 2, c.Y(top) - 18, 3));
      f.step(() => c.zone(x + 0.42, r + 1.2, Math.min(g0, g1), Math.max(g0, 102.8), "v", { o: 0.26 }).glow(r, 101.8, "u", 26).num(r, 101.2, 4, { side: -1, gap: 24 }));
      f.step(() => f.line(c.X(r), c.Y(93.4), c.X(r + 5.4), c.Y(93.4), "d", { w: 2.2 }).tag(c.X(r + 5.4) + 4, c.Y(93.4), "Stop", "d"));
    },
  },
  "po-fail": {
    h: [320, 0],
    alt: ["Deux journées sans PO3 : une tendance qui ne revient jamais, un range balayé des deux côtés", "Two days without PO3: a trend that never comes back, a range swept on both sides", "Dos días sin PO3: una tendencia que nunca vuelve, un rango barrido por ambos lados", "Zwei Tage ohne PO3: ein Trend, der nie zurückkommt, eine beidseitig gesweepte Range"],
    draw(f) {
      const bs = f.split(2, { titles: [["Tendance dès la nuit", "Trend from the night", "Tendencia desde la noche", "Trend schon in der Nacht"], ["Les deux côtés balayés", "Both sides swept", "Los dos lados barridos", "Beide Seiten gesweept"]], ks: ["u", "m"], height: 200 });
      bs.forEach((b, j) => {
        const s = seq(j ? 104 : 98, 12);
        if (j === 0) s.go(99.4, 5, 0.5).go(104, 7, 0.6).go(103.2, 3, 0.4).go(109, 7, 0.6).go(108.2, 2, 0.4).go(114, 6, 0.6);
        else s.go(107, 4, 0.6, { cap: 108, floor: 100 }).go(101.4, 5, 0.6, { cap: 108, floor: 100 }).raw(101.4, 101.8, 97, 101.2).go(106.4, 4, 0.7).raw(106.6, 111, 106, 107).go(102, 4, 0.7).raw(101.8, 102.4, 96.4, 101.6).go(104.6, 4, 0.7);
        const c = f.chart(s, { box: b, lo: j ? 92 : 94, hi: j ? 115 : 118, right: 1, draw: false });
        if (j) c.zone(null, null, 100, 108, "b", { o: 0.1 });
        else c.zone(0, 5, 97, 101, "b", { o: 0.14 });
        c.candles();
        f.step(() => f.text(b.x + b.w - 4, b.y + b.h - 8, j ? ["aucune direction à suivre", "no direction to follow", "ninguna dirección que seguir", "keine Richtung, der man folgen kann"] : ["pas de sweep, pas de retour", "no sweep, no return", "sin sweep, sin regreso", "kein Sweep, kein Rücklauf"], { anchor: "end", halo: true, k: "w", w: 600, max: b.w - 8 }));
        if (j) f.step(() => [[9, 97, -1], [14, 111, 1], [19, 96.4, -1]].forEach(([i, p]) => c.glow(i, p, "g", 24)));
      });
    },
  },

  /* ── Le contrat ── */
  "fx-size": {
    h: [262, 262],
    alt: ["La taille d'un contrat NQ, MNQ et NNQ : dix fois moins à chaque marche", "The size of an NQ, MNQ and NNQ contract: ten times less at each step", "El tamaño de un contrato NQ, MNQ y NNQ: diez veces menos en cada escalón", "Die Größe von NQ, MNQ und NNQ: auf jeder Stufe zehnmal kleiner"],
    draw(f) {
      const S = [["NQ", 1, "b", 500000, "20 $"], ["MNQ", 0.1, "v", 50000, "2 $"], ["NNQ", 0.01, "g", 5000, "0.20 $"]];
      const m = f.pick(180, 142);
      const base = f.pick(198, 190);
      const X = f.pick([150, 440, 690], [74, 206, 308]);
      const P = ["le point", "a point", "el punto", "pro Punkt"];
      S.forEach(([n, a, k, v, p], i) => f.step(() => {
        const w = m * Math.sqrt(a);
        f.rect(X[i] - w / 2, base - w, w, w, k, { rx: i === 2 ? 3 : 8, o: 0.8 });
        const y = base - w - 12;
        if (i === 0) f.text(X[i], base - w / 2 - 4, n, { k: "ink", w: 700, size: 22, anchor: "middle" }).text(X[i], base - w / 2 + 18, `${f.nf(v)} $`, { k: "ink", w: 600, size: 14, anchor: "middle" });
        else f.text(X[i], y - 18, n, { k: "w", w: 700, size: f.pick(18, 15), anchor: "middle" }).text(X[i], y, `${f.nf(v)} $`, { anchor: "middle" });
        f.text(X[i], base + 22, `${f.lang === 0 || f.lang === 2 ? p.replace(".", ",") : f.lang === 1 ? `$${p.replace(" $", "")}` : p.replace(".", ",")} ${P[f.lang]}`, { k: "w", w: 600, anchor: "middle", size: f.pick(14, 12.5) });
      }));
      f.text(f.W / 2, f.H - 4, ["valeur du contrat avec NQ à 25 000", "contract value with NQ at 25,000", "valor del contrato con NQ en 25.000", "Kontraktwert bei NQ auf 25.000"], { anchor: "middle", size: 12.5 });
    },
  },
  "fx-day": {
    h: [250, 330],
    alt: ["Vingt-trois heures de cotation : l'activité monte avec Londres et culmine à l'ouverture de New York", "Twenty-three hours of trading: activity rises with London and peaks at the New York open", "Veintitrés horas de negociación: la actividad sube con Londres y culmina en la apertura de Nueva York", "Dreiundzwanzig Handelsstunden: Die Aktivität steigt mit London und gipfelt zur New Yorker Eröffnung"],
    draw(f) {
      const top = 30;
      const y1 = f.pick(168, 214);
      const n = 46; // des demi-heures, 18 h → 17 h
      const x0 = f.pick(96, 42);
      const W = f.W - x0;
      const act = (t) => 0.07 + 0.1 * pdf((t - 20.5 - (t < 12 ? -24 : 0)) / 1.6) + 0.26 * pdf((t - 3.6) / 1.5) + 0.16 * pdf((t - 8.6) / 0.5) + 0.86 * pdf((t - 9.9) / 0.8) + 0.4 * pdf((t - 11.6) / 1.3) + 0.24 * pdf((t - 13.6) / 1.4) + 0.62 * pdf((t - 15.7) / 0.5);
      const w = W / n;
      for (let i = 0; i < n; i++) {
        const t = (18 + i / 2 + 0.25) % 24;
        const v = clamp(act(t)) * (t > 16 && t < 17.1 ? 0.35 : 1);
        const k = t >= 9.5 && t < 16 ? "u" : t >= 2 && t < 5 ? "g" : t >= 20 || t < 0.01 ? "b" : "q";
        f.step(() => f.rect(x0 + i * w + 1, y1 - v * (y1 - top), w - 2, v * (y1 - top), k, { rx: 1.5, o: k === "q" ? 0.6 : 0.9 }), 0.016);
      }
      const X = (t) => x0 + (((t - 18 + 24) % 24) / 23) * W;
      f.line(x0, y1, f.W, y1, "l", { w: 1 });
      const M = f.pick([[18, "18:00", "0:00"], [20, "20:00", "2:00"], [2, "2:00", "8:00"], [5, "5:00", "11:00"], [8.5, "8:30", "14:30", "end"], [9.5, "9:30", "15:30", "start"], [12, "12:00", "18:00"], [16, "16:00", "22:00"]], [[18, "18:00", "0:00", "start"], [2, "2:00", "8:00"], [9.5, "9:30", "15:30"], [16, "16:00", "22:00", "end"]]);
      f.text(0, y1 + 22, f.pick(["New York", "New York", "Nueva York", "New York"][f.lang], "NY"), { k: "w", w: 600, size: 12.5 }).text(0, y1 + 44, ["Paris", "Paris", "París", "Paris"], { k: "w", w: 600, size: 12.5 });
      M.forEach(([t, a, b, an = "middle"]) => f.line(X(t), y1, X(t), y1 + 6, "q", { w: 1.3 }).text(X(t), y1 + 22, a, { anchor: an, size: 12, k: t === 9.5 ? "u" : "m", w: t === 9.5 ? 700 : 500 }).text(X(t), y1 + 44, b, { anchor: an, size: 12, k: t === 9.5 ? "u" : "m", w: t === 9.5 ? 700 : 500 }));
      f.step(() => f.text(X(22), y1 - (y1 - top) * 0.28, ["Asie", "Asia", "Asia", "Asien"], { k: "b", w: 600, anchor: "middle" }).text(X(3.5), y1 - (y1 - top) * 0.44, ["Londres", "London", "Londres", "London"], { k: "g", w: 600, anchor: "middle" }).text(X(f.pick(12.8, 13.3)), y1 - (y1 - top) * f.pick(0.74, 0.8), ["New York", "New York", "Nueva York", "New York"], { k: "u", w: 600, anchor: "middle" }));
      f.H = y1 + 52;
    },
  },
  "fx-roll": {
    h: [270, 290],
    alt: ["Le volume quitte le contrat de décembre pour celui de mars en quelques séances", "Volume leaves the December contract for March within a few sessions", "El volumen pasa del contrato de diciembre al de marzo en pocas sesiones", "Das Volumen wandert innerhalb weniger Sessions vom Dezember- zum März-Kontrakt"],
    draw(f) {
      const A = [100, 98, 96, 90, 70, 38, 18, 9, 5, 3];
      const B = [2, 3, 5, 10, 32, 64, 84, 93, 97, 99];
      const y1 = f.H - 34;
      const w = f.W / A.length;
      const Y = (v) => y1 - (v / 100) * (y1 - 46);
      f.line(0, y1, f.W, y1, "l", { w: 1 });
      A.forEach((v, i) => f.step(() => f.rect(i * w + w * 0.14, Y(v), w * 0.34, y1 - Y(v), "q", { rx: 3, o: 0.75 }).rect(i * w + w * 0.52, Y(B[i]), w * 0.34, y1 - Y(B[i]), "b", { rx: 3, o: 0.92 }), 0.06));
      f.text(0, 18, ["Décembre", "December", "Diciembre", "Dezember"], { k: "m", w: 600, size: 14 }).text(f.pick(100, 96), 18, ["Mars", "March", "Marzo", "März"], { k: "b", w: 600, size: 14 });
      const x = 4.52 * w + w * 0.4;
      f.step(() => f.line(x, 30, x, y1, "g", { dash: "5 5" }).tag(x, 34, "Roll", "g", { anchor: "middle" }));
      f.text(0, f.H - 10, ["une semaine avant", "a week before", "una semana antes", "eine Woche vorher"]).text(f.W, f.H - 10, ["échéance", "expiry", "vencimiento", "Verfall"], { anchor: "end", k: "w", w: 600 });
    },
  },

  /* ── Le risque ── */
  "rk-recover": {
    h: [270, 300],
    alt: ["Ce qu'il faut regagner après une perte de 10, 20, 30, 40 ou 50 %", "What you must make back after a 10, 20, 30, 40 or 50% loss", "Lo que hay que recuperar tras una pérdida del 10, 20, 30, 40 o 50 %", "Was nach einem Verlust von 10, 20, 30, 40 oder 50 % aufzuholen ist"],
    draw(f) {
      const L = [[10, 11], [20, 25], [30, 43], [40, 67], [50, 100]];
      const mid = f.pick(78, 92);
      const y1 = f.H - 10;
      const u = (y1 - 60 - 40) / 150;
      const z = 44 + 100 * u;
      const w = f.W / 5;
      f.line(0, z, f.W, z, "l", { w: 1.4 });
      L.forEach(([a, b], i) => f.step(() => {
        const x = i * w + w * 0.2;
        const pc = f.lang === 1 ? "%" : "\u00a0%";
        f.rect(x, z + 1, w * 0.6, a * u * 1.2, "d", { rx: 4, o: 0.85 }).text(x + w * 0.3, z + a * u * 1.2 + 18, `−${a}${pc}`, { k: "d", w: 700, anchor: "middle" });
        f.rect(x, z - b * u, w * 0.6, b * u - 1, "u", { rx: 4, o: 0.85 }).text(x + w * 0.3, z - b * u - 9, `+${b}${pc}`, { k: "u", w: 700, anchor: "middle" });
      }));
      f.text(0, 16, ["à regagner pour revenir à zéro", "to make back to break even", "que recuperar para volver a cero", "nötig, um wieder bei null zu sein"], { k: "u", w: 600, max: f.pick(500, 280) });
      f.H = Math.max(f.H - mid + mid, z + 50 * u * 1.2 + 28);
    },
  },
  "rk-stop": {
    h: [330, 0],
    alt: ["Un stop collé à l'entrée, pris par le bruit ; un stop sous la structure, avec une taille plus petite", "A stop glued to the entry, taken by noise; a stop below structure, with a smaller size", "Un stop pegado a la entrada, barrido por el ruido; un stop bajo la estructura, con menos tamaño", "Ein Stop dicht am Einstieg, vom Rauschen geholt; ein Stop unter der Struktur mit kleinerer Größe"],
    draw(f) {
      const bs = f.split(2, { titles: [["Stop serré, taille gonflée", "Tight stop, inflated size", "Stop ajustado, tamaño inflado", "Enger Stop, aufgeblähte Größe"], ["Stop sous la structure", "Stop below structure", "Stop bajo la estructura", "Stop unter der Struktur"]], ks: ["d", "u"], height: 210 });
      bs.forEach((b, j) => {
        const s = seq(112, 17).go(105, 4, 0.8).raw(s0(), 104.8, 99.6, 103).go(107, 3, 0.7).go(104.8, 2, 0.5);
        const e = s.i;
        s.raw(s.p, s.p + 0.6, 102.2, 104).raw(104, 105, 101.6, 104.4).go(115, 8, 0.8);
        const c = f.chart(s, { box: b, lo: 92, hi: 119, right: 1 });
        const st = j ? 98.4 : 103;
        f.step(() => c.level(104.8, "w", { from: e, dash: "5 5", o: 0.8 }).level(st, "d", { from: e - 1, w: 2.2 }));
        f.step(() => f.text(b.x + b.w - 2, c.Y(st) + 17, j ? ["22 pts · 4 MNQ", "22 pts · 4 MNQ", "22 pts · 4 MNQ", "22 Pkt. · 4 MNQ"] : ["6 pts · 16 MNQ", "6 pts · 16 MNQ", "6 pts · 16 MNQ", "6 Pkt. · 16 MNQ"], { k: "d", w: 600, anchor: "end", halo: true }));
        f.step(() => (j ? c.glow(4, 100, "u", 28) : c.glow(e + 1, 102.6, "d", 28)));
        f.step(() => f.text(b.x + 4, b.y + b.h - 6, j ? ["le bruit ne l'atteint pas", "noise doesn't reach it", "el ruido no lo alcanza", "das Rauschen erreicht ihn nicht"] : ["sorti, puis le prix part sans toi", "stopped out, then price goes without you", "fuera, y el precio se va sin ti", "ausgestoppt, dann läuft der Preis ohne dich"], { k: "w", w: 600, halo: true, max: b.w - 8 }));
      });
      function s0() {
        return 105;
      }
    },
  },
  "rk-even": {
    h: [290, 290],
    alt: ["Le taux de réussite qu'il faut pour être à l'équilibre selon le rapport gain sur risque", "The win rate needed to break even by reward-to-risk ratio", "El porcentaje de aciertos necesario para quedar a cero según la relación beneficio-riesgo", "Die Trefferquote für den Break-even je nach Chance-Risiko-Verhältnis"],
    draw(f) {
      const [x0, x1, y0, y1] = [f.pick(48, 40), f.W - 10, 20, f.H - 40];
      const X = (r) => x0 + ((r - 0.5) / 3.5) * (x1 - x0);
      const Y = (p) => y1 - ((p - 10) / 65) * (y1 - y0);
      const pc = f.lang === 1 ? "%" : "\u00a0%";
      [25, 50, 75].forEach((p) => f.line(x0, Y(p), x1, Y(p), "l", { w: 1 }).text(x0 - 8, Y(p) + 4, `${p}${pc}`, { anchor: "end", k: "q", size: 12 }));
      const c = pts(x0, x1, (t) => Y(100 / (1.5 + t * 3.5)));
      f.step(() => f.path(`M${c.map((p) => p.map((v) => Math.round(v * 10) / 10).join(" ")).join("L")}L${x1} ${y0}L${x0} ${y0}Z`, "none", { fill: "u", w: 0 }).out.splice(-1, 1, `<path class="f-u" fill-opacity=".08" d="M${c.map((p) => p.map((v) => Math.round(v * 10) / 10).join(" ")).join("L")}L${x1} ${y0}L${x0} ${y0}Z"/>`));
      f.step(() => f.curve(c, "g", { w: 3 }));
      [[1, 50], [2, 33], [3, 25]].forEach(([r, p]) => f.step(() => f.dot(X(r), Y(100 / (1 + r)), "w", 5).text(X(r) + 9, Y(100 / (1 + r)) - 9, `${r}:1 → ${p}${pc}`, { k: "w", w: 600, halo: true })));
      f.step(() => f.text(x1 - 6, y0 + 22, ["au-dessus : tu gagnes, avant frais", "above: you win, before fees", "por encima: ganas, antes de comisiones", "darüber: Gewinn, vor Gebühren"], { k: "u", w: 600, anchor: "end", max: f.pick(400, 250) }).text(x0 + 8, y1 - 10, ["en dessous : tu perds", "below: you lose", "por debajo: pierdes", "darunter: Verlust"], { k: "d", w: 600 }));
      f.text((x0 + x1) / 2, f.H - 8, ["gain moyen pour 1 de risque", "average win for 1 of risk", "ganancia media por 1 de riesgo", "Durchschnittsgewinn je 1 Risiko"], { anchor: "middle" });
    },
  },
  "rk-streak": {
    h: [200, 330],
    alt: ["Cent trades tirés à pile ou face : une série de sept pertes au milieu", "A hundred coin-flip trades: a run of seven losses in the middle", "Cien trades a cara o cruz: una racha de siete pérdidas en medio", "Hundert Münzwurf-Trades: eine Serie von sieben Verlusten mittendrin"],
    draw(f) {
      // un tirage fixe : 50 gagnants, 50 perdants, et sa plus longue série
      const S = "1011001101001110010110100110010110110001011010010110000000101101110100110101100111010011010110010111";
      const cols = f.pick(25, 10);
      const w = f.W / cols;
      const rh = f.pick(40, 31);
      const r = f.pick(8.5, 7.5);
      const m = /0{6,}/.exec(S);
      [...S].forEach((v, i) => {
        const hot = i >= m.index && i < m.index + m[0].length;
        const x = ((i % cols) + 0.5) * w;
        const y = 18 + Math.floor(i / cols) * rh;
        f.step(() => {
          if (hot) f.add(`<circle cx="${x}" cy="${y}" r="${r + 5}" class="f-d" fill-opacity=".25"/>`);
          f.add(`<circle cx="${Math.round(x * 10) / 10}" cy="${y}" r="${r}" class="f-${v === "1" ? "u" : "d"}" fill-opacity="${v === "1" ? 0.75 : hot ? 1 : 0.6}"/>`);
        }, 0.008);
      });
      f.H = 18 + (100 / cols) * rh + 8;
      f.step(() => f.text(f.W / 2, f.H - 4, [`${m[0].length} pertes d'affilée, sans que la méthode ait changé`, `${m[0].length} losses in a row, with no change in method`, `${m[0].length} pérdidas seguidas, sin que el método haya cambiado`, `${m[0].length} Verluste in Folge, ohne dass sich die Methode geändert hat`], { k: "d", w: 600, anchor: "middle", max: f.W - 6 }));
    },
  },

  /* ── Préparer sa séance ── */
  "pr-clock": {
    h: [160, 400],
    alt: ["Une heure de préparation avant l'ouverture : calendrier, niveaux, régime, scénarios, dernier contrôle", "One hour of preparation before the open: calendar, levels, regime, scenarios, final check", "Una hora de preparación antes de la apertura: calendario, niveles, régimen, escenarios, último control", "Eine Stunde Vorbereitung vor der Eröffnung: Kalender, Level, Regime, Szenarien, letzter Check"],
    draw(f) {
      const T = f.lang === 0 ? ["14:30", "14:40", "14:55", "15:05", "15:25", "15:30"] : ["8:30", "8:40", "8:55", "9:05", "9:25", "9:30"];
      const L = [
        [["Calendrier", "Calendar", "Calendario", "Kalender"], ["quelle annonce, à quelle heure", "which release, at what time", "qué dato, a qué hora", "welche Zahl, um wie viel Uhr"], "b"],
        [["Niveaux", "Levels", "Niveles", "Level"], ["veille, nuit, Asie, Londres", "prior day, night, Asia, London", "día anterior, noche, Asia, Londres", "Vortag, Nacht, Asien, London"], "g"],
        [["Régime", "Regime", "Régimen", "Regime"], ["flip, volatilité, expected move", "flip, volatility, expected move", "flip, volatilidad, expected move", "Flip, Volatilität, Expected Move"], "v"],
        [["Scénarios", "Scenarios", "Escenarios", "Szenarien"], ["deux chemins, une invalidation", "two paths, one invalidation", "dos caminos, una invalidación", "zwei Wege, eine Invalidierung"], "u"],
        [["Contrôle", "Final check", "Control", "Check"], ["les niveaux du jour sont sortis", "today's levels are out", "ya están los niveles del día", "die Level des Tages sind da"], "g"],
        ["Open", ["tu exécutes, tu n'analyses plus", "you execute, no more analysis", "ejecutas, ya no analizas", "ausführen, nicht mehr analysieren"], "w"],
      ];
      if (f.wide) {
        const w = f.W / 6;
        f.line(w / 2, 54, f.W - w / 2, 54, "l", { w: 2 });
        L.forEach(([t, s, k], i) => f.step(() => {
          const x = (i + 0.5) * w;
          f.dot(x, 54, k, 7).text(x, 30, T[i], { k: "w", w: 700, anchor: "middle", size: 15 }).text(x, 92, t, { k, w: 700, anchor: "middle", size: 14.5, max: w - 8 });
          f.para(x, 114, s, { anchor: "middle", max: w - 18, size: 13 });
        }));
      } else {
        f.H = 6 * 62;
        f.line(66, 24, 66, 5 * 62 + 24, "l", { w: 2 });
        L.forEach(([t, s, k], i) => f.step(() => {
          const y = i * 62 + 24;
          f.dot(66, y, k, 7).text(50, y + 5, T[i], { k: "w", w: 700, anchor: "end", size: 14 }).text(86, y + 1, t, { k, w: 700, size: 15 }).text(86, y + 21, s, { max: 270 });
        }));
      }
    },
  },
  "pr-map": {
    h: [360, 360],
    alt: ["La carte du matin : la journée d'hier et la nuit, avec leurs extrêmes", "The morning map: yesterday and the night, with their extremes", "El mapa de la mañana: el día anterior y la noche, con sus extremos", "Die Karte am Morgen: der Vortag und die Nacht mit ihren Extremen"],
    draw(f) {
      const s = seq(100, 23).go(108, 5, 1).go(104, 4, 0.9).go(113.4, 7, 1, { cap: 114.6 }).go(109, 4, 0.9);
      const d = s.i;
      s.go(107, 4, 0.5).go(110.6, 4, 0.5).go(105.4, 5, 0.6, { floor: 104.6 }).go(109.4, 5, 0.6);
      const n = f.pick(0, 26);
      const c = f.chart(s, { n: [0, n], lo: 95, hi: 119, right: f.pick(7, 8.5), draw: false });
      c.shade(c.i0, d, "m", ["Hier", "Yesterday", "Ayer", "Gestern"], { o: 0.05 }).shade(d + 1, s.i, "b", ["Nuit", "Night", "Noche", "Nacht"], { o: 0.09 });
      c.candles();
      const hi = (a, b) => Math.max(...s.b.slice(a, b + 1).map((q) => q[1]));
      const lo = (a, b) => Math.min(...s.b.slice(a, b + 1).map((q) => q[2]));
      const Lx = [[hi(0, d), "g", "PDH", 0], [hi(d + 1, s.i), "b", "ONH", 0], [s.b[d][3], "m", "PDC", 0], [lo(d + 1, s.i), "b", "ONL", 0], [lo(0, d), "g", "PDL", 0]];
      Lx.forEach(([p, k, t]) => f.step(() => {
        const from = c.i0;
        c.level(p, k === "m" ? "w" : k, { from: t[0] === "O" ? d + 1 : from, dash: "6 5", o: k === "m" ? 0.5 : 1 });
        f.tag(f.W - 2, c.Y(p), t, k === "m" ? "w" : k, { anchor: "end" });
      }));
      f.step(() => c.dot(s.i, s.p, "w", 5));
    },
  },
  "pr-scen": {
    h: [340, 340],
    alt: ["Deux chemins écrits autour de la même zone : acceptée ou rejetée", "Two paths written around the same zone: accepted or rejected", "Dos caminos escritos alrededor de la misma zona: aceptada o rechazada", "Zwei Wege rund um dieselbe Zone: akzeptiert oder abgewiesen"],
    keys: [
      ["Acceptée : deux clôtures M5 au-dessus, puis un retour acheté. J'achète le retour, cible la zone suivante.", "Accepted: two M5 closes above, then a return that gets bought. I buy the return, target the next zone.", "Aceptada: dos cierres M5 por encima y un regreso comprado. Compro el regreso, objetivo la zona siguiente.", "Akzeptiert: zwei M5-Schlüsse darüber, dann ein gekaufter Rücklauf. Ich kaufe den Rücklauf, Ziel ist die nächste Zone."],
      ["Rejetée : dépassement, puis clôture dessous avec absorption. Je vends le retour, cible le milieu du range.", "Rejected: overshoot, then a close below with absorption. I sell the return, target the middle of the range.", "Rechazada: exceso y cierre por debajo con absorption. Vendo el regreso, objetivo la mitad del rango.", "Abgewiesen: Überschießen, dann ein Schluss darunter mit Absorption. Ich verkaufe den Rücklauf, Ziel ist die Mitte der Range."],
      ["Ni l'un ni l'autre : je ne fais rien.", "Neither: I do nothing.", "Ni lo uno ni lo otro: no hago nada.", "Weder noch: Ich tue nichts."],
    ],
    draw(f) {
      const s = seq(100, 19).go(103, 6, 0.8, { cap: 105 }).go(101, 4, 0.7).go(106.4, 6, 0.7, { cap: 107.4 });
      const c = f.chart(s, { n: [0, 12], lo: 92, hi: 122, right: f.pick(20, 16), draw: false });
      c.zone(null, null, 107.4, 110, "g", { o: 0.16 });
      c.candles();
      const x = s.i;
      const E = f.pick(17, 13.5);
      const P = (L) => L.map(([q, p]) => [c.X(x + 0.7 + q * E), c.Y(p)]);
      f.step(() => f.curve(P([[0, 107], [0.2, 111], [0.36, 112.4], [0.54, 110.4], [0.78, 115], [1, 119]]), "u", { w: 3 }).num(c.X(x + 0.7 + E) - 4, c.Y(119) - 16, 1));
      f.step(() => f.curve(P([[0, 107], [0.16, 110.8], [0.3, 107], [0.46, 105.6], [0.6, 107], [0.8, 101], [1, 96.4]]), "d", { w: 3 }).num(c.X(x + 0.7 + E) - 4, c.Y(96.4) + 18, 2));
      f.step(() => f.num(c.X(x + 0.7 + E) - 4, c.Y(107.6), 3).line(c.X(x + 1 + E * 0.62), c.Y(107.6), c.X(x + 0.7 + E) - 18, c.Y(107.6), "m", { dash: "3 6", w: 2 }));
      f.tag(c.x + 4, c.Y(108.7), ["la zone", "the zone", "la zona", "die Zone"], "g");
      f.step(() => c.dot(x, s.p, "w", 5));
    },
  },

  /* ── L'expected move ── */
  "em-straddle": {
    h: [310, 310],
    alt: ["Le gain d'un straddle à l'échéance : il ne gagne que si le prix sort des deux bornes", "A straddle's payoff at expiry: it only wins if price leaves the two bounds", "El resultado de un straddle al vencimiento: solo gana si el precio sale de los dos límites", "Der Gewinn eines Straddles beim Verfall: Er gewinnt nur, wenn der Preis die beiden Grenzen verlässt"],
    draw(f) {
      const m = f.W / 2;
      const z = f.H * 0.56;
      const w = f.pick(230, 112);
      const h = 96;
      const e = f.pick(1.72, 1.5);
      const up = h * (e - 1);
      f.rect(m - w, 30, 2 * w, f.H - 74, "g", { o: 0.07 });
      f.line(0, z, f.W, z, "q", { w: 1.4 });
      f.step(() => f.path(`M${m - w * e} ${z - up}L${m} ${z + h}L${m + w * e} ${z - up}`, "v", { w: 3.2 }));
      f.step(() => f.line(m - w, 30, m - w, f.H - 40, "g", { dash: "6 5" }).line(m + w, 30, m + w, f.H - 40, "g", { dash: "6 5" }).tag(m - w, 24, "EM−", "g", { anchor: "middle" }).tag(m + w, 24, "EM+", "g", { anchor: "middle" }));
      f.step(() => f.dot(m, z + h, "w", 5).text(m, z + 26, f.pick(["prime payée : 160 points", "premium paid: 160 points", "prima pagada: 160 puntos", "gezahlte Prämie: 160 Punkte"], ["prime : 160 pts", "premium: 160 pts", "prima: 160 pts", "Prämie: 160 Pkt."]), { k: "w", w: 600, anchor: "middle", halo: true }));
      f.step(() => f.text(m - w * e, z - up - 12, f.pick(["l'acheteur gagne", "the buyer wins", "gana el comprador", "der Käufer gewinnt"], ["gagne", "wins", "gana", "gewinnt"]), { k: "u", w: 600, anchor: f.pick("start", "start") }).text(m + w * e, z - up - 12, f.pick(["l'acheteur gagne", "the buyer wins", "gana el comprador", "der Käufer gewinnt"], ["gagne", "wins", "gana", "gewinnt"]), { k: "u", w: 600, anchor: "end" }));
      f.text(m, f.H - 8, ["prix de l'indice à la clôture", "index price at the close", "precio del índice al cierre", "Indexpreis zum Schluss"], { anchor: "middle" });
    },
  },
  "em-bands": {
    h: [320, 320],
    alt: ["La probabilité de clôturer dans chaque bande : 31, 58 et 77 %", "The probability of closing inside each band: 31, 58 and 77%", "La probabilidad de cerrar dentro de cada banda: 31, 58 y 77 %", "Die Wahrscheinlichkeit, in jedem Band zu schließen: 31, 58 und 77 %"],
    draw(f) {
      const k = 0.798; // le straddle, en écarts types
      const S = 2.3;
      const m = f.W / 2;
      const X = (z) => m + (z / S) * (f.W / 2 - 4);
      const y1 = f.H - 96;
      const Y = (v) => y1 - v * (y1 - 34);
      const area = (a) => `M${pts(X(-a * k), X(a * k), (t) => Y(pdf(-a * k + 2 * a * k * t))).map((p) => p.map((v) => Math.round(v * 10) / 10).join(" ")).join("L")}L${X(a * k)} ${y1}L${X(-a * k)} ${y1}Z`;
      [[1.5, "b", 0.16], [1, "v", 0.26], [0.5, "g", 0.42]].forEach(([a, c, o]) => f.step(() => f.add(`<path class="f-${c}" fill-opacity="${o}" d="${area(a)}"/>`)));
      f.step(() => f.curve(pts(4, f.W - 4, (t) => Y(pdf(-S + 2 * S * t))), "w", { w: 2.4 }));
      const pc = f.lang === 1 ? "%" : "\u00a0%";
      [[0.5, "g", 31, "±50"], [1, "v", 58, "±100"], [1.5, "b", 77, "±150"]].forEach(([a, c, p, t], i) => f.step(() => {
        const y = y1 + 20 + i * 25;
        f.line(X(-a * k), y, X(a * k), y, c, { w: 2.2 }).line(X(-a * k), y - 5, X(-a * k), y + 5, c, { w: 2.2 }).line(X(a * k), y - 5, X(a * k), y + 5, c, { w: 2.2 });
        f.text(X(-a * k) - 8, y + 4.5, `${t}${pc}`, { k: c, w: 600, anchor: "end", size: 12.5 }).text(X(a * k) + 8, y + 4.5, `${p}${pc}`, { k: "w", w: 700 });
      }));
    },
  },
  "em-touch": {
    h: [320, 0],
    alt: ["Clôturer au-delà de la borne, ou seulement la toucher en séance", "Closing beyond the bound, or only touching it during the session", "Cerrar más allá del límite, o solo tocarlo durante la sesión", "Jenseits der Grenze schließen oder sie nur in der Session berühren"],
    draw(f) {
      const bs = f.split(2, { titles: [["Clôturer au-delà : 21 %", "Closing beyond: 21%", "Cerrar más allá: 21 %", "Darüber schließen: 21 %"], ["Toucher en séance : 42 %", "Touching intraday: 42%", "Tocar en la sesión: 42 %", "In der Session berühren: 42 %"]], ks: ["v", "g"], height: 200 });
      bs.forEach((b, j) => {
        const s = seq(100, 27);
        if (j === 0) s.go(103, 6, 0.9).go(101.6, 4, 0.8).go(108.6, 7, 0.9).go(107.6, 3, 0.7).go(113, 6, 0.8);
        else s.go(103, 5, 0.9).go(102, 3, 0.7).go(109.4, 6, 0.9).raw(109.4, 111.2, 108.8, 109.2).go(104, 6, 0.9).go(105.6, 4, 0.8);
        const c = f.chart(s, { box: b, lo: 92, hi: 117, right: 1 });
        f.step(() => c.level(110, "g", { w: 2.2 }).level(100, "w", { dash: "4 5", o: 0.5 }));
        f.step(() => f.tag(b.x + 4, c.Y(110), "EM+", "g").text(b.x + b.w - 2, c.Y(100) + 18, ["ouverture", "open", "apertura", "Eröffnung"], { halo: true, anchor: "end" }));
        f.step(() => c.glow(j ? 14 : s.i, j ? 110.6 : 113, j ? "g" : "v", 30));
      });
    },
  },
};
