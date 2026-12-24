// Les schémas de méthode : des étapes, des choix, des critères.
import { steps } from "./kit.js";

/** Une boîte et son texte, centrés. */
function box(f, x, y, w, h, [k, t, s]) {
  const n = s ? f.wrap(s, 13, w - 22).length : 0;
  const y0 = y + (h - (16 + n * 18.8)) / 2 + 13;
  f.rect(x, y, w, h, "p", { rx: 10, s: k, so: 0.75 }).text(x + w / 2, y0, t, { k, w: 700, anchor: "middle", size: 15, max: w - 16 });
  if (s) f.para(x + w / 2, y0 + 22, s, { anchor: "middle", max: w - 22, size: 13 });
}

export const PLAN = {
  "vp-chain": {
    h: [230, 0],
    alt: ["L'inventaire de la nuit mène à deux issues, et les deux renvoient aux bords de la valeur d'hier", "Overnight inventory leads to two outcomes, and both point to the edges of yesterday's value", "El inventario de la noche lleva a dos salidas, y las dos remiten a los bordes del valor de ayer", "Das Overnight-Inventar führt zu zwei Ausgängen, und beide verweisen auf die Ränder der gestrigen Value"],
    draw(f) {
      const A = ["b", ["Inventaire de la nuit", "Overnight inventory", "Inventario de la noche", "Overnight-Inventar"], ["au-dessus ou sous le VWAP ?", "above or below VWAP?", "¿por encima o por debajo del VWAP?", "über oder unter dem VWAP?"]];
      const M = [["u", ["Relais pris", "Relay taken", "Relevo tomado", "Staffel übernommen"], ["open drive, continuation", "open drive, continuation", "open drive, continuación", "Open Drive, Fortsetzung"]], ["d", ["Profits pris", "Profits taken", "Toma de beneficios", "Gewinnmitnahme"], ["flush : correction, pas tendance", "flush: correction, not trend", "flush: corrección, no tendencia", "Flush: Korrektur, kein Trend"]]];
      const Z = ["g", ["Ouvre le footprint ici", "Open the footprint here", "Abre el footprint aquí", "Footprint hier öffnen"], ["VAH, VAL ou nPOC de la veille", "yesterday's VAH, VAL or nPOC", "VAH, VAL o nPOC de ayer", "VAH, VAL oder nPOC von gestern"]];
      if (f.wide) {
        const w = 256;
        f.step(() => box(f, 0, 68, w, 94, A));
        M.forEach((m, i) => f.step(() => (box(f, 312, i * 124, w, 94, m), f.arrow(w + 6, 100 + i * 30, 306, 47 + i * 124, "m"))));
        f.step(() => {
          box(f, 624, 68, w, 94, Z);
          f.arrow(574, 47, 618, 100, "m").arrow(574, 171, 618, 130, "m");
        });
        f.H = 222;
      } else {
        f.step(() => box(f, 0, 0, f.W, 78, A));
        M.forEach((m, i) => f.step(() => (box(f, i * 185, 110, 175, 100, m), f.arrow(110 + i * 140, 82, 88 + i * 185, 105, "m"))));
        f.step(() => (box(f, 0, 242, f.W, 78, Z), f.arrow(88, 214, 120, 237, "m").arrow(272, 214, 240, 237, "m")));
        f.H = 322;
      }
    },
  },
  "cvd-tri": {
    h: [200, 0],
    alt: ["Où, quoi, qui : le profil, le footprint et le CVD, réunis au même prix", "Where, what, who: profile, footprint and CVD, together at the same price", "Dónde, qué, quién: el perfil, el footprint y el CVD, juntos en el mismo precio", "Wo, was, wer: Profil, Footprint und CVD, vereint am selben Preis"],
    draw(f) {
      const L = [
        ["b", ["Où", "Where", "Dónde", "Wo"], ["Volume profile : le niveau vaut-il quelque chose ?", "Volume profile: does the level mean anything?", "Volume profile: ¿vale algo el nivel?", "Volume Profile: Hat das Level Bedeutung?"]],
        ["g", ["Quoi", "What", "Qué", "Was"], ["Footprint : absorption, ou imbalances ?", "Footprint: absorption or imbalances?", "Footprint: ¿absorption o imbalances?", "Footprint: Absorption oder Imbalances?"]],
        ["v", ["Qui", "Who", "Quién", "Wer"], ["CVD : l'agression confirme-t-elle ?", "CVD: does aggression confirm?", "CVD: ¿confirma la agresión?", "CVD: Bestätigt die Aggression?"]],
      ];
      const T = ["les trois au même prix : un trade possible", "all three at the same price: a possible trade", "los tres en el mismo precio: un trade posible", "alle drei am selben Preis: ein möglicher Trade"];
      const w = f.pick(272, f.W);
      const h = f.pick(104, 80);
      L.forEach((b, i) => f.step(() => box(f, f.pick(i * 304, 0), f.pick(0, i * 94), w, h, b)));
      const y = f.pick(h, 3 * 94 - 14);
      f.step(() => {
        if (f.wide) f.path(`M136 ${h + 8}v18h608v-18M440 ${h + 8}v34`, "u", { w: 2 });
        else f.arrow(f.W / 2, y + 4, f.W / 2, y + 24, "u", { w: 2 });
        const yb = f.pick(h + 46, y + 28);
        f.rect(f.pick(210, 0), yb, f.pick(460, f.W), 40, "u", { rx: 10, o: 0.14, s: "u" }).text(f.W / 2, yb + 25.5, T, { k: "u", w: 700, anchor: "middle", size: f.pick(15, 14), max: f.pick(440, 340) });
        f.H = yb + 44;
      });
    },
  },
  "fp-steps": {
    h: [160, 0],
    alt: ["Quatre étapes : thèse, ouvrir, lire, décider", "Four steps: thesis, open, read, decide", "Cuatro pasos: tesis, abrir, leer, decidir", "Vier Schritte: These, öffnen, lesen, entscheiden"],
    draw(f) {
      steps(f, [
        ["b", ["1 · Thèse", "1 · Thesis", "1 · Tesis", "1 · These"], ["quel niveau, et pourquoi", "which level, and why", "qué nivel y por qué", "welches Level und warum"]],
        ["v", ["2 · Ouvrir", "2 · Open", "2 · Abrir", "2 · Öffnen"], ["le footprint à ce prix", "the footprint at that price", "el footprint en ese precio", "den Footprint an diesem Preis"]],
        ["g", ["3 · Lire", "3 · Read", "3 · Leer", "3 · Lesen"], ["diagonale, delta, forme", "diagonal, delta, shape", "diagonal, delta, forma", "Diagonale, Delta, Form"]],
        ["u", ["4 · Décider", "4 · Decide", "4 · Decidir", "4 · Entscheiden"], ["la thèse tient, ou elle tombe", "the thesis stands, or falls", "la tesis se sostiene o cae", "die These steht oder fällt"]],
      ], { h: 104 });
    },
  },
  "bk-tree": {
    h: [330, 0],
    alt: ["Le prix traverse le niveau : trois lectures, deux trades possibles, et une absence de trade", "Price crosses the level: three readings, two possible trades, and no trade", "El precio cruza el nivel: tres lecturas, dos trades posibles y ningún trade", "Der Preis durchquert das Level: drei Lesarten, zwei mögliche Trades und kein Trade"],
    draw(f) {
      const top = ["Le prix traverse le niveau", "Price crosses the level", "El precio cruza el nivel", "Der Preis durchquert das Level"];
      const C = [
        ["u", ["Il est accepté", "It is accepted", "Es aceptado", "Er wird akzeptiert"], ["imbalances empilées, delta aligné, clôture au-delà", "stacked imbalances, aligned delta, close beyond", "imbalances apilados, delta alineado, cierre más allá", "gestapelte Imbalances, Delta passt, Schluss dahinter"], ["Achat au retest tenu", "Buy the held retest", "Compra en el retest sostenido", "Kauf beim gehaltenen Retest"]],
        ["q", ["Ce n'est pas net", "It isn't clear", "No está claro", "Es ist unklar"], ["signaux mêlés, milieu de range", "mixed signals, mid-range", "señales mezcladas, mitad del rango", "gemischte Signale, Mitte der Range"], ["Pas de trade", "No trade", "Ningún trade", "Kein Trade"]],
        ["d", ["Il est rejeté", "It is rejected", "Es rechazado", "Er wird abgewiesen"], ["absorption au-delà, delta qui diverge, retour rapide", "absorption beyond, diverging delta, quick return", "absorción más allá, delta divergente, regreso rápido", "Absorption dahinter, divergierendes Delta, schnelle Rückkehr"], ["Vente après le retour", "Sell after the return", "Venta tras el regreso", "Verkauf nach der Rückkehr"]],
      ];
      const tw = f.pick(300, f.W);
      f.step(() => f.rect((f.W - tw) / 2, 0, tw, 46, "g", { rx: 10, o: 0.13, s: "g" }).text(f.W / 2, 28.5, top, { k: "g", w: 700, anchor: "middle", size: 15.5, max: tw - 16 }));
      if (f.wide) {
        const w = 272;
        C.forEach(([k, t, s, r], i) => f.step(() => {
          const x = i * 304;
          f.arrow(f.W / 2 + (i - 1) * 60, 50, x + w / 2, 84, k === "q" ? "m" : k);
          box(f, x, 90, w, 116, [k === "q" ? "m" : k, t, s]);
          f.arrow(x + w / 2, 210, x + w / 2, 240, k === "q" ? "m" : k);
          f.rect(x, 246, w, 48, k, { rx: 10, o: k === "q" ? 0.25 : 0.85 }).text(x + w / 2, 275.5, r, { k: k === "q" ? "w" : "ink", w: 700, anchor: "middle", size: 15, max: w - 14 });
        }));
        f.H = 298;
      } else {
        C.forEach(([k, t, s, r], i) => f.step(() => {
          const y = 70 + i * 150;
          f.arrow(f.W / 2, y - 20, f.W / 2, y - 4, k === "q" ? "m" : k);
          box(f, 0, y, f.W, 78, [k === "q" ? "m" : k, t, s]);
          f.rect(0, y + 84, f.W, 40, k, { rx: 10, o: k === "q" ? 0.25 : 0.85 }).text(f.W / 2, y + 109, r, { k: k === "q" ? "w" : "ink", w: 700, anchor: "middle", size: 15 });
        }));
        f.H = 70 + 3 * 150 - 22;
      }
    },
  },
  "ms-roles": {
    h: [200, 0],
    alt: ["H1 pour la direction, M5 pour l'endroit, M1 pour le moment", "H1 for direction, M5 for location, M1 for timing", "H1 para la dirección, M5 para el lugar, M1 para el momento", "H1 für die Richtung, M5 für den Ort, M1 für den Zeitpunkt"],
    draw(f) {
      steps(f, [
        ["b", ["H1 · le sens", "H1 · direction", "H1 · el sentido", "H1 · die Richtung"], ["structure externe", "external structure", "estructura externa", "externe Struktur"]],
        ["g", ["M5 · l'endroit", "M5 · location", "M5 · el lugar", "M5 · der Ort"], ["où en est-on dans la jambe ?", "where are we in the leg?", "¿en qué punto del tramo estamos?", "wo stehen wir im Bein?"]],
        ["u", ["M1 · le moment", "M1 · timing", "M1 · el momento", "M1 · der Zeitpunkt"], ["CHOCH dans le sens du H1", "CHOCH in the H1 direction", "CHOCH a favor del H1", "CHOCH in Richtung des H1"]],
      ], { h: 100 });
      const t = ["un CHOCH M1 contre le H1 ne casse pas le biais", "an M1 CHOCH against H1 doesn't break the bias", "un CHOCH de M1 contra el H1 no rompe el sesgo", "ein M1-CHOCH gegen den H1 bricht den Bias nicht"];
      const y = f.wide ? f.H - 14 : f.H + 28;
      if (!f.wide) f.H += 38;
      f.step(() => f.text(f.W / 2, y, t, { k: "d", w: 600, anchor: "middle", max: f.W - 6 }));
    },
  },
  "lp-rank": {
    h: [240, 260],
    alt: ["Deux pools départagés par trois critères : la taille, la dette, l'alignement", "Two pools separated by three criteria: size, debt, alignment", "Dos pools decididos por tres criterios: tamaño, deuda, alineación", "Zwei Pools, entschieden durch drei Kriterien: Größe, Schuld, Ausrichtung"],
    draw(f) {
      const R = [
        [["Taille", "Size", "Tamaño", "Größe"], ["le plus de stops", "most stops", "más stops", "die meisten Stops"], 1, 0],
        [["Dette", "Debt", "Deuda", "Schuld"], ["jamais encore purgé", "never purged yet", "nunca purgado aún", "noch nie geleert"], 1,1],
        [["Alignement", "Alignment", "Alineación", "Ausrichtung"], ["dans le sens du biais", "with the bias", "a favor del sesgo", "in Richtung des Bias"], 1,0],
      ];
      const x0 = f.pick(330, 170);
      const cw = (f.W - x0) / 2;
      const rh = f.pick(48, 54);
      const X = (j) => x0 + (j + 0.5) * cw;
      f.text(X(0), 18, "BSL", { k: "g", w: 700, anchor: "middle", size: 16 }).text(X(1), 18, "SSL", { k: "v", w: 700, anchor: "middle", size: 16 });
      R.forEach(([n, s, a, b], i) => f.step(() => {
        const y = 34 + i * (rh + 8);
        f.rect(0, y, f.W, rh, "p", { rx: 9 }).text(16, y + rh / 2 - 2, n, { k: "w", w: 700, size: 15 }).text(16, y + rh / 2 + 16, s, { max: x0 - 24 });
        [a, b].forEach((v, j) => (v ? f.dot(X(j), y + rh / 2, j ? "v" : "g", 8) : f.ring(X(j), y + rh / 2, "q", 7)));
      }));
      const y = 34 + 3 * (rh + 8) + 8;
      f.step(() => f.tag(X(0), y + 12, "DOL", "g", { anchor: "middle", solid: true, size: 14 }).text(X(1), y + 17, "1 / 3", { k: "q", anchor: "middle", w: 600 }).text(16, y + 17, f.pick(["la cible du jour, une seule à la fois", "today's target, one at a time", "el objetivo del día, uno a la vez", "das Tagesziel, immer nur eines"], ["une cible à la fois", "one target at a time", "un objetivo a la vez", "ein Ziel zur Zeit"]), {}));
      f.H = y + 28;
    },
  },
};
