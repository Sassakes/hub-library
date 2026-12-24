// Les figures du parcours options et gamma.
import { clamp, seq, steps } from "./kit.js";

const ncdf = (x) => {
  const t = 1 / (1 + 0.2316419 * Math.abs(x));
  const d = 0.3989423 * Math.exp((-x * x) / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return x > 0 ? 1 - p : p;
};
const pts = (f, x0, x1, fn, n = 48) => Array.from({ length: n + 1 }, (_, i) => fn(i / n)).map((y, i) => [x0 + ((x1 - x0) * i) / n, y]);

/** Une bande de gamma : plus elle est lourde, plus elle est large et vive. */
function band(f, c, p, v, { from, to, k, label, size, side = "start" } = {}) {
  const x0 = from == null ? c.x : c.X(from);
  const x1 = to == null ? c.x + c.w : c.X(to);
  const h = 5 + 11 * Math.abs(v);
  const kk = k || (v > 0 ? "pos" : "neg");
  f.rect(x0, c.Y(p) - h, x1 - x0, 2 * h, kk, { o: 0.1 + 0.1 * Math.abs(v) }).rect(x0, c.Y(p) - h * 0.42, x1 - x0, h * 0.84, kk, { o: 0.22 + 0.4 * Math.abs(v) });
  if (label) f.tag(side === "start" ? x0 + 5 : x1 - 5, c.Y(p), label, kk, { anchor: side, size });
}

/** Deux signes, deux positions : quatre cases. */
function matrix(f, cols, rows, C) {
  const lw = f.pick(118, 0);
  const g = 10;
  const w = (f.W - lw - g) / 2;
  const top = 30;
  const mx = w - 24;
  const tall = (c) => (f.wide ? 0 : 16) + f.wrap(c[1], f.pick(15.5, 14), mx).length * f.pick(19.4, 17.5) + 3 + f.wrap(c[2], 13, mx).length * 17.6 + (c[3] ? 4 + f.wrap(c[3], 13, mx).length * 17 : 0);
  const h = Math.max(...C.flat().map(tall)) + f.pick(30, 24);
  f.H = top + 2 * h + g + f.pick(0, 0);
  cols.forEach((s, j) => f.text(lw + j * (w + g) + w / 2, 17, s, { k: "w", w: 600, anchor: "middle", size: 14, max: w - 6 }));
  C.forEach((r, i) => {
    if (f.wide) f.text(lw - 16, top + i * (h + g) + h / 2 + 5, rows[i], { k: "w", w: 600, anchor: "end", size: 15 });
    r.forEach(([k, t, s, u], j) => {
      const x = lw + j * (w + g);
      const y = top + i * (h + g);
      f.step(() => {
        f.rect(x, y, w, h, k, { rx: 10, o: 0.09, s: k, so: 0.6 });
        let q = y + (h - tall([k, t, s, u])) / 2 + 13;
        if (!f.wide) f.text(x + 12, q - 2, rows[i], { k: "q", w: 600, size: 12 }), (q += 16);
        q += f.para(x + 12, q, t, { k, w: 700, size: f.pick(15.5, 14), max: mx, lh: 1.25 }) + 3;
        q += f.para(x + 12, q, s, { size: 13, max: mx, lh: 1.35 }) + 2;
        if (u) f.para(x + 12, q + 2, u, { k: "w", w: 600, size: 13, max: mx, lh: 1.3 });
      });
    });
  });
}

const POSNEG = [["Gamma positif", "Positive gamma", "Gamma positivo", "Positives Gamma"], ["Gamma négatif", "Negative gamma", "Gamma negativo", "Negatives Gamma"]];

/** Le même marché, deux régimes : le nœud ramène le prix, ou l'emporte. */
function regimes(f, sd) {
  const bs = f.split(2, { titles: POSNEG, ks: ["pos", "neg"], height: 190 });
  bs.forEach((b, j) => {
    const s = seq(100, sd + j);
    if (j === 0) s.go(104, 4, 0.8, { cap: 106 }).go(97, 5, 0.8, { floor: 95 }).go(103.4, 5, 0.8, { cap: 106 }).go(97.6, 5, 0.8, { floor: 95 }).go(102, 4, 0.8);
    else s.go(101.4, 3, 0.7, { cap: 103 }).go(97, 4, 1).go(98.4, 2, 0.7).go(90, 6, 1.2).go(91.6, 2, 0.8).go(81, 6, 1.3);
    const c = f.chart(s, { box: b, lo: j ? 77 : 88, hi: j ? 107 : 112, right: 4.2, draw: false });
    band(f, c, 100, j ? -0.8 : 0.9, { label: "GEX", side: "end" });
    c.candles();
    f.step(() => {
      const T = j ? [6, 9, 13, 17, 20] : [4, 9, 14, 19];
      T.forEach((i, q) => {
        const up = j === 0 && q % 2 === 1;
        const y = up ? c.Y(s.lo(i)) + 15 : c.Y(s.hi(i)) - 15;
        const d = up ? -1 : 1;
        f.path(`M${c.X(i) - 5} ${y - d * 4}h10l-5 ${d * 9}z`, "g", { fill: "g", w: 1 });
      });
    });
    f.step(() => f.text(b.x + 4, b.y + b.h - 6, j ? ["ils vendent la baisse : elle s'étend", "they sell the drop: it stretches", "venden la bajada: se alarga", "sie verkaufen den Fall: Er wird länger"] : ["ils vendent haut, achètent bas : le prix revient", "they sell high, buy low: price comes back", "venden arriba, compran abajo: el precio vuelve", "sie verkaufen oben, kaufen unten: Der Preis kehrt zurück"], { max: b.w - 8, halo: true }));
  });
}

/** Des barres rangées : un libellé à gauche, une valeur, un mot à droite. */
function bars(f, L, { lw, h0 = 34 } = {}) {
  const w0 = lw ?? f.pick(210, 0);
  if (!f.wide) {
    const rh = 52;
    f.H = L.length * rh;
    L.forEach(([n, v, k, s], i) => {
      const y = i * rh;
      f.step(() => f.text(0, y + 15, n, { k: "w", w: 600 }).text(f.W, y + 15, s, { k, anchor: "end", w: 600 }).rect(0, y + 23, f.W, 15, "p", { rx: 5 }).rect(0, y + 23, Math.max(4, v * f.W), 15, k, { rx: 5, o: 0.88 }));
    });
    return;
  }
  const rh = Math.min(h0 + 14, f.H / L.length);
  const y0 = (f.H - rh * L.length) / 2;
  L.forEach(([n, v, k, s], i) => {
    const y = y0 + i * rh;
    const w = (f.W - w0 - 190) * v;
    f.step(() => f.text(w0 - 16, y + rh / 2 + 5, n, { k: "w", w: 600, anchor: "end", max: w0 - 20 }).rect(w0, y + 6, Math.max(4, w), rh - 12, k, { rx: 5, o: 0.88 }).text(w0 + w + 14, y + rh / 2 + 5, s, { k, w: 600 }));
  });
}

export const GAMMA = {
  /* ── Les Greeks ── */
  "og-loop": {
    h: [220, 0],
    alt: ["La boucle : les clients achètent une option, le dealer se couvre, le prix bouge, il se couvre à nouveau", "The loop: clients buy an option, the dealer hedges, price moves, the dealer hedges again", "El bucle: los clientes compran una opción, el dealer se cubre, el precio se mueve, vuelve a cubrirse", "Die Schleife: Kunden kaufen eine Option, der Dealer hedgt, der Preis bewegt sich, er hedgt erneut"],
    draw(f) {
      steps(
        f,
        [
          ["b", ["Les clients", "Clients", "Los clientes", "Die Kunden"], ["fonds, particuliers, couvertures", "funds, retail, hedgers", "fondos, minoristas, coberturas", "Fonds, Private, Absicherer"]],
          ["v", ["Le dealer", "The dealer", "El dealer", "Der Dealer"], ["encaisse la prime, reste neutre", "takes the premium, stays neutral", "cobra la prima, sigue neutral", "nimmt die Prämie, bleibt neutral"]],
          ["g", ["Le sous-jacent", "The underlying", "El subyacente", "Der Basiswert"], ["futures, actions : la couverture", "futures, shares: the hedge", "futuros, acciones: la cobertura", "Futures, Aktien: der Hedge"]],
        ],
        { loop: ["le prix bouge, la couverture change, le prix bouge", "price moves, the hedge changes, price moves", "el precio se mueve, la cobertura cambia, el precio se mueve", "der Preis bewegt sich, der Hedge ändert sich, der Preis bewegt sich"] }
      );
    },
  },
  "og-delta": {
    h: [310, 300],
    alt: ["Le delta d'un call et d'un put selon la distance au strike ; la pente est maximale à la monnaie", "The delta of a call and a put by distance to the strike; the slope is steepest at the money", "El delta de un call y de un put según la distancia al strike; la pendiente es máxima en el dinero", "Das Delta von Call und Put nach Abstand zum Strike; am Geld ist die Steigung am größten"],
    draw(f) {
      const [x0, x1, y0, y1] = [34, f.W - 8, 16, f.H - 40];
      const Y = (v) => y1 - v * (y1 - y0);
      [[0, "0"], [0.5, ["0,5", "0.5", "0,5", "0,5"]], [1, "1"]].forEach(([v, s]) => f.line(x0, Y(v), x1, Y(v), "l", { w: 1 }).text(x0 - 8, Y(v) + 4.5, s, { anchor: "end", k: "q" }));
      const m = (x0 + x1) / 2;
      const w = (x1 - x0) * 0.13;
      f.step(() => f.rect(m - w, y0, 2 * w, y1 - y0, "g", { o: 0.1 }).text(m, y1 - 12, ["gamma maximal", "maximum gamma", "gamma máximo", "maximales Gamma"], { k: "g", w: 600, anchor: "middle", halo: true }));
      f.step(() => f.curve(pts(f, x0, x1, (t) => Y(ncdf((t - 0.5) * 6.4))), "u", { w: 2.8 }).curve(pts(f, x0, x1, (t) => Y(1 - ncdf((t - 0.5) * 6.4))), "d", { w: 2.8 }));
      f.step(() => f.text(x1 - 4, Y(1) + 20, "Call", { k: "u", w: 700, anchor: "end", size: 14 }).text(x0 + 6, Y(1) + 20, "Put", { k: "d", w: 700, size: 14 }).dot(m, Y(0.5), "w", 5));
      f.text(m, f.H - 12, "ATM", { k: "w", w: 600, anchor: "middle" }).text(x0, f.H - 12, ["prix sous le strike", "price below strike", "precio bajo el strike", "Preis unter Strike"], { max: 130 }).text(x1, f.H - 12, ["prix au-dessus", "price above", "precio por encima", "Preis darüber"], { anchor: "end", max: 120 });
    },
  },
  "og-regimes": { h: [320, 0], alt: ["Le même marché en gamma positif, qui revient, et en gamma négatif, qui s'emballe", "The same market in positive gamma, which comes back, and in negative gamma, which runs away", "El mismo mercado con gamma positivo, que vuelve, y con gamma negativo, que se dispara", "Derselbe Markt bei positivem Gamma, der zurückkehrt, und bei negativem, der davonläuft"], draw: (f) => regimes(f, 4) },
  "og-decay": {
    h: [310, 320],
    alt: ["À l'approche de l'échéance, la valeur temps et le vega fondent, le theta s'emballe", "As expiry nears, time value and vega melt, theta takes off", "Al acercarse el vencimiento, el valor temporal y el vega se derriten y el theta se dispara", "Zum Verfall hin schmelzen Zeitwert und Vega, Theta schießt hoch"],
    draw(f) {
      const [x0, x1, y0, y1] = [6, f.W - 8, 40, f.H - 34];
      const Y = (v) => y1 - clamp(v) * (y1 - y0);
      const X7 = x0 + (x1 - x0) * (1 - 7 / 90);
      f.line(x0, y1, x1, y1, "l", { w: 1 });
      f.step(() => f.curve(pts(f, x0, x1, (t) => Y(Math.sqrt(1 - t) * 0.94), 160), "u", { w: 2.8 }).curve(pts(f, x0, x1, (t) => Y(Math.sqrt(1 - t) * 0.76), 160), "b", { w: 2.8 }));
      f.step(() => f.curve(pts(f, x0, x1, (t) => Y(0.055 / Math.sqrt(Math.max(0.0042, 1 - t))), 160), "d", { w: 2.8 }));
      f.step(() => f.line(X7, y0 - 14, X7, y1, "g", { dash: "5 5" }).text(X7 - 6, y0 - 4, ["7 jours", "7 days", "7 días", "7 Tage"], { k: "g", w: 600, anchor: "end" }));
      f.text(x0 + 4, Y(0.94) - 9, ["valeur temps", "time value", "valor temporal", "Zeitwert"], { k: "u", w: 600, halo: true }).text(x0 + 4, Y(0.76) + 20, "vega", { k: "b", w: 600, halo: true }).text(x0 + 4, Y(0.055) - 9, ["theta par jour", "theta per day", "theta por día", "Theta pro Tag"], { k: "d", w: 600, halo: true });
      f.text(x0, f.H - 9, ["90 jours", "90 days", "90 días", "90 Tage"]).text(x1, f.H - 9, ["échéance", "expiry", "vencimiento", "Verfall"], { anchor: "end" });
    },
  },
  "og-charm": {
    h: [330, 330],
    alt: ["Une hausse lente sans nouvelle, portée par deux flux de couverture : vanna et charm", "A slow rise with no news, carried by two hedging flows: vanna and charm", "Una subida lenta sin noticias, sostenida por dos flujos de cobertura: vanna y charm", "Ein langsamer Anstieg ohne News, getragen von zwei Hedging-Flows: Vanna und Charm"],
    draw(f) {
      const s = seq(100, 13).go(100.6, 5, 0.8).go(103, 8, 0.5).go(107, 9, 0.45).go(113, 10, 0.45);
      const split = f.H - 92;
      const c = f.chart(s, { box: { x: 0, y: 0, w: f.W, h: split }, n: [0, 27], lo: 97, hi: 116 });
      const n = f.pick(26, 14);
      [["Vanna", "g", split + 14, ["la volatilité retombe", "volatility eases", "la volatilidad cede", "die Volatilität fällt"]], ["Charm", "v", split + 54, ["le temps passe", "time passes", "pasa el tiempo", "die Zeit vergeht"]]].forEach(([t, k, y, why]) =>
        f.step(() => {
          for (let i = 0; i < n; i++) {
            const q = (i + 0.5) / n;
            const x = 4 + q * (f.W - 8);
            const h = 5 + 19 * q ** 1.4;
            f.path(`M${x} ${y + 24}v${-h}m-4 5l4 -5l4 5`, k, { w: 2, o: 0.35 + 0.65 * q });
          }
          f.text(4, y + 2, t, { k, w: 700, halo: true }).text(56, y + 2, why, { halo: true });
        })
      );
      f.step(() => f.text(c.x + 4, 18, ["aucune nouvelle, aucun gros acheteur", "no news, no big buyer", "ninguna noticia, ningún gran comprador", "keine News, kein großer Käufer"], { halo: true }));
    },
  },
  "og-vomma": {
    h: [300, 300],
    alt: ["Quand la volatilité bondit, une position au vomma positif gagne de plus en plus vite ; une position linéaire non", "When volatility jumps, a long vomma position gains faster and faster; a linear one does not", "Cuando la volatilidad salta, una posición con vomma positivo gana cada vez más rápido; una lineal no", "Springt die Volatilität, gewinnt eine Long-Vomma-Position immer schneller, eine lineare nicht"],
    draw(f) {
      const [x0, x1, y0, y1] = [6, f.W - 8, 16, f.H - 32];
      const Y = (v) => y1 - clamp(v) * (y1 - y0);
      f.line(x0, y1, x1, y1, "l", { w: 1 });
      const X = x0 + (x1 - x0) * 0.66;
      f.step(() => f.rect(X, y0, x1 - X, y1 - y0, "d", { o: 0.08 }).line(X, y0, X, y1, "d", { dash: "5 5" }).text(X + 8, y1 - 10, ["le choc", "the shock", "el choque", "der Schock"], { k: "d", w: 600 }));
      f.step(() => f.curve(pts(f, x0, x1, (t) => Y(0.04 + t * 0.44)), "m", { w: 2.4, dash: "7 6" }).curve(pts(f, x0, x1, (t) => Y(0.04 + t * 0.2 + t ** 3.2 * 0.72)), "g", { w: 3 }));
      f.step(() => f.text(X - 10, Y(0.04 + 0.66 * 0.44) - 26, ["vega seul : une ligne", "vega alone: a line", "solo vega: una recta", "nur Vega: eine Gerade"], { anchor: "end", halo: true }).text(x1 - 46, Y(0.86), ["avec du vomma", "with vomma", "con vomma", "mit Vomma"], { k: "g", w: 600, anchor: "end", halo: true }));
      f.text(x0, f.H - 9, ["volatilité implicite", "implied volatility", "volatilidad implícita", "implizite Volatilität"]).arrow(x0 + 150, f.H - 13, x0 + 186, f.H - 13, "m");
    },
  },
  "og-map": {
    h: [270, 290],
    alt: ["Quel Greek domine selon l'échéance : gamma et charm à court terme, vanna, vega et vomma au-delà", "Which Greek dominates by expiry: gamma and charm short term, vanna, vega and vomma beyond", "Qué griega domina según el vencimiento: gamma y charm a corto plazo; vanna, vega y vomma más allá", "Welcher Greek je Laufzeit dominiert: Gamma und Charm kurzfristig, Vanna, Vega und Vomma darüber hinaus"],
    draw(f) {
      const R = [["Gamma", "g", [1, 0.75, 0.3, 0.1]], ["Charm", "v", [1, 0.8, 0.35, 0.1]], ["Vanna", "b", [0.2, 0.5, 0.9, 1]], ["Vega", "u", [0.08, 0.3, 0.75, 1]], ["Vomma", "d", [0.05, 0.15, 0.6, 1]]];
      const H = ["0DTE", f.pick(["1 à 7 jours", "1 to 7 days", "1 a 7 días", "1 bis 7 Tage"], ["1–7 j", "1–7 d", "1–7 d", "1–7 T"]), f.pick(["7 à 30 jours", "7 to 30 days", "7 a 30 días", "7 bis 30 Tage"], ["7–30 j", "7–30 d", "7–30 d", "7–30 T"]), f.pick(["au-delà", "beyond", "más allá", "darüber"], "30+")];
      const lw = f.pick(92, 62);
      const w = (f.W - lw) / 4;
      const rh = (f.H - 30) / 5;
      H.forEach((h, j) => f.text(lw + (j + 0.5) * w, 15, h, { anchor: "middle", k: "m", w: 600 }));
      R.forEach(([n, k, v], i) => {
        f.text(0, 26 + (i + 0.5) * rh + 5, n, { k: "w", w: 600, size: 14 });
        f.step(() => v.forEach((q, j) => f.rect(lw + j * w + 3, 26 + i * rh + 4, w - 6, rh - 8, k, { rx: 6, o: 0.08 + 0.84 * q })), 0.14);
      });
      f.step(() => f.line(lw + 2 * w, 24, lw + 2 * w, f.H, "w", { dash: "5 5", o: 0.6 }));
    },
  },

  /* ── Positionnement dealer & GEX ── */
  "dg-saturation": {
    h: [280, 290],
    alt: ["Le flux de couverture d'un strike : nul au loin, maximal à la monnaie, éteint une fois saturé", "A strike's hedging flow: nil far away, maximal at the money, gone once saturated", "El flujo de cobertura de un strike: nulo lejos, máximo en el dinero, apagado una vez saturado", "Der Hedging-Flow eines Strikes: weit weg null, am Geld maximal, nach der Sättigung erloschen"],
    draw(f) {
      const [x0, x1, y0, y1] = [4, f.W - 4, 34, f.H - 42];
      const Y = (v) => y1 - v * (y1 - y0);
      f.line(x0, y1, x1, y1, "l", { w: 1 });
      f.step(() => f.curve(pts(f, x0, x1, (t) => Y(Math.exp(-(((t - 0.5) / 0.17) ** 2)) * 0.96)), "g", { w: 3, base: y1 }));
      f.step(() => f.dot((x0 + x1) / 2, Y(0.96), "w", 5).text((x0 + x1) / 2, Y(0.96) - 14, ["le dealer ajuste sans arrêt", "the dealer adjusts constantly", "el dealer ajusta sin parar", "der Dealer passt ständig an"], { k: "g", w: 600, anchor: "middle" }));
      [[0.02, "start", ["loin : inerte", "far: inert", "lejos: inerte", "weit weg: inaktiv"]], [0.5, "middle", "ATM"], [0.98, "end", ["dépassé : saturé", "passed: saturated", "superado: saturado", "durchlaufen: gesättigt"]]].forEach(([t, a, s]) => f.text(x0 + t * (x1 - x0), f.H - 16, s, { anchor: a, k: a === "middle" ? "w" : "m", w: a === "middle" ? 600 : 500 }));
    },
  },
  "dg-wear": {
    h: [320, 310],
    alt: ["Le même nœud testé trois fois : chaque rebond est plus court, puis le niveau cède", "The same node tested three times: each bounce is shorter, then the level gives way", "El mismo nodo probado tres veces: cada rebote es más corto y luego el nivel cede", "Derselbe Node dreimal getestet: Jeder Rebound ist kürzer, dann bricht das Level"],
    keys: [
      ["Frais : les positions qui le rendent efficace sont intactes.", "Fresh: the positions that make it work are intact.", "Fresco: las posiciones que lo hacen eficaz siguen intactas.", "Frisch: Die Positionen, die ihn wirksam machen, sind intakt."],
      ["Entamé : une partie s'est débouclée, le rebond raccourcit.", "Worn: part of it has been unwound, the bounce shortens.", "Desgastado: parte se ha deshecho, el rebote se acorta.", "Angeschlagen: Ein Teil wurde aufgelöst, der Rebound wird kürzer."],
      ["Usé : plus grand-chose ne le défend.", "Spent: little is left to defend it.", "Gastado: queda poco que lo defienda.", "Verbraucht: Kaum etwas verteidigt ihn noch."],
    ],
    draw(f) {
      const s = seq(116, 6).go(108, 4, 0.9).go(101, 4, 0.8, { floor: 100 });
      const T = [s.i];
      s.go(111, 5, 0.9).go(101, 6, 0.8, { floor: 100 });
      T.push(s.i);
      s.go(106.6, 4, 0.7).go(100.8, 4, 0.6, { floor: 100 });
      T.push(s.i);
      s.go(103, 2, 0.5).go(100.6, 2, 0.4, { floor: 99.8 }).bar(-3, 0.4, 0.5).go(90, 4, 0.9);
      const c = f.chart(s, { n: [0, 32], lo: 86, hi: 120, draw: false });
      band(f, c, 99.6, 0.85, { label: "+GEX", side: "end" });
      c.candles();
      T.forEach((i, j) => f.step(() => c.num(i, s.lo(i), j + 1, { side: -1, gap: 28 })));
      f.step(() => c.glow(s.i - 4, 98, "d", 32));
    },
  },
  "dg-matrix": {
    h: [276, 330],
    alt: ["Signe du gamma et position par rapport au prix : quatre comportements", "Sign of gamma and position relative to price: four behaviours", "Signo del gamma y posición respecto al precio: cuatro comportamientos", "Vorzeichen des Gammas und Lage zum Preis: vier Verhaltensweisen"],
    draw(f) {
      matrix(
        f,
        [["Sous le prix", "Below price", "Bajo el precio", "Unter dem Preis"], ["Au-dessus du prix", "Above price", "Sobre el precio", "Über dem Preis"]],
        ["+GEX", "−GEX"],
        [
          [
            ["pos", ["Un plancher", "A floor", "Un suelo", "Ein Boden"], ["le dealer achète les retours", "the dealer buys the dips", "el dealer compra los retornos", "der Dealer kauft Rückläufe"], ["les creux se rachètent", "dips get bought", "los mínimos se recompran", "Tiefs werden gekauft"]],
            ["pos", ["Un plafond", "A ceiling", "Un techo", "Eine Decke"], ["le dealer vend les montées", "the dealer sells the rallies", "el dealer vende las subidas", "der Dealer verkauft Anstiege"], ["les pointes se vendent", "spikes get sold", "los picos se venden", "Spitzen werden verkauft"]],
          ],
          [
            ["neg", ["Une trappe", "A trapdoor", "Una trampilla", "Eine Falltür"], ["il vend avec la baisse", "the dealer sells with the drop", "vende con la bajada", "er verkauft mit dem Fall"], ["rien ne retient le prix", "nothing holds price", "nada sostiene el precio", "nichts hält den Preis"]],
            ["neg", ["Un squeeze", "A squeeze", "Un squeeze", "Ein Squeeze"], ["il achète avec la hausse", "the dealer buys with the rally", "compra con la subida", "er kauft mit dem Anstieg"], ["aucun plafond", "no ceiling", "ningún techo", "keine Decke"]],
          ],
        ]
      );
    },
  },
  "dg-role": {
    h: [340, 330],
    alt: ["Un nœud +GEX sert de support quand le prix est au-dessus, de résistance quand il est en dessous", "A +GEX node acts as support when price is above, as resistance when it is below", "Un nodo +GEX actúa como soporte con el precio por encima y como resistencia por debajo", "Ein +GEX-Node wirkt als Unterstützung, wenn der Preis darüber liegt, und als Widerstand, wenn er darunter liegt"],
    keys: [
      ["Prix au-dessus : les dealers achètent chaque retour vers le nœud. Il soutient.", "Price above: dealers buy each return to the node. It supports.", "Precio por encima: los dealers compran cada regreso al nodo. Sostiene.", "Preis darüber: Dealer kaufen jeden Rücklauf zum Node. Er stützt."],
      ["Le prix clôture dessous : le rôle s'inverse.", "Price closes below: the role flips.", "El precio cierra debajo: el papel se invierte.", "Der Preis schließt darunter: Die Rolle dreht sich um."],
      ["Prix en dessous : ils vendent chaque remontée. Il plafonne.", "Price below: they sell each climb back. It caps.", "Precio por debajo: venden cada subida. Hace de techo.", "Preis darunter: Sie verkaufen jeden Anstieg zurück. Er deckelt."],
    ],
    draw(f) {
      const s = seq(108, 5).go(112, 4, 0.9).go(101.6, 6, 0.8, { floor: 100 });
      const a = s.i;
      s.go(110, 6, 0.9).go(101.4, 5, 0.8, { floor: 100.4 }).bar(-3.6, 0.4, 0.5).bar(-2.6, 0.6, 0.5);
      const x = s.i - 1;
      s.go(91, 4, 0.8).go(98.6, 5, 0.7, { cap: 99.8 });
      const b = s.i;
      s.go(88, 6, 0.9);
      const c = f.chart(s, { n: [0, 32], lo: 83, hi: 118, draw: false });
      band(f, c, 100, 0.95, { k: "g", label: "King Node", side: "end" });
      c.candles();
      f.step(() => c.glow(a, 101, "u", 30).num(a, 100, 1, { side: -1, gap: 30 }));
      f.step(() => c.num(x, s.lo(x), 2, { side: -1, gap: 16, dx: -12 }));
      f.step(() => c.glow(b, 99, "d", 30).num(b, 99.8, 3, { gap: 32 }));
    },
  },
  "dg-structures": {
    h: [360, 0],
    alt: ["Le rug pull : un nœud positif cède au-dessus d'une zone négative. Le slingshot : la hausse traverse une zone négative jusqu'à un nœud positif", "The rug pull: a positive node gives way above a negative zone. The slingshot: the rally crosses a negative zone up to a positive node", "El rug pull: un nodo positivo cede sobre una zona negativa. El slingshot: la subida cruza una zona negativa hasta un nodo positivo", "Der Rug Pull: Ein positiver Node bricht über einer negativen Zone. Der Slingshot: Der Anstieg durchquert eine negative Zone bis zu einem positiven Node"],
    draw(f) {
      const bs = f.split(2, { titles: ["Rug pull", "Slingshot"], ks: ["neg", "pos"], height: 230 });
      bs.forEach((b, j) => {
        const s = seq(j ? 92 : 112, 7);
        if (j === 0) s.go(106.6, 5, 0.9, { floor: 105 }).go(110, 4, 0.8).go(106.4, 4, 0.7, { floor: 105 }).bar(-3.2, 0.4, 0.4).bar(-4.4, 0.5, 0.5).bar(-4, 0.4, 0.6).bar(-4.2, 0.5, 0.5).bar(-1.4, 0.5, 0.8).bar(1.2, 0.6, 0.5);
        else s.go(95.4, 5, 0.9, { cap: 97 }).go(92.6, 4, 0.8).go(95.8, 4, 0.7, { cap: 97 }).bar(3.2, 0.5, 0.4).bar(4.4, 0.5, 0.4).bar(4.2, 0.5, 0.4).bar(4, 0.6, 0.4).bar(1.2, 0.9, 0.5).bar(-1, 0.6, 0.6);
        const c = f.chart(s, { box: b, lo: j ? 87 : 85, hi: j ? 117 : 116, right: 1, draw: false });
        if (j === 0) band(f, c, 104.4, 0.8, { label: "+GEX" }), band(f, c, 98.4, -0.7, { label: "−GEX" }), band(f, c, 89.6, 0.9, { label: "+GEX" });
        else band(f, c, 98.6, -0.5, { label: "−GEX" }), band(f, c, 104, -0.8, { label: "−GEX" }), band(f, c, 112.8, 0.9, { label: "+GEX" });
        c.candles();
        f.step(() => c.glow(13, j ? 97.6 : 104, j ? "u" : "d", 32));
        f.step(() => f.text(b.x + b.w - 4, j ? b.y + b.h - 8 : b.y + 14, j ? ["la cible : le nœud positif", "the target: the positive node", "el objetivo: el nodo positivo", "das Ziel: der positive Node"] : ["on vend la clôture, pas l'approche", "sell the close, not the approach", "se vende el cierre, no la aproximación", "Verkauf bei Schlusskurs, nicht beim Anlauf"], { anchor: "end", halo: true, max: b.w - 10 }));
      });
    },
  },
  "dg-fuel": {
    h: [350, 340],
    alt: ["Pendant une chute, les ventes de couverture gonflent puis s'éteignent quand les deltas saturent", "During a drop, hedging sales swell then die out as deltas saturate", "Durante una caída, las ventas de cobertura crecen y luego se apagan cuando los deltas se saturan", "Während eines Falls schwellen die Hedge-Verkäufe an und versiegen, wenn die Deltas gesättigt sind"],
    draw(f) {
      const s = seq(118, 6).bar(-2, 0.8, 0.6).bar(-3, 0.6, 0.6).bar(1, 0.8, 0.5).bar(-4.2, 0.5, 0.6).bar(-5, 0.6, 0.6).bar(-4.6, 0.5, 0.7).bar(-3.2, 0.7, 0.8).bar(-1.8, 0.8, 1.2).bar(-0.4, 0.9, 1.6);
      const l = s.i;
      s.bar(2.4, 0.6, 0.6).bar(3, 0.7, 0.5).bar(-0.8, 0.8, 0.6).bar(2.4, 0.7, 0.5).bar(1.4, 0.8, 0.6);
      const split = f.H * 0.62;
      const c = f.chart(s, { box: { x: 0, y: 0, w: f.W, h: split - 10 }, right: 1, lo: 88, hi: 121 });
      const V = [-3, -5, -1.5, -8, -10, -9, -6, -3, -0.8, 1.5, 3, 1, 2.4, 1.6];
      c.pane(V, { y: split, h: f.H - split - 4, type: "bars", lo: -12.6, label: ["Couverture des dealers", "Dealer hedging", "Cobertura de los dealers", "Hedging der Dealer"][f.lang] });
      f.step(() => f.line(c.X(l), 8, c.X(l), f.H - 6, "g", { dash: "5 5" }).tag(c.X(l), 20, ["deltas saturés", "deltas saturated", "deltas saturados", "Deltas gesättigt"], "g", { anchor: "middle" }));
      f.step(() => f.text(c.X(4), f.H - 6, ["ils vendent", "they sell", "venden", "sie verkaufen"], { k: "v", w: 600, anchor: "middle", halo: true }).text(c.X(11.6), split + (f.H - split) * 0.56, ["ils rachètent", "they buy back", "recompran", "sie kaufen zurück"], { k: "buy", w: 600, anchor: "middle", halo: true }));
    },
  },
  "dg-cycle": {
    h: [230, 0],
    alt: ["Le cycle de la volatilité vu du dealer, en cinq phases", "The volatility cycle seen from the dealer, in five phases", "El ciclo de la volatilidad visto por el dealer, en cinco fases", "Der Volatilitätszyklus aus Sicht des Dealers, in fünf Phasen"],
    draw(f) {
      steps(
        f,
        [
          ["pos", ["Vol basse", "Low vol", "Vol baja", "Niedrige Vol"], ["il amortit : creux achetés, pointes vendues", "cushions: buys dips, sells spikes", "amortigua: compra mínimos, vende picos", "dämpft: kauft Tiefs, verkauft Spitzen"]],
          ["g", ["Vol en hausse", "Vol rising", "Vol al alza", "Vol steigt"], ["il commence à suivre le mouvement", "starts to follow the move", "empieza a seguir el movimiento", "beginnt der Bewegung zu folgen"]],
          ["neg", ["Capitulation", "Capitulation", "Capitulación", "Kapitulation"], ["il vend dans la baisse", "sells into the drop", "vende en la bajada", "verkauft in den Fall"]],
          ["g", ["Saturation", "Saturation", "Saturación", "Sättigung"], ["il n'a plus rien à vendre", "has nothing left to sell", "ya no le queda qué vender", "hat nichts mehr zu verkaufen"]],
          ["pos", ["Vol qui s'écrase", "Vol crush", "Vol se hunde", "Vol bricht ein"], ["il rachète, le prix dérive", "buys back, price drifts", "recompra, el precio deriva", "kauft zurück, der Preis driftet"]],
        ],
        { h: 112, loop: ["puis tout recommence", "then it all starts again", "y vuelta a empezar", "dann beginnt alles von vorn"] }
      );
    },
  },

  /* ── VEX & volatilité ── */
  "vv-cases": {
    h: [276, 330],
    alt: ["Signe du vega dealer et position par rapport au prix : ce que fait le niveau quand la volatilité baisse ou monte", "Sign of dealer VEX and position relative to price: what the level does when volatility falls or rises", "Signo del VEX del dealer y posición respecto al precio: qué hace el nivel cuando la volatilidad baja o sube", "Vorzeichen des Dealer-VEX und Lage zum Preis: was das Level tut, wenn die Volatilität fällt oder steigt"],
    draw(f) {
      matrix(
        f,
        ["+VEX", "−VEX"],
        [f.pick(["Au-dessus", "Above", "Encima", "Darüber"][f.lang], ["Au-dessus du prix", "Above price", "Sobre el precio", "Über dem Preis"]), f.pick(["En dessous", "Below", "Debajo", "Darunter"][f.lang], ["Sous le prix", "Below price", "Bajo el precio", "Unter dem Preis"])],
        [
          [
            ["u", ["Résistance qui fond", "Resistance that melts", "Resistencia que se derrite", "Widerstand, der schmilzt"], ["la vol baisse : le dealer achète", "vol falls: the dealer buys", "la vol baja: el dealer compra", "Vol fällt: Der Dealer kauft"], ["la vol monte : il vend la cassure", "vol rises: sells the break", "la vol sube: vende la ruptura", "Vol steigt: Er verkauft den Bruch"]],
            ["d", ["Plafond élastique", "Elastic ceiling", "Techo elástico", "Elastische Decke"], ["la vol baisse : le dealer vend", "vol falls: the dealer sells", "la vol baja: el dealer vende", "Vol fällt: Der Dealer verkauft"], ["la vol monte : il achète, squeeze", "vol rises: buys, squeeze", "la vol sube: compra, squeeze", "Vol steigt: Er kauft, Squeeze"]],
          ],
          [
            ["u", ["Support par temps calme", "Support in calm", "Soporte en calma", "Unterstützung bei Ruhe"], ["la vol baisse : le dealer achète", "vol falls: the dealer buys", "la vol baja: el dealer compra", "Vol fällt: Der Dealer kauft"], ["la vol monte : il vend, trappe", "vol rises: sells, trapdoor", "la vol sube: vende, trampilla", "Vol steigt: Er verkauft, Falltür"]],
            ["d", ["Plancher fragile", "Fragile floor", "Suelo frágil", "Brüchiger Boden"], ["la vol baisse : le dealer vend", "vol falls: the dealer sells", "la vol baja: el dealer vende", "Vol fällt: Der Dealer verkauft"], ["la vol monte : il achète, rebond", "vol rises: buys, bounce", "la vol sube: compra, rebote", "Vol steigt: Er kauft, Rebound"]],
          ],
        ]
      );
    },
  },
  "vv-stairs": {
    h: [330, 330],
    alt: ["Le VIX glisse, le prix monte par petites marches", "VIX slides, price climbs in small steps", "El VIX se desliza y el precio sube a pequeños pasos", "Der VIX gleitet, der Preis steigt in kleinen Stufen"],
    draw(f) {
      const s = seq(100, 21);
      for (let i = 0; i < 9; i++) s.bar(1.5, 0.3, 0.3).bar(0.1, 0.5, 0.4).bar(-0.15, 0.4, 0.5).bar(0.2, 0.4, 0.4);
      const split = f.H * 0.62;
      const c = f.chart(s, { box: { x: 0, y: 0, w: f.W, h: split - 10 }, n: [0, 26], lo: 98, hi: 118 });
      const V = s.b.map((_, i) => 21 - i * 0.15 - (i % 4 === 0 ? 0.35 : 0) + Math.sin(i * 1.7) * 0.12);
      c.pane(V, { y: split, h: f.H - split - 4, k: "b", label: "VIX", hi: 21.4, lo: 14.6 });
      f.step(() => {
        for (let i = Math.max(0, c.i0 + ((4 - (c.i0 % 4)) % 4)); i < s.b.length; i += 4) f.path(`M${c.X(i) - 5} ${c.Y(s.lo(i)) + 18}h10l-5 -9z`, "g", { fill: "g", w: 1 });
      });
      f.step(() => f.text(6, 18, ["chaque baisse du VIX : un rachat de couverture", "each drop in VIX: a hedge bought back", "cada bajada del VIX: una recompra de cobertura", "jeder VIX-Rückgang: ein Hedge-Rückkauf"], { k: "g", w: 600, halo: true, max: f.W - 12 }));
    },
  },
  "vv-fork": {
    h: [330, 330],
    alt: ["Une cassure de résistance +VEX : si la volatilité se recompresse elle tient, si elle s'étend elle échoue", "A break of a +VEX resistance: if volatility recompresses it holds, if it expands it fails", "Una ruptura de resistencia +VEX: si la volatilidad se comprime aguanta, si se expande fracasa", "Bruch eines +VEX-Widerstands: Komprimiert die Volatilität, hält er, weitet sie sich aus, scheitert er"],
    draw(f) {
      const s = seq(100, 9).go(104, 7, 0.8, { cap: 108 }).go(102.4, 4, 0.7).go(107.2, 6, 0.7, { cap: 108 }).bar(3, 0.6, 0.4);
      const x = s.i;
      const c = f.chart(s, { n: [0, 14], lo: 94, hi: 123, right: f.pick(16, 13) });
      f.step(() => c.level(108, "b", { w: 2 }).tag(c.i0, 108, "+VEX", "b", { gap: 16, anchor: "start" }));
      f.step(() => c.glow(x, 109.6, "g", 30));
      const E = f.pick(13, 10);
      f.step(() => {
        f.curve([0, 0.2, 0.45, 0.7, 1].map((q) => [c.X(x + 0.8 + q * E), c.Y(110.4 + [0, 1.6, 3.4, 6.2, 9.4][q === 0 ? 0 : q === 0.2 ? 1 : q === 0.45 ? 2 : q === 0.7 ? 3 : 4])]), "u", { w: 3 });
        f.text(c.X(x + 0.8 + E), c.Y(120.6) - 6, ["la vol se calme : ça tient", "vol calms down: it holds", "la vol se calma: aguanta", "Vol beruhigt sich: Er hält"], { k: "u", w: 600, anchor: "end", halo: true });
      });
      f.step(() => {
        f.curve([[0, 110.4], [0.2, 111.4], [0.42, 108], [0.7, 102.4], [1, 98.4]].map(([q, p]) => [c.X(x + 0.8 + q * E), c.Y(p)]), "d", { w: 3 });
        f.text(c.X(x + 0.8 + E), c.Y(98.4) + 22, ["la vol s'étend : ça échoue", "vol expands: it fails", "la vol se expande: fracasa", "Vol weitet sich: Er scheitert"], { k: "d", w: 600, anchor: "end", halo: true });
      });
    },
  },
  "vv-states": {
    h: [276, 330],
    alt: ["GEX et VEX croisés : quatre régimes", "GEX and VEX crossed: four regimes", "GEX y VEX cruzados: cuatro regímenes", "GEX und VEX gekreuzt: vier Regime"],
    draw(f) {
      matrix(
        f,
        ["+GEX", "−GEX"],
        ["+VEX", "−VEX"],
        [
          [
            ["pos", ["Alignés, calmes", "Aligned, calm", "Alineados, en calma", "Einig, ruhig"], ["le prix colle à un strike et dérive", "price pins to a strike and drifts", "el precio se pega a un strike y deriva", "der Preis klebt am Strike und driftet"], ["jouer les extrêmes", "play the extremes", "jugar los extremos", "Extreme handeln"]],
            ["g", ["En désaccord", "Disagreeing", "En desacuerdo", "Uneinig"], ["le profil d'un creux de panique", "the look of a panic low", "el perfil de un mínimo de pánico", "das Bild eines Paniktiefs"], ["risque défini, petite taille", "defined risk, small size", "riesgo definido, tamaño pequeño", "definiertes Risiko, kleine Größe"]],
          ],
          [
            ["g", ["En désaccord", "Disagreeing", "En desacuerdo", "Uneinig"], ["range haché, cassures brutales", "choppy range, violent breaks", "rango picado, rupturas bruscas", "zerhackte Range, brutale Brüche"], ["se méfier du calme", "distrust the calm", "desconfiar de la calma", "der Ruhe misstrauen"]],
            ["neg", ["Alignés, tendus", "Aligned, tense", "Alineados, tensos", "Einig, angespannt"], ["journée de tendance", "trend day", "día de tendencia", "Trend Day"], ["suivre, taille réduite", "follow, reduced size", "seguir, tamaño reducido", "folgen, reduzierte Größe"]],
          ],
        ]
      );
    },
  },
  "vv-clock": {
    h: [270, 320],
    alt: ["Au fil de la séance : le flux gamma est fort à l'ouverture, le gamma 0DTE grimpe jusqu'à la clôture, charm et vanna montent l'après-midi", "Through the session: gamma flow is strong at the open, 0DTE gamma climbs into the close, charm and vanna build in the afternoon", "A lo largo de la sesión: el flujo gamma es fuerte en la apertura, el gamma 0DTE sube hasta el cierre, charm y vanna crecen por la tarde", "Im Tagesverlauf: Gamma-Flow stark zur Eröffnung, 0DTE-Gamma steigt bis zum Schluss, Charm und Vanna bauen sich am Nachmittag auf"],
    draw(f) {
      const R = [
        [["Flux gamma", "Gamma flow", "Flujo gamma", "Gamma-Flow"], "g", (t) => 0.95 - 0.62 * Math.sin(Math.min(1, t * 1.25) * 1.57)],
        [["Gamma 0DTE au strike", "0DTE gamma at the strike", "Gamma 0DTE en el strike", "0DTE-Gamma am Strike"], "d", (t) => 0.2 + 0.78 * t ** 2.4],
        ["Charm", "v", (t) => 0.12 + 0.8 * t ** 1.5],
        [["Vanna, si le VIX baisse", "Vanna, if VIX falls", "Vanna, si baja el VIX", "Vanna, wenn der VIX fällt"], "b", (t) => 0.16 + 0.66 * t ** 1.2],
      ];
      const lw = f.pick(200, 0);
      const rh = (f.H - 26) / 4;
      R.forEach(([n, k, g], i) => {
        const y = i * rh;
        const y1 = y + rh - 8;
        const hh = f.pick(rh - 14, rh - 30);
        f.text(0, f.wide ? y + rh / 2 + 5 : y + 15, n, { k, w: 600, max: f.pick(192, 340) });
        f.step(() => f.curve(pts(f, lw, f.W - 2, (t) => y1 - g(t) * hh, 24), k, { w: 2.6, base: y1 }).line(lw, y1, f.W, y1, "l", { w: 1 }));
      });
      [[0, "start", "9:30"], [0.5, "middle", "12:45"], [1, "end", "16:00"]].forEach(([t, a, s]) => f.text(lw + t * (f.W - lw), f.H - 3, s, { anchor: a }));
    },
  },

  /* ── Lire une carte gamma ── */
  "gm-nodes": { h: [320, 0], alt: ["Un nœud positif freine le prix ; un nœud négatif l'accélère", "A positive node slows price; a negative node speeds it up", "Un nodo positivo frena el precio; uno negativo lo acelera", "Ein positiver Node bremst den Preis, ein negativer beschleunigt ihn"], draw: (f) => regimes(f, 11) },
  "gm-weight": {
    h: [190, 0],
    alt: ["Un nœud positif de 2 milliards face à un nœud négatif de 200 millions : le premier commande", "A 2 billion positive node against a 200 million negative one: the first is in charge", "Un nodo positivo de 2.000 millones frente a uno negativo de 200 millones: manda el primero", "Ein positiver Node mit 2 Milliarden gegen einen negativen mit 200 Millionen: Der erste bestimmt"],
    draw(f) {
      bars(f, [["+GEX", 1, "pos", ["2 milliards $", "$2 billion", "2.000 M$", "2 Mrd. $"]], ["−GEX", 0.1, "neg", ["200 millions $", "$200 million", "200 M$", "200 Mio. $"]]], { lw: 90, h0: 46 });
    },
  },
  "gm-hier": {
    h: [380, 400],
    alt: ["Une carte gamma lue en hiérarchie : plafond, poche d'air, gatekeepers, prix, King Node", "A gamma map read as a hierarchy: ceiling, air pocket, gatekeepers, price, King Node", "Un mapa gamma leído por jerarquía: techo, bolsa de aire, gatekeepers, precio, King Node", "Eine Gamma-Karte als Hierarchie gelesen: Decke, Luftloch, Gatekeeper, Preis, King Node"],
    draw(f) {
      const R = [
        [0.3, "pos", null],
        [0.56, "pos", ["plafond", "ceiling", "techo", "Decke"]],
        [0.05, "q", ["poche d'air", "air pocket", "bolsa de aire", "Luftloch"]],
        [0.04, "q", null],
        [0.18, "pos", "gatekeeper"],
        [0, "w", ["le prix", "price", "el precio", "der Preis"]],
        [0.16, "neg", ["gatekeeper négatif", "negative gatekeeper", "gatekeeper negativo", "negativer Gatekeeper"]],
        [1, "g", "King Node · HGEX"],
        [0.34, "pos", ["plancher secondaire", "secondary floor", "suelo secundario", "zweiter Boden"]],
        [0.14, "pos", null],
      ];
      const rh = f.H / R.length;
      const x0 = f.pick(250, 8);
      const W = f.W - x0 - 8;
      if (f.wide) f.line(x0, 0, x0, f.H, "l", { w: 1.4 });
      R.forEach(([v, k, s], i) => {
        const y = i * rh;
        f.step(() => {
          if (k === "w") {
            f.line(0, y + rh / 2, f.W, y + rh / 2, "w", { dash: "6 5", o: 0.85 }).tag(f.pick(0, f.W), y + rh / 2, s, "w", { anchor: f.pick("start", "end") });
            return;
          }
          f.rect(x0, y + 5, Math.max(5, v * W), rh - 10, k, { rx: 4, o: k === "q" ? 0.5 : 0.85 });
          if (!s) return;
          const inside = !f.wide;
          if (inside) f.text(k === "g" ? x0 + 8 : x0 + v * W + 10, y + rh / 2 + 4.6, s, { k: k === "g" ? "ink" : k === "q" ? "m" : k, w: k === "g" ? 700 : 600, max: f.W - (k === "g" ? 20 : x0 + v * W + 12), halo: k !== "g" });
          else f.text(x0 - 14, y + rh / 2 + 5, s, { k: k === "q" ? "m" : k, w: 600, anchor: "end", max: 236 });
        }, 0.12);
      });
    },
  },
  "gm-wear": {
    h: [230, 0],
    alt: ["La vie d'un nœud : frais, testé, délivré, éteint", "The life of a node: fresh, tested, delivered, spent", "La vida de un nodo: fresco, probado, entregado, apagado", "Das Leben eines Nodes: frisch, getestet, geliefert, erloschen"],
    draw(f) {
      bars(
        f,
        [
          [["Frais", "Fresh", "Fresco", "Frisch"], 1, "pos", ["jamais touché", "never touched", "nunca tocado", "nie berührt"]],
          [["Testé", "Tested", "Probado", "Getestet"], 0.72, "u", ["a réagi, a tenu", "reacted, held", "reaccionó, aguantó", "reagierte, hielt"]],
          [["Délivré", "Delivered", "Entregado", "Geliefert"], 0.36, "g", ["le mouvement est parti", "the move has left", "el movimiento ya salió", "die Bewegung ist raus"]],
          [["Éteint", "Spent", "Apagado", "Erloschen"], 0.1, "q", ["plus rien à défendre", "nothing left to defend", "nada que defender", "nichts mehr zu verteidigen"]],
        ],
        { lw: 120, h0: 34 }
      );
    },
  },
  "gm-floor": {
    h: [330, 330],
    alt: ["Un plancher gamma qui monte de strike en strike sous un prix en hausse", "A gamma floor that climbs strike by strike under a rising price", "Un suelo gamma que sube strike a strike bajo un precio al alza", "Ein Gamma-Boden, der unter steigendem Preis von Strike zu Strike klettert"],
    draw(f) {
      const s = seq(100, 14).go(104, 8, 0.8, { floor: 98 }).go(103, 2, 0.6).go(109, 7, 0.8, { floor: 102 }).go(108, 2, 0.6).go(115, 7, 0.8, { floor: 107 }).go(113.6, 2, 0.6).go(121, 7, 0.8, { floor: 112 });
      const c = f.chart(s, { lo: 92, hi: 126, right: 1.5, draw: false });
      const D = [["J−3", "D−3", "D−3", "T−3"], ["J−2", "D−2", "D−2", "T−2"], ["J−1", "D−1", "D−1", "T−1"], ["aujourd'hui", "today", "hoy", "heute"]];
      const n = s.b.length / 4;
      [97, 101.6, 106.4, 111.6].forEach((p, j) => {
        band(f, c, p, 0.9, { from: j * n - 0.4, to: (j + 1) * n - 0.6 });
        if (j < 3) band(f, c, p, 0.12, { from: (j + 1) * n - 0.4 });
        f.text(c.X((j + 0.5) * n - 0.5), f.H - 4, D[j], { anchor: "middle", k: j === 3 ? "w" : "m", w: j === 3 ? 600 : 500 });
      });
      c.candles();
      f.step(() => f.text(6, 18, ["le plancher suit, les anciens nœuds s'éteignent", "the floor follows, old nodes fade", "el suelo sigue, los nodos viejos se apagan", "der Boden folgt, alte Nodes erlöschen"], { k: "pos", w: 600, halo: true, max: f.W - 12 }));
    },
  },
  "gm-air": {
    h: [330, 330],
    alt: ["Le prix quitte un nœud, traverse une zone vide à toute vitesse, et s'arrête au nœud suivant", "Price leaves a node, crosses an empty zone at full speed and stops at the next node", "El precio deja un nodo, cruza una zona vacía a toda velocidad y se detiene en el siguiente", "Der Preis verlässt einen Node, durchquert eine leere Zone mit vollem Tempo und stoppt am nächsten"],
    draw(f) {
      const s = seq(100, 16).go(101.6, 7, 0.8, { cap: 103, floor: 98 }).go(100.4, 5, 0.7, { cap: 103, floor: 98 }).go(102, 4, 0.6, { cap: 103 }).bar(3.6, 0.4, 0.3).bar(4, 0.5, 0.3).bar(3.8, 0.5, 0.4).bar(3.4, 0.6, 0.3).go(118, 5, 0.7, { cap: 119.4 }).go(116.8, 5, 0.7, { cap: 119.4 });
      const c = f.chart(s, { n: [0, 26], lo: 94, hi: 124, draw: false });
      band(f, c, 100, 0.8, { label: "+GEX", side: "end" });
      band(f, c, 119, 0.95, { label: "+GEX", side: "end" });
      f.rect(c.x, c.Y(115.4), c.w, c.Y(104) - c.Y(115.4), "w", { o: 0.035 });
      c.candles();
      f.step(() => f.tag(c.x + 6, c.Y(109.7), ["poche d'air", "air pocket", "bolsa de aire", "Luftloch"], "w").para(c.x + f.pick(118, 8), c.Y(109.7) + f.pick(5, 32), ["un stop ici n'est défendu par rien", "a stop here is defended by nothing", "un stop aquí no lo defiende nadie", "ein Stop hier wird von nichts verteidigt"], { w: 500, max: f.pick(320, 150), lh: 1.35 }));
    },
  },
  "gm-four": {
    h: [440, 0],
    alt: ["Quatre configurations : rug, rug inversé, nuage de +GEX, ballon de plage", "Four configurations: rug, reverse rug, +GEX cloud, beach ball", "Cuatro configuraciones: rug, rug inverso, nube de +GEX, balón de playa", "Vier Konfigurationen: Rug, umgekehrter Rug, +GEX-Wolke, Wasserball"],
    keys: [
      ["Rug : le prix perd un nœud positif et tombe dans une zone négative. La baisse s'accélère.", "Rug: price loses a positive node and falls into a negative zone. The drop speeds up.", "Rug: el precio pierde un nodo positivo y cae en una zona negativa. La bajada se acelera.", "Rug: Der Preis verliert einen positiven Node und fällt in eine negative Zone. Der Fall beschleunigt."],
      ["Rug inversé : le prix s'appuie sur un nœud positif, puis traverse du négatif au-dessus. La hausse s'accélère.", "Reverse rug: price leans on a positive node, then crosses negative above. The rally speeds up.", "Rug inverso: el precio se apoya en un nodo positivo y cruza negativo por encima. La subida se acelera.", "Umgekehrter Rug: Der Preis stützt sich auf einen positiven Node und durchquert Negatives darüber. Der Anstieg beschleunigt."],
      ["Nuage : plusieurs nœuds positifs proches. Le prix y tourne, haché.", "Cloud: several positive nodes close together. Price churns inside.", "Nube: varios nodos positivos cercanos. El precio da vueltas dentro, picado.", "Wolke: mehrere positive Nodes dicht beieinander. Der Preis kreist darin, zerhackt."],
      ["Ballon de plage : le prix s'enfonce sous un gros nœud, puis revient dessus.", "Beach ball: price sinks below a large node, then pops back above it.", "Balón de playa: el precio se hunde bajo un gran nodo y vuelve a subir sobre él.", "Wasserball: Der Preis taucht unter einen großen Node und kommt wieder darüber."],
    ],
    draw(f) {
      const H = f.pick(206, 168);
      if (!f.wide) f.H = 4 * H + 3 * 18;
      const cell = (i) => (f.wide ? { x: (i % 2) * 453, y: Math.floor(i / 2) * (H + 28), w: 427, h: H } : { x: 0, y: i * (H + 18), w: 360, h: H });
      const S = [
        [(s) => s.go(104.8, 5, 0.8, { floor: 104 }).go(107, 3, 0.7).go(104.8, 3, 0.6, { floor: 104 }).bar(-3, 0.4, 0.4).bar(-3.6, 0.4, 0.5).bar(-3.8, 0.4, 0.5).bar(-3.2, 0.5, 0.6), 109, [[103.4, 0.85], [97, -0.8]], [88, 112]],
        [(s) => s.go(97, 5, 0.8, { floor: 96 }).go(99.4, 3, 0.7).go(97.2, 3, 0.6, { floor: 96 }).bar(3, 0.4, 0.4).bar(3.6, 0.4, 0.5).bar(3.8, 0.5, 0.4).bar(3.2, 0.6, 0.5), 101, [[95.4, 0.85], [103.6, -0.8]], [90, 114]],
        [(s) => s.go(103, 4, 0.9).go(98, 4, 0.9).go(102.4, 4, 0.9).go(98.4, 4, 0.9).go(101, 3, 0.8), 100, [[104, 0.5], [101.4, 0.62], [98.8, 0.6], [96.2, 0.5]], [88, 112]],
        [(s) => s.go(102.4, 4, 0.8).bar(-3, 0.4, 0.4).bar(-3.2, 0.4, 0.5).bar(-1.4, 0.6, 1).bar(1.2, 0.5, 0.6).bar(3.2, 0.5, 0.3).bar(2.8, 0.5, 0.4).go(107, 4, 0.7), 105, [[100, 1]], [90, 111]],
      ];
      S.forEach(([go, p, B, [lo, hi]], j) => {
        const s = seq(p, 5 + j);
        go(s);
        const c = f.chart(s, { box: cell(j), lo, hi, right: 1.2, left: 2.6, draw: false });
        B.forEach(([q, v]) => band(f, c, q, v));
        c.candles();
        f.step(() => f.num(c.x + 13, c.y + 14, j + 1), 0.1);
      });
    },
  },

  /* ── Exécution & régimes ── */
  "ge-funnel": {
    h: [150, 0],
    alt: ["Trois filtres dans l'ordre : contexte, emplacement, validation", "Three filters in order: context, location, validation", "Tres filtros en orden: contexto, ubicación, validación", "Drei Filter der Reihe nach: Kontext, Ort, Bestätigung"],
    draw(f) {
      steps(
        f,
        [
          ["b", ["Contexte", "Context", "Contexto", "Kontext"], ["structure, tendance, niveaux clés", "structure, trend, key levels", "estructura, tendencia, niveles clave", "Struktur, Trend, Schlüssel-Level"]],
          ["g", ["Emplacement", "Location", "Ubicación", "Ort"], ["une thèse : « ceci, parce que cela »", "a thesis: “this, because of that”", "una tesis: «esto, porque aquello»", "eine These: „das, weil jenes“"]],
          ["pos", ["Validation", "Validation", "Validación", "Bestätigung"], ["la carte gamma confirme ou écarte", "the gamma map confirms or rejects", "el mapa gamma confirma o descarta", "die Gamma-Karte bestätigt oder verwirft"]],
        ],
        { h: 110 }
      );
    },
  },
  "ge-days": {
    h: [320, 0],
    alt: ["Trois journées : le range, la tendance, le whipsaw", "Three days: range, trend, whipsaw", "Tres jornadas: rango, tendencia, whipsaw", "Drei Tage: Range, Trend, Whipsaw"],
    draw(f) {
      const bs = f.split(3, { titles: [["1 · Range", "1 · Range", "1 · Rango", "1 · Range"], ["2 · Tendance", "2 · Trend", "2 · Tendencia", "2 · Trend"], "3 · Whipsaw"], ks: ["pos", "g", "neg"], height: 180 });
      const T = [["jouer les extrêmes", "play the extremes", "jugar los extremos", "Extreme handeln"], ["suivre, ne jamais contrer", "follow, never fade", "seguir, nunca ir en contra", "folgen, nie dagegen"], ["les extrêmes, ou rien", "the extremes, or nothing", "los extremos, o nada", "nur Extreme oder nichts"]];
      bs.forEach((b, j) => {
        const s = seq(j === 1 ? 92 : 100, 7 + j);
        if (j === 0) s.go(105, 4, 1, { cap: 107, floor: 94 }).go(96, 4, 1, { cap: 107, floor: 94 }).go(105, 4, 1, { cap: 107, floor: 94 }).go(97, 4, 1, { cap: 107, floor: 94 }).go(102, 3, 1);
        else if (j === 1) s.go(96, 3, 0.6).go(94.8, 2, 0.4).go(100.4, 4, 0.6).go(99.2, 2, 0.4).go(105, 4, 0.6).go(103.8, 2, 0.4).go(109, 4, 0.6);
        else [7, -9, 10, -11, 8, -6, 9, -10, 11, -8, 6, -9, 8].forEach((d) => s.bar(d, 1.6, 1.8));
        const c = f.chart(s, { box: { ...b, h: b.h - 26 }, lo: j === 2 ? 86 : 90, hi: j === 2 ? 116 : 112, right: 1 });
        if (j === 0) f.step(() => c.level(107, "pos", { dash: "6 5" }).level(94, "pos", { dash: "6 5" }));
        if (j === 1) f.step(() => c.line(0, 90.2, s.i, 104.4, "g", { w: 2, dash: "6 5" }));
        f.step(() => f.text(b.x + b.w / 2, b.y + b.h - 4, T[j], { anchor: "middle", k: "w", w: 600, max: b.w - 6 }));
      });
    },
  },
  "ge-band": {
    h: [290, 0],
    alt: ["Un contact valide dans la bande du nœud, puis un dépassement qui la traverse", "A valid contact inside the node's band, then an overshoot that goes through it", "Un contacto válido dentro de la banda del nodo y luego un exceso que la atraviesa", "Ein gültiger Kontakt im Band des Nodes, dann ein Durchbruch"],
    draw(f) {
      const bs = f.split(2, { titles: [["Contact valide : ça réagit dedans", "Valid contact: it reacts inside", "Contacto válido: reacciona dentro", "Gültiger Kontakt: Reaktion im Band"], ["Dépassement : ça traverse", "Overshoot: it goes through", "Exceso: la atraviesa", "Durchbruch: Es geht hindurch"]], ks: ["pos", "neg"], height: 185 });
      bs.forEach((b, j) => {
        const s = seq(114, 8).go(108, 5, 0.9).go(103.4, 4, 0.7, { floor: 100.6 });
        if (j === 0) s.raw(s.p, s.p + 0.5, 99.2, 102.2).bar(2.4, 0.5, 0.3).go(112, 5, 0.9);
        else s.bar(-3.2, 0.4, 0.4).bar(-3.4, 0.4, 0.5).bar(-2.6, 0.5, 0.5).go(88, 3, 0.8);
        const c = f.chart(s, { box: b, lo: 85, hi: 117, right: 1 });
        f.step(() => c.zone(null, null, 97, 103, j ? "neg" : "pos", { mid: "", o: 0.12 }));
        f.step(() => f.tag(b.x + 5, c.Y(100), ["strike", "strike", "strike", "Strike"], j ? "neg" : "pos"));
        f.step(() => c.glow(j ? 11 : 9, j ? 98 : 100, j ? "neg" : "pos", 32));
      });
    },
  },
  "ge-size": {
    h: [250, 0],
    alt: ["La taille suit le nombre de critères réunis", "Size follows the number of criteria met", "El tamaño sigue el número de criterios cumplidos", "Die Größe folgt der Zahl erfüllter Kriterien"],
    draw(f) {
      const C = (n) => (f.lang === 0 ? `${n} critère${n > 1 ? "s" : ""}` : f.lang === 1 ? `${n} ${n > 1 ? "criteria" : "criterion"}` : f.lang === 2 ? `${n} criterio${n > 1 ? "s" : ""}` : `${n} ${n > 1 ? "Kriterien" : "Kriterium"}`);
      bars(
        f,
        [
          [C(5), 1, "pos", ["pleine taille", "full size", "tamaño completo", "volle Größe"]],
          [C(4), 0.75, "u", ["taille normale", "normal size", "tamaño normal", "normale Größe"]],
          [C(3), 0.45, "g", ["taille réduite", "reduced size", "tamaño reducido", "reduzierte Größe"]],
          [C(2), 0.08, "q", ["on observe", "watch only", "solo observar", "nur beobachten"]],
          [C(1), 0.02, "q", ["aucun trade", "no trade", "ningún trade", "kein Trade"]],
        ],
        { lw: 120, h0: 32 }
      );
    },
  },
  "ge-align": {
    h: [230, 0],
    alt: ["Trois indices d'accord, deux sur trois, ou en désaccord", "Three indices agreeing, two out of three, or disagreeing", "Tres índices de acuerdo, dos de tres, o en desacuerdo", "Drei Indizes einig, zwei von drei oder uneinig"],
    draw(f) {
      const bs = f.split(3, { titles: [["D'accord", "In agreement", "De acuerdo", "Einig"], ["Deux sur trois", "Two out of three", "Dos de tres", "Zwei von drei"], ["En désaccord", "Disagreeing", "En desacuerdo", "Uneinig"]], ks: ["pos", "g", "neg"], height: 130 });
      const V = [[1, 0.9, 1.05], [1, 0.85, -0.25], [0.9, -0.42, 0.2]];
      const T = [["conditions réunies", "conditions met", "condiciones cumplidas", "Bedingungen erfüllt"], ["taille réduite", "reduced size", "tamaño reducido", "reduzierte Größe"], ["on passe", "skip it", "se deja pasar", "auslassen"]];
      bs.forEach((b, j) => {
        const rh = (b.h - 34) / 3;
        const x0 = b.x + 48 + (b.w - 56) * 0.32;
        ["SPX", "SPY", "QQQ"].forEach((n, i) => {
          const y = b.y + 6 + i * rh;
          const w = V[j][i] * (b.w - 56) * 0.6;
          f.text(b.x + 2, y + rh / 2 + 5, n, { k: "m", w: 600 });
          f.step(() => f.rect(w > 0 ? x0 : x0 + w, y + 5, Math.abs(w), rh - 10, w > 0 ? "pos" : "neg", { rx: 4, o: 0.85 }), 0.1);
        });
        f.line(x0, b.y + 4, x0, b.y + 4 + rh * 3, "l", { w: 1.4 });
        f.step(() => f.text(b.x + b.w / 2, b.y + b.h - 6, T[j], { anchor: "middle", k: "w", w: 600 }));
      });
    },
  },

  /* ── Flux institutionnel, dark pools ── */
  "dp-proof": {
    h: [330, 0],
    alt: ["Volume supérieur à l'open interest : une partie est forcément nouvelle. Un seul print supérieur à l'open interest le montre d'un coup", "Volume above open interest: part of it must be new. A single print above open interest shows it at once", "Volumen superior al open interest: una parte es nueva por fuerza. Un solo print superior lo muestra de golpe", "Volumen über dem Open Interest: Ein Teil muss neu sein. Ein einzelner Print darüber zeigt es sofort"],
    draw(f) {
      const bs = f.split(2, { titles: [["Volume du jour : 150", "Day's volume: 150", "Volumen del día: 150", "Tagesvolumen: 150"], ["Un seul print : 220", "A single print: 220", "Un solo print: 220", "Ein einzelner Print: 220"]], ks: ["b", "g"], height: 230 });
      bs.forEach((b, j) => {
        const v = j ? 220 : 150;
        const y1 = b.y + b.h - 6;
        const H = b.h - 24;
        const Y = (q) => y1 - (q / 240) * H;
        const w = f.pick(90, 78);
        const x = b.x + f.pick(b.w * 0.2, 14);
        f.line(b.x, y1, b.x + b.w, y1, "l", { w: 1 });
        f.step(() => f.rect(x, Y(100), w, y1 - Y(100), "q", { rx: 4, o: 0.6 }).text(x + w / 2, Y(100) - 8, "100", { k: "w", w: 700, anchor: "middle" }).text(x + w / 2, y1 - 10, "OI", { k: "w", w: 600, anchor: "middle" }));
        const x2 = x + w + f.pick(b.w * 0.12, 26);
        f.step(() => f.rect(x2, Y(v), w, y1 - Y(v), j ? "g" : "b", { rx: 4, o: 0.85 }).text(x2 + w / 2, Y(v) - 8, String(v), { k: "w", w: 700, anchor: "middle" }));
        f.step(() => f.line(b.x, Y(100), b.x + b.w, Y(100), "w", { dash: "5 5", o: 0.5 }));
        f.step(() => f.text(b.x + b.w, Y(v) + 18, j ? ["plus que tout", "more than all", "más que todo", "mehr als aller"] : ["au moins 25", "at least 25", "al menos 25", "mindestens 25"], { anchor: "end", k: j ? "g" : "b", w: 600, max: b.x + b.w - x2 - w - 6 }).text(b.x + b.w, Y(v) + 36, j ? ["l'OI d'hier", "yesterday's OI", "el OI de ayer", "OI von gestern"] : ["ouvertures", "openings", "aperturas", "Eröffnungen"], { anchor: "end", k: j ? "g" : "b", w: 600, max: b.x + b.w - x2 - w - 6 }));
      });
    },
  },
  "dp-sweep": {
    h: [270, 320],
    alt: ["Quatre millions de flux ; le filtre sweep n'en garde que 0,4 : le reste était patient", "Four million of flow; the sweep filter keeps only 0.4: the rest was patient", "Cuatro millones de flujo; el filtro sweep deja solo 0,4: el resto era paciente", "Vier Millionen Flow; der Sweep-Filter behält nur 0,4: Der Rest war geduldig"],
    draw(f) {
      const L = [[0.4, "g"], [1.5, "q"], [1.2, "q"], [0.9, "q"]];
      const H = f.H - 40;
      const x1 = f.pick(40, 14);
      const w = f.pick(110, 78);
      let y = 20;
      f.step(() => f.rect(x1, 20, w, H, "b", { rx: 6, o: 0.75 }).text(x1 + w / 2, 20 + H / 2 + 6, ["4 M$", "$4M", "4 M$", "4 Mio. $"], { k: "w", w: 700, anchor: "middle", size: 17 }));
      f.text(x1 + w / 2, f.H - 3, ["le flux", "the flow", "el flujo", "der Flow"], { anchor: "middle" });
      const x2 = f.pick(290, 132);
      const w2 = f.pick(250, 98);
      L.forEach(([v, k], i) => {
        const h = (v / 4) * H;
        const yy = y;
        f.step(() => {
          f.path(`M${x1 + w + 4} ${yy + h / 2}C${(x1 + w + x2) / 2} ${yy + h / 2} ${(x1 + w + x2) / 2} ${yy + h / 2} ${x2 - 4} ${yy + h / 2}`, "l", { w: 1.6 });
          f.rect(x2, yy + 2, w2, h - 4, k, { rx: 5, o: k === "g" ? 0.95 : 0.35 });
        });
        y += h;
      });
      const h0 = 0.1 * H;
      const x3 = f.pick(650, 268);
      f.step(() => f.arrow(x2 + w2 + 8, 20 + h0 / 2, x3 - 8, 20 + h0 / 2, "g", { w: 2.2 }).rect(x3, 20, f.pick(110, 86), h0, "g", { rx: 5 }).text(x3 + f.pick(55, 43), 20 + h0 / 2 + 5, ["0,4 M$", "$0.4M", "0,4 M$", "0,4 Mio. $"], { k: "ink", w: 700, anchor: "middle" }));
      f.step(() => f.text(x2 + w2 + f.pick(16, 8), 20 + h0 + H * 0.45, ["le reste attendait", "the rest was waiting", "el resto esperaba", "der Rest wartete"], { max: f.W - x2 - w2 - 12 }).text(x3 + f.pick(55, 43), 20 + h0 + 20, ["pressé", "in a hurry", "con prisa", "eilig"], { k: "g", w: 600, anchor: "middle" }));
    },
  },
  "dp-oi": {
    h: [320, 320],
    alt: ["Le volume bondit le jour du print ; l'open interest ne saute que le lendemain", "Volume jumps on the day of the print; open interest only jumps the next day", "El volumen salta el día del print; el open interest solo salta al día siguiente", "Das Volumen springt am Tag des Prints; das Open Interest erst am nächsten Tag"],
    draw(f) {
      const V = [22, 100, 30, 24, 58];
      const O = [18, 22, 88, 90, 34];
      const D = [["J−1", "D−1", "D−1", "T−1"], ["le print", "the print", "el print", "der Print"], ["J+1", "D+1", "D+1", "T+1"], ["J+2", "D+2", "D+2", "T+2"], ["J+3", "D+3", "D+3", "T+3"]];
      const y1 = f.H - 30;
      const y0 = 44;
      const w = f.W / 5;
      const Y = (v) => y1 - (v / 100) * (y1 - y0);
      f.line(0, y1, f.W, y1, "l", { w: 1 });
      V.forEach((v, i) => {
        f.step(() => f.rect(i * w + w * 0.24, Y(v), w * 0.52, y1 - Y(v), "b", { rx: 5, o: i === 1 ? 0.95 : 0.45 }), 0.12);
        f.text((i + 0.5) * w, f.H - 8, D[i], { anchor: "middle", k: i === 1 ? "w" : "m", w: i === 1 ? 600 : 500 });
      });
      f.step(() => f.path(O.map((v, i) => `${i ? "L" : "M"}${(i + 0.5) * w} ${Y(v)}`).join(""), "g", { w: 3 }));
      f.step(() => O.forEach((v, i) => f.dot((i + 0.5) * w, Y(v), "g", 4.5)));
      f.text(0, 16, "Volume", { k: "b", w: 600 }).text(f.pick(76, 70), 16, "Open interest", { k: "g", w: 600 });
      f.step(() => f.text(2.5 * w, Y(88) - 14, ["confirmé", "confirmed", "confirmado", "bestätigt"], { k: "g", w: 600, anchor: "middle", halo: true }).text(f.W - 2, Y(58) - 12, ["on solde", "closing out", "se cierra", "wird glattgestellt"], { anchor: "end", halo: true }));
    },
  },
  "dp-funnel": {
    h: [280, 0],
    alt: ["Cinq lentilles successives : chacune retire des données et pose une question", "Five successive lenses: each removes data and asks a question", "Cinco lentes sucesivas: cada una quita datos y plantea una pregunta", "Fünf Linsen nacheinander: Jede entfernt Daten und stellt eine Frage"],
    draw(f) {
      bars(
        f,
        [
          [["Brut", "Raw", "Bruto", "Roh"], 1, "b", ["d'où part-on ?", "what is the baseline?", "¿de dónde partimos?", "Was ist die Ausgangslage?"]],
          ["Sweeps", 0.72, "u", ["est-ce pressé ?", "is it urgent?", "¿hay prisa?", "Ist es eilig?"]],
          [["Côté ask", "Ask side", "Lado ask", "Ask-Seite"], 0.52, "u", ["qui paie pour entrer ?", "who pays to get in?", "¿quién paga por entrar?", "Wer zahlt für den Einstieg?"]],
          [["7 jours et plus", "7 days or more", "7 días o más", "7 Tage und mehr"], 0.36, "g", ["position ou 0DTE ?", "a position or 0DTE?", "¿posición o 0DTE?", "Position oder 0DTE?"]],
          [["Concentration", "Concentration", "Concentración", "Konzentration"], 0.24, "g", ["un pari ciblé ?", "a targeted bet?", "¿una apuesta dirigida?", "Eine gezielte Wette?"]],
        ],
        { lw: 150, h0: 36 }
      );
    },
  },
  "dp-terrain": {
    h: [330, 0],
    alt: ["Le même achat dans une poche d'air, puis sous un gros nœud positif", "The same buy in an air pocket, then under a large positive node", "La misma compra en una bolsa de aire y bajo un gran nodo positivo", "Derselbe Kauf in einem Luftloch und unter einem großen positiven Node"],
    draw(f) {
      const bs = f.split(2, { titles: [["Poche d'air au-dessus", "Air pocket above", "Bolsa de aire por encima", "Luftloch darüber"], ["Gros +GEX au-dessus", "Large +GEX above", "Gran +GEX por encima", "Großes +GEX darüber"]], ks: ["u", "pos"], height: 200 });
      bs.forEach((b, j) => {
        const s = seq(97, 8).go(98.6, 4, 0.7).go(97.4, 4, 0.7).go(98, 2, 0.5).bar(2.6, 0.5, 0.3);
        const x = s.i;
        if (j === 0) s.bar(3, 0.4, 0.3).bar(3.2, 0.5, 0.3).bar(-0.8, 0.5, 0.5).bar(3, 0.4, 0.3).bar(2.6, 0.5, 0.4).bar(1.4, 0.8, 0.4);
        else s.bar(0.9, 1, 0.5).bar(-0.6, 1.3, 0.5).bar(0.4, 1.2, 0.6).bar(-1.6, 0.6, 0.5).bar(-1, 0.6, 0.6).bar(-0.8, 0.5, 0.6);
        const c = f.chart(s, { box: b, lo: 92, hi: 118, right: 1, draw: false });
        if (j === 0) band(f, c, 114.6, 0.7), band(f, c, 107.6, 0.08), band(f, c, 104.4, 0.06);
        else band(f, c, 103.6, 1, { label: "+GEX", side: "end" }), band(f, c, 109, 0.2), band(f, c, 114, 0.14);
        c.candles();
        f.step(() => f.add(`<circle cx="${c.X(x)}" cy="${c.Y(99)}" r="17" class="f-buy" fill-opacity=".9"/>`).text(c.X(x), c.Y(99) + 4.6, "850", { k: "ink", anchor: "middle", w: 700 }));
      });
    },
  },
  "dp-block": {
    h: [320, 310],
    alt: ["Un bloc de 1,4 milliard a été absorbé à un prix ; plus tard, le prix y revient", "A 1.4 billion block was absorbed at a price; later, price comes back to it", "Se absorbió un bloque de 1.400 millones a un precio; más tarde el precio vuelve", "Ein Block von 1,4 Milliarden wurde zu einem Preis absorbiert; später kehrt der Preis zurück"],
    draw(f) {
      const s = seq(106, 10).go(101, 6, 1).go(100.4, 4, 0.7, { floor: 98.6 });
      const a = s.i;
      s.go(110, 9, 1).go(107, 4, 0.9).go(101, 7, 0.9, { floor: 99.4 });
      const b = s.i;
      s.go(107, 5, 0.9);
      const c = f.chart(s, { n: [0, 28], lo: 93, hi: 115 });
      const from = Math.max(c.i0, a - 2);
      f.step(() => c.level(100, "g", { from, dash: "7 6", w: 2.2 }));
      if (a >= c.i0) f.step(() => f.add(`<circle cx="${c.X(a - 1)}" cy="${c.Y(100)}" r="20" class="f-g" fill-opacity=".28"/><circle cx="${c.X(a - 1)}" cy="${c.Y(100)}" r="20" class="nofill s-g" stroke-width="2"/>`));
      f.step(() => f.tag(c.X(Math.max(a - 1, c.i0 + 3)), c.Y(100) + 40, ["bloc de 1,4 Md$, côté inconnu", "$1.4bn block, side unknown", "bloque de 1.400 M$, lado desconocido", "Block 1,4 Mrd. $, Seite unbekannt"], "g", { anchor: f.pick("middle", "start") }));
      f.step(() => (c.glow(b, 100.2, "g", 34), f.text(f.W - 4, c.Y(100) + f.pick(44, 74), ["le prix y revient", "price comes back", "el precio vuelve", "der Preis kehrt zurück"], { k: "g", anchor: "end", w: 600, halo: true })));
    },
  },
};
