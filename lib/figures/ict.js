// Les figures du parcours ICT : structure, liquidité, FVG, order blocks, rejection blocks.
import { seq } from "./kit.js";

export const ICT = {
  /* ── Market structure ── */
  "ms-swing": {
    h: [270, 0],
    alt: ["Un swing high que le prix revient respecter, et une mèche isolée jamais retestée", "A swing high price comes back to respect, and an isolated wick never retested", "Un swing high que el precio vuelve a respetar y una mecha aislada nunca retesteada", "Ein Swing High, das der Preis später respektiert, und ein einzelner, nie wieder getesteter Docht"],
    draw(f) {
      const [a, b] = f.split(2, { titles: [["Un swing qui compte", "A swing that matters", "Un swing que cuenta", "Ein Swing, der zählt"], ["Du bruit", "Noise", "Ruido", "Rauschen"]], ks: ["u", "m"], height: 170 });
      let s = seq(100, 6).go(106, 4, 1.4).go(116, 4, 1.4);
      const h = s.i;
      s.go(108, 4, 1.4, { cap: 116.5 }).go(114.6, 5, 1.2, { cap: 116.6 });
      const r = s.i;
      s.bar(-3, 1.6, 0.8).go(102, 4, 1.4);
      const p = Math.max(s.hi(h), s.hi(h + 1));
      let c = f.chart(s, { box: a, pad: [0.34, 0.05] });
      f.step(() => c.level(p, "g", { from: h - 1, dash: "6 5" }).tag(h, p, "Swing high", "g"));
      f.step(() => c.ring(r, p - 0.4, "u", 12).note(r, p, ["revenu, respecté", "retested, respected", "retesteado, respetado", "getestet, respektiert"], { k: "u", gap: 22, dx: f.pick(0, 6) }));
      s = seq(107, 11).go(108.5, 4, 1.3).go(107, 3, 1.3);
      const o = s.p;
      s.raw(o, o + 9, o - 1, o + 0.8);
      const w = s.i;
      s.go(104, 5, 1.3, { cap: 110 }).go(100, 5, 1.3, { cap: 108 });
      c = f.chart(s, { box: b, pad: [0.3, 0.05] });
      f.step(() => c.note(w, o + 9, ["mèche isolée, jamais revue", "isolated wick, never seen again", "mecha aislada, nunca revisitada", "einzelner Docht, nie wieder besucht"], { max: b.w - 20, dx: f.pick(0, 20) }).ring(w, o + 9, "m", 7));
    },
  },
  "ms-close": {
    h: [250, 0],
    alt: ["Une clôture au-dessus du dernier swing high est un BOS ; une mèche seule est un test", "A close above the last swing high is a BOS; a wick alone is a test", "Un cierre por encima del último swing high es un BOS; solo una mecha es un test", "Ein Schlusskurs über dem letzten Swing High ist ein BOS, ein Docht allein nur ein Test"],
    draw(f) {
      const bs = f.split(2, { titles: [["Le corps clôture au-dessus : BOS", "Body closes above: BOS", "El cuerpo cierra por encima: BOS", "Körper schließt darüber: BOS"], ["La mèche seule dépasse : un test", "Only the wick goes through: a test", "Solo pasa la mecha: un test", "Nur der Docht geht darüber: ein Test"]], ks: ["u", "d"], height: 160 });
      bs.forEach((box, j) => {
        const s = seq(100, 4).go(110, 5, 1.3, { cap: 111 });
        const h = s.i;
        s.go(104, 4, 1.3, { cap: 110.5 }).go(108.5, 4, 1.1, { cap: 110.5 });
        const L = s.hi(s.ext(1, 0, h + 2));
        if (j === 0) s.bar(6, 1, 0.8).go(118, 3, 1.2);
        else s.raw(s.p, L + 4.5, s.p - 1, s.p + 0.6).go(102, 4, 1.3, { cap: 109 });
        const x = h + 9;
        const c = f.chart(s, { box, lo: 97, hi: 121 });
        f.step(() => c.level(L, "g", { from: h - 1 }));
        f.step(() => (j === 0 ? c.tag(x, s.hi(x), "BOS", "u", { gap: -4, dx: -34 }) : c.ring(x, L + 3.4, "d", 11).tag(x, L + 4.5, ["pas de BOS", "no BOS", "no hay BOS", "kein BOS"], "d", { gap: 24 })));
      });
    },
  },
  "ms-choch": {
    h: [310, 300],
    alt: ["Une tendance haussière par sommets et creux croissants, puis une clôture sous le dernier creux : CHOCH", "An uptrend of higher highs and higher lows, then a close below the last low: CHOCH", "Una tendencia alcista de máximos y mínimos crecientes y luego un cierre bajo el último mínimo: CHOCH", "Ein Aufwärtstrend aus höheren Hochs und Tiefs, dann ein Schlusskurs unter dem letzten Tief: CHOCH"],
    draw(f) {
      const s = seq(100, 3).go(108, 6, 1.2);
      const h1 = s.i;
      s.go(103.5, 4, 1, { floor: 102.5 });
      const l1 = s.i;
      s.go(115, 6, 1.2);
      const h2 = s.i;
      s.go(110, 4, 1, { floor: 109 });
      const l2 = s.i;
      s.go(121, 6, 1.2);
      const h3 = s.i;
      s.go(116.5, 4, 1, { floor: 115.5 });
      const l3 = s.ext(-1, h3 + 1);
      s.go(119, 3, 0.9);
      s.bar(-5.4, 0.6, 0.9);
      const x = s.i;
      s.go(108, 5, 1.2);
      const c = f.chart(s, { n: [0, 24], lo: 97, hi: 127, right: 3 });
      for (const [i, sd] of [[h1, 1], [l1, -1], [h2, 1], [l2, -1], [h3, 1], [l3, -1]]) if (i > c.i0) f.step(() => c.tag(s.ext(sd, Math.max(0, i - 1), Math.min(s.i, i + 1)), sd > 0 ? Math.max(s.hi(i), s.hi(i + 1)) : Math.min(s.lo(i), s.lo(i - 1)), sd > 0 ? "HH" : "HL", "u", { side: sd, gap: 15, size: 12 }), 0.1);
      f.step(() => c.level(s.lo(l3), "g", { from: l3 }));
      f.step(() => c.glow(x, s.lo(l3) - 1.5, "d", 40).tag(x, s.lo(l3) - 1.6, "CHOCH", "d", { gap: 0, dx: 12, anchor: "start", solid: true }));
    },
  },
  "ms-scales": {
    h: [320, 330],
    alt: ["Une structure externe et, dans une seule de ses jambes, une structure interne complète", "An external structure and, inside just one of its legs, a full internal structure", "Una estructura externa y, dentro de una sola de sus piernas, una estructura interna completa", "Eine externe Struktur und in nur einem ihrer Beine eine vollständige interne Struktur"],
    draw(f) {
      const s = seq(100, 8).go(112, 9, 1.6);
      const a = s.i;
      s.go(104, 7, 1.4, { floor: 103 });
      const b = s.i;
      s.go(109, 4, 1.1).go(107, 3, 0.9).go(114, 5, 1.1).go(111.6, 3, 0.9).go(121, 6, 1.2);
      const e = s.i;
      s.go(112, 8, 1.6).go(116, 4, 1.4);
      const c = f.chart(s, { n: [0, 36], lo: 97, hi: 126 });
      const z = s.i;
      f.step(() => {
        f.rect(c.X(b - 0.6), c.Y(s.hi(e) + 1.2), c.X(e + 0.6) - c.X(b - 0.6), c.Y(s.lo(b) - 1.2) - c.Y(s.hi(e) + 1.2), "u", { o: 0.1, rx: 6, s: "u", so: 0.7 });
        f.text(c.X(b - 0.6) + 8, c.Y(s.hi(e) + 1.2) + 18, ["Structure interne", "Internal structure", "Estructura interna", "Interne Struktur"], { k: "u", w: 600 });
      });
      f.step(() => {
        const P = [[0, 100], [a, s.hi(a)], [b, s.lo(b)], [e, s.hi(e)], [z - 4, s.lo(z - 4)], [z, s.p]].filter(([i]) => i >= c.i0);
        for (let i = 1; i < P.length; i++) c.line(P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], "w", { w: 2.2, dash: "7 6", o: 0.75 });
        f.text(f.pick(c.X(a) - 10, 8), f.pick(c.Y(s.hi(a)) - 14, f.H - 12), ["Structure externe", "External structure", "Estructura externa", "Externe Struktur"], { k: "w", w: 600, anchor: f.pick("middle", "start") });
      });
    },
  },
  "ms-sweep": {
    h: [270, 0],
    alt: ["La même cassure de structure, avec un sweep avant, puis sans sweep", "The same structure break, with a sweep before it, then without", "La misma ruptura de estructura, con un sweep previo y sin él", "Derselbe Strukturbruch, einmal nach einem Sweep, einmal ohne"],
    draw(f) {
      const [a, b] = f.split(2, { titles: [["Sweep, puis cassure", "Sweep, then break", "Sweep y luego ruptura", "Sweep, dann Bruch"], ["Cassure sans sweep", "Break without a sweep", "Ruptura sin sweep", "Bruch ohne Sweep"]], ks: ["u", "g"], height: 175 });
      const s = seq(108, 5).go(103, 5, 1.1);
      const L = Math.min(s.lo(), s.lo(s.i - 1));
      const l = s.i;
      s.go(109, 5, 1.1);
      const h = s.ext(1, l);
      s.go(104.5, 4, 1, { floor: L + 0.6 }).raw(104.5, 105.4, L - 3.6, 104.2);
      const w = s.i;
      s.bar(3.4, 0.6, 0.4).bar(4, 0.8, 0.5).go(116, 3, 1);
      let c = f.chart(s, { box: a, lo: 96, hi: 120 });
      f.step(() => c.level(L, "v", { from: l - 1, to: w + 1, dash: "6 5" }).stops(l, w, L, -1, "v", 20));
      f.step(() => c.glow(w, L - 2, "v", 34).tag(w, L - 3.6, "Sweep", "v", { side: -1, gap: 14 }));
      f.step(() => c.level(s.hi(h), "u", { from: h, to: w + 3 }).tag(w + 2, s.hi(h), "BOS", "u", { gap: 14, dx: -26, size: 12 }));
      const s2 = seq(101, 9).go(107, 6, 1.1).go(104, 4, 0.9);
      const m = s2.i;
      s2.go(108.6, 5, 0.8).go(116, 6, 1.1);
      c = f.chart(s2, { box: b, lo: 96, hi: 120 });
      const h2 = s2.ext(1, 2, m);
      f.step(() => c.level(s2.hi(h2), "g", { from: h2, to: m + 7 }).tag(m + 6, s2.hi(h2), "BOS", "g", { gap: 14, dx: -30, size: 12 }));
      f.step(() => f.text(b.x + b.w / 2, b.y + b.h - 14, ["rien n'a été pris avant", "nothing was taken before", "no se tomó nada antes", "vorher wurde nichts geholt"], { anchor: "middle" }));
    },
  },

  /* ── Liquidity pools ── */
  "lp-range": {
    h: [290, 280],
    alt: ["Un range avec des stops au-dessus et en dessous", "A range with stops above and below", "Un rango con stops por encima y por debajo", "Eine Range mit Stops darüber und darunter"],
    draw(f) {
      const s = seq(105, 12).go(110, 5, 1.4, { cap: 111, floor: 99 }).go(100, 7, 1.4, { cap: 111, floor: 99 }).go(110, 7, 1.4, { cap: 111, floor: 99 }).go(100.5, 6, 1.4, { cap: 111, floor: 99 }).go(107, 5, 1.4, { cap: 111, floor: 99 });
      const c = f.chart(s, { n: [0, 26], lo: 94, hi: 116, right: 4 });
      const a = c.i0;
      f.step(() => c.level(111, "g", { dash: "7 6" }).stops(a, s.i + 3, 111, 1, "g", f.pick(46, 24)));
      f.step(() => f.tag(c.x + 4, c.Y(111) - 34, ["BSL · stops d'achat", "BSL · buy stops", "BSL · stops de compra", "BSL · Kauf-Stops"], "g"));
      f.step(() => c.level(99, "v", { dash: "7 6" }).stops(a, s.i + 3, 99, -1, "v", f.pick(46, 24)));
      f.step(() => f.tag(c.x + 4, c.Y(99) + 34, ["SSL · stops de vente", "SSL · sell stops", "SSL · stops de venta", "SSL · Verkaufs-Stops"], "v"));
    },
  },
  "lp-eqh": {
    h: [280, 280],
    alt: ["Deux sommets égaux, des stops au-dessus, un sweep, puis un rejet", "Two equal highs, stops above, a sweep, then a rejection", "Dos máximos iguales, stops por encima, un sweep y luego un rechazo", "Zwei gleiche Hochs, Stops darüber, ein Sweep, dann eine Abweisung"],
    draw(f) {
      const s = seq(98, 15).go(109, 6, 1.2, { cap: 110 });
      const a = s.i;
      s.go(102, 6, 1.2, { cap: 110 }).go(109, 6, 1.2, { cap: 110 });
      const b = s.i;
      s.go(103, 5, 1.2, { cap: 110 }).go(108.4, 4, 1, { cap: 110 }).raw(108.4, 115, 107.6, 108.8);
      const w = s.i;
      s.bar(-4, 0.8, 0.8).bar(-3, 0.6, 0.8).go(97, 4, 1.2);
      const c = f.chart(s, { n: [0, 25], lo: 93, hi: 120 });
      f.step(() => c.level(110, "g", { from: Math.max(a, c.i0) - 1, to: w + 1, dash: "7 6" }).stops(Math.max(a, c.i0), w, 110, 1, "g", 30).ring(b, 109.8, "g", 10));
      if (a > c.i0) f.step(() => c.ring(a, 109.8, "g", 10), 0);
      f.step(() => c.tag(b, 110, "EQH", "g", { gap: 34 }));
      f.step(() => c.glow(w, 113, "g", 38).tag(w, 115, "Sweep", "g", { gap: 14, solid: true }));
      f.step(() => f.text(f.W - 2, c.Y(103), ["rejet", "rejection", "rechazo", "Abweisung"], { k: "d", w: 600, anchor: "end", halo: true }));
    },
  },
  "lp-sweep": {
    h: [270, 0],
    alt: ["Un sweep : la mèche passe, le corps revient. Une cassure : le corps clôture dessous et enchaîne", "A sweep: the wick goes through, the body comes back. A break: the body closes below and continues", "Un sweep: pasa la mecha, el cuerpo vuelve. Una ruptura: el cuerpo cierra por debajo y continúa", "Ein Sweep: Der Docht geht durch, der Körper kommt zurück. Ein Bruch: Der Körper schließt darunter und läuft weiter"],
    draw(f) {
      const bs = f.split(2, { titles: [["Sweep : le corps revient dedans", "Sweep: the body comes back", "Sweep: el cuerpo vuelve dentro", "Sweep: Der Körper kehrt zurück"], ["Cassure : le corps clôture dessous", "Break: the body closes below", "Ruptura: el cuerpo cierra debajo", "Bruch: Der Körper schließt darunter"]], ks: ["u", "d"], height: 175 });
      bs.forEach((box, j) => {
        const s = seq(112, 7).go(103, 6, 1.2, { floor: 102 }).go(108, 5, 1.1).go(103.6, 4, 1, { floor: 102.4 });
        const l = 6;
        if (j === 0) s.raw(103.6, 104.4, 98, 104.2).bar(3, 0.8, 0.4).bar(3.4, 0.8, 0.5).go(114, 4, 1.1);
        else s.bar(-3.6, 0.6, 0.9).bar(-2.6, 0.8, 0.8).go(92, 4, 1.1);
        const c = f.chart(s, { box, lo: 89, hi: 116 });
        const x = 15;
        f.step(() => c.level(102, "v", { from: l - 1, dash: "7 6" }).stops(l, j ? x : x, 102, -1, "v", 18));
        f.step(() => f.tag(box.x + 4, c.Y(102) + 30, "SSL", "v"));
        f.step(() => (j === 0 ? c.glow(x, 99.6, "v", 36).ring(x, 103.8, "u", 10) : c.glow(x, 101, "d", 36).ring(x, 100.2, "d", 10)));
      });
    },
  },
  "lp-cycle": {
    h: [330, 330],
    alt: ["Le cycle complet : sweep de la SSL, CHOCH, puis trajet jusqu'à la BSL", "The full cycle: SSL sweep, CHOCH, then the run to BSL", "El ciclo completo: sweep de la SSL, CHOCH y recorrido hasta la BSL", "Der komplette Zyklus: Sweep der SSL, CHOCH, dann der Weg zur BSL"],
    keys: [
      ["Le prix prend les stops sous les creux.", "Price takes the stops below the lows.", "El precio se lleva los stops bajo los mínimos.", "Der Preis holt die Stops unter den Tiefs."],
      ["Il clôture au-dessus du dernier sommet interne : la structure a cédé.", "It closes above the last internal high: structure gave way.", "Cierra por encima del último máximo interno: la estructura cedió.", "Er schließt über dem letzten internen Hoch: Die Struktur hat nachgegeben."],
      ["Il va chercher les stops d'en face : le DOL est atteint.", "It goes for the stops on the other side: the DOL is reached.", "Va a buscar los stops de enfrente: se alcanza el DOL.", "Er holt die Stops auf der anderen Seite: Der DOL ist erreicht."],
    ],
    draw(f) {
      const s = seq(112, 18).go(117, 4, 1.2, { cap: 118 });
      const t = s.i;
      s.go(107, 6, 1.2, { floor: 104 }).go(105, 2, 0.6, { floor: 104 });
      const l = s.i;
      s.go(110, 4, 1);
      const h = s.ext(1, l);
      s.go(105.4, 4, 0.9, { floor: 104.3 }).raw(105.4, 106, 99.6, 104.8);
      const w = s.i;
      s.bar(3, 0.5, 0.4).bar(4, 0.8, 0.4);
      const x = s.i;
      s.go(110.6, 3, 0.8, { floor: 109 }).go(116.6, 6, 1.1, { cap: 117.6 }).raw(116.6, 121, 115.8, 119.6);
      const e = s.i;
      s.go(116, 3, 1);
      const c = f.chart(s, { n: [0, 30], lo: 95, hi: 125 });
      f.step(() => c.level(104, "v", { from: Math.max(c.i0, l - 2), to: w + 1, dash: "7 6" }).stops(Math.max(c.i0, l), w, 104, -1, "v", 16).tag(Math.max(c.i0 + 2, l - 2), 104, "SSL", "v", { side: -1, gap: 26 }));
      f.step(() => c.level(118, "g", { from: Math.max(c.i0, t), to: e, dash: "7 6" }).stops(Math.max(c.i0, t), e, 118, 1, "g", 32).tag(Math.max(c.i0 + 2, t + 1), 118, "BSL", "g", { gap: 30 }));
      f.step(() => c.glow(w, 101, "v", 34).num(w, 99.6, 1, { side: -1, gap: 14 }));
      f.step(() => c.level(s.hi(h), "u", { from: h, to: x + 1 }).num(x, s.hi(x), 2, { gap: 16, dx: -4 }));
      f.step(() => c.glow(e, 119.6, "g", 34).num(e, 121, 3, { gap: 15 }));
    },
  },

  /* ── Fair value gaps ── */
  "fvg-anatomy": {
    h: [330, 380],
    alt: ["Les trois bougies d'un FVG : la zone va de la mèche haute de la première à la mèche basse de la troisième", "The three candles of an FVG: the zone runs from the first candle's upper wick to the third's lower wick", "Las tres velas de un FVG: la zona va de la mecha superior de la primera a la mecha inferior de la tercera", "Die drei Kerzen eines FVG: Die Zone reicht vom oberen Docht der ersten bis zum unteren Docht der dritten"],
    keys: [
      ["Le displacement : un corps plein, au moins une fois et demie ses voisines, né d'un niveau (sweep, OB, news).", "The displacement: a full body, at least one and a half times its neighbours, born from a level (sweep, OB, news).", "El displacement: un cuerpo lleno, al menos una vez y media sus vecinas, nacido en un nivel (sweep, OB, noticia).", "Das Displacement: ein voller Körper, mindestens anderthalbmal so groß wie die Nachbarn, an einem Level entstanden (Sweep, OB, News)."],
      ["La taille : deux ticks sur NQ en 1 minute, c'est du bruit. Compare toujours à l'ATR de ton unité.", "The size: two ticks on a 1-minute NQ chart is noise. Always compare with the ATR of your timeframe.", "El tamaño: dos ticks en NQ a 1 minuto es ruido. Compara siempre con el ATR de tu temporalidad.", "Die Größe: Zwei Ticks im NQ auf 1 Minute sind Rauschen. Vergleiche immer mit dem ATR deiner Zeiteinheit."],
      ["Le CE : la moitié exacte du gap, le niveau interne à surveiller en premier.", "The CE: the exact midpoint of the gap, the internal level to watch first.", "El CE: la mitad exacta del gap, el nivel interno que se vigila primero.", "Der CE: die exakte Mitte des Gaps, das interne Level, auf das du zuerst achtest."],
    ],
    draw(f) {
      const s = seq(100, 2).raw(100, 106, 98, 104).raw(104, 126, 103, 125).raw(125, 134, 117, 131);
      const c = f.chart(s, { lo: 95, hi: 137, right: f.pick(5.2, 2.6), left: f.pick(1.1, 0.2), cw: 0.3 });
      const [g0, g1] = [106, 117];
      f.step(() => c.zone(0, null, g0, g1, "u", { mid: "" }));
      f.step(() => {
        c.level(g1, "w", { from: 1.4, w: 1.4, o: 0.7 }).level(g0, "w", { from: -0.3, w: 1.4, o: 0.7 });
        const x = c.x + c.w - 4;
        f.text(x, c.Y(g1) - 7, ["bas de la bougie 3", "low of candle 3", "mínimo de la vela 3", "Tief der Kerze 3"], { anchor: "end", halo: true });
        f.text(x, c.Y(g0) + 18, ["haut de la bougie 1", "high of candle 1", "máximo de la vela 1", "Hoch der Kerze 1"], { anchor: "end", halo: true });
      });
      f.step(() => {
        for (const [i, y] of [[0, 98], [1, 103], [2, 117]]) f.text(c.X(i), i === 2 ? c.Y(134) - 9 : c.Y(y) + 20, String(i + 1), { anchor: "middle", size: 16, k: "w", w: 600, halo: true });
      });
      f.step(() => f.num(c.X(1) - f.pick(34, 26), c.Y(122), 1));
      f.step(() => f.num(c.X(2) + f.pick(60, 34), c.Y(114.4), 2));
      f.step(() => f.num(c.x + c.w - f.pick(60, 22), c.Y(111.5), 3));
    },
  },
  "fvg-position": {
    h: [310, 320],
    alt: ["Le même FVG haussier dans la moitié basse du range, puis dans la moitié haute", "The same bullish FVG in the lower half of the range, then in the upper half", "El mismo FVG alcista en la mitad baja del rango y en la mitad alta", "Dasselbe bullische FVG in der unteren und in der oberen Hälfte der Range"],
    draw(f) {
      const s = seq(103, 21).go(100, 4, 1).raw(100, 100.6, 97, 101).bar(1.2, 0.5, 0.4);
      const a = s.i;
      s.bar(6, 0.5, 0.3).bar(2, 0.7, 1);
      const a1 = [s.hi(a), s.lo(a + 2)];
      s.go(113, 6, 1).bar(1, 0.5, 0.4);
      const b = s.i;
      s.bar(5.5, 0.6, 0.3).bar(1.8, 0.8, 1);
      const b1 = [s.hi(b), s.lo(b + 2)];
      s.go(123, 3, 0.8, { cap: 124 }).go(119, 5, 1, { cap: 124 });
      const c = f.chart(s, { n: [0, 24], lo: 93, hi: 128, right: 3 });
      f.step(() => {
        f.rect(c.x, c.Y(124), c.w, c.Y(110.5) - c.Y(124), "d", { o: 0.07 }).rect(c.x, c.Y(110.5), c.w, c.Y(97) - c.Y(110.5), "u", { o: 0.07 });
        c.level(110.5, "w", { dash: "5 5", o: 0.6, w: 1.4 });
        f.text(c.x + 8, c.Y(124) + 18, "Premium", { k: "d", w: 600 }).text(c.x + 8, c.Y(97) - 9, "Discount", { k: "u", w: 600, halo: true });
        f.text(c.x + c.w - 6, c.Y(110.5) - 6, "50 %", { anchor: "end", k: "w", halo: true });
      });
      f.step(() => c.zone(a, null, a1[0], a1[1], "u").tag(s.i, a1[1], ["acheter bas", "buying low", "comprar abajo", "tief kaufen"], "u", { side: -1, gap: f.pick(26, 24), anchor: "end", dx: 30 }));
      f.step(() => c.zone(b, null, b1[0], b1[1], "d").tag(s.i, b1[1], ["acheter cher", "buying high", "comprar arriba", "teuer kaufen"], "d", { side: -1, gap: f.pick(26, 24), anchor: "end", dx: 30 }));
    },
  },
  "fvg-four": {
    h: [430, 0],
    alt: ["Les quatre comportements d'un FVG au retest", "The four behaviours of an FVG on the retest", "Los cuatro comportamientos de un FVG en el retest", "Die vier Verhaltensweisen eines FVG beim Retest"],
    keys: [
      ["Rejet à la borne : le bord suffit, le défenseur n'a pas laissé entrer.", "Rejected at the edge: the edge is enough, the defender let nothing in.", "Rechazo en el borde: basta el borde, el defensor no dejó entrar.", "Abweisung an der Kante: Die Kante genügt, der Verteidiger lässt nichts hinein."],
      ["Respect de la CE : la moitié est consommée, puis ça repart. Le cas standard.", "CE respected: half is consumed, then it resumes. The standard case.", "Respeto de la CE: se consume la mitad y continúa. El caso estándar.", "CE respektiert: Die Hälfte wird gefüllt, dann geht es weiter. Der Standardfall."],
      ["Rempli en entier, mais tenu : encore valide, plus fragile.", "Filled entirely, but held: still valid, more fragile.", "Llenado por completo, pero aguanta: sigue siendo válido, más frágil.", "Ganz gefüllt, aber gehalten: noch gültig, aber anfälliger."],
      ["Traversé en clôture : la zone change de camp, c'est un iFVG.", "Closed through: the zone changes sides, it is an iFVG.", "Atravesado al cierre: la zona cambia de bando, es un iFVG.", "Per Schlusskurs durchbrochen: Die Zone wechselt die Seite, ein iFVG."],
    ],
    draw(f) {
      const H = f.pick(200, 150);
      if (!f.wide) f.H = 4 * H + 3 * 18;
      const cell = (i) => (f.wide ? { x: (i % 2) * 453, y: Math.floor(i / 2) * (H + 30), w: 427, h: H } : { x: 0, y: i * (H + 18), w: 360, h: H });
      [0, 1, 2, 3].forEach((j) => {
        const s = seq(100, 3 + j).go(100.6, 3, 0.7, { cap: 102, floor: 98 }).bar(1, 0.4, 0.5);
        const a = s.i;
        s.bar(7.4, 0.5, 0.3).bar(2, 0.7, 0.9);
        const g0 = s.hi(a);
        const g1 = s.lo(a + 2);
        const ce = (g0 + g1) / 2;
        s.go(114, 3, 0.8).go(g1 + 2.4, 4, 0.7, { floor: g1 + 0.9 });
        const o = s.p;
        const to = [g1 - 0.2, ce - 0.2, g0 - 0.2, g0 - 4][j];
        if (j < 3) s.raw(o, o + 0.5, to, Math.max(g1 + 0.4, to + 0.8)).bar(2.6, 0.5, 0.2).go(117, 4, 0.8);
        else s.raw(o, o + 0.5, to, g0 - 3.2).bar(-1.6, 0.8, 0.6).raw(g0 - 4.8, ce - 0.4, g0 - 5.2, g0 - 1.4).bar(-3.4, 0.4, 0.6).bar(-1.8, 0.6, 0.6);
        const box = cell(j);
        const c = f.chart(s, { box, lo: 91, hi: 120, right: 1.5 });
        f.step(() => c.zone(a, null, g0, g1, j === 3 ? "d" : "u", { mid: "" }).num(1, 118, j + 1, { gap: 0, dx: -6 }));
        const t = a + 10;
        f.step(() => c.glow(t, j === 3 ? g0 - 1.4 : to, j === 3 ? "d" : "u", 28), 0.1);
      });
    },
  },
  "fvg-invert": {
    h: [340, 330],
    alt: ["Un FVG tient une première fois, cède en clôture, puis agit comme résistance", "An FVG holds once, gives way on a close, then acts as resistance", "Un FVG aguanta una vez, cede al cierre y luego actúa como resistencia", "Ein FVG hält einmal, bricht per Schlusskurs und wirkt dann als Widerstand"],
    keys: [
      ["Premier retour : le gap tient. C'est normal.", "First return: the gap holds. That is normal.", "Primer regreso: el gap aguanta. Es lo normal.", "Erste Rückkehr: Das Gap hält. Das ist normal."],
      ["Clôture franche sous la zone : ses acheteurs sont piégés, leurs stops alimentent la chute.", "A clear close below the zone: its buyers are trapped, their stops feed the drop.", "Cierre claro bajo la zona: sus compradores quedan atrapados, sus stops alimentan la caída.", "Klarer Schlusskurs unter der Zone: Ihre Käufer sind gefangen, ihre Stops nähren den Fall."],
      ["Retour par en dessous, vendu près de la CE : l'entrée iFVG.", "Return from below, sold near the CE: the iFVG entry.", "Regreso desde abajo, vendido cerca de la CE: la entrada iFVG.", "Rückkehr von unten, nahe dem CE verkauft: der iFVG-Einstieg."],
    ],
    draw(f) {
      const s = seq(102, 14).go(101, 3, 0.8, { cap: 103 }).bar(1, 0.4, 0.5);
      const a = s.i;
      s.bar(7.6, 0.5, 0.3).bar(2, 0.7, 1);
      const g0 = s.hi(a);
      const g1 = s.lo(a + 2);
      const ce = (g0 + g1) / 2;
      s.go(116, 4, 0.8).go(g1 + 2, 4, 0.7, { floor: g1 + 0.8 }).raw(g1 + 2, g1 + 2.5, ce + 0.4, g1 + 0.9);
      const t1 = s.i;
      s.go(115, 4, 0.8).go(g1 + 2.4, 4, 0.8, { floor: g1 + 0.7 }).bar(-1.6, 0.4, 0.4).bar(-9.2, 0.4, 0.7);
      const x = s.i;
      s.bar(-1.4, 0.7, 0.6).bar(1.6, 0.6, 0.4).raw(s.p, ce + 0.3, s.p - 0.4, g0 - 0.8);
      const t3 = s.i;
      s.bar(-3.6, 0.4, 0.6).go(89, 5, 0.9);
      const c = f.chart(s, { n: [0, 30], lo: 85, hi: 121 });
      f.step(() => c.zone(a, x, g0, g1, "u", { mid: "" }).tag(Math.max(a + 2, c.i0 + 1), ce, "FVG", "u", { gap: 0, dx: 12, anchor: "start" }));
      f.step(() => c.num(t1, ce, 1, { side: -1, gap: 24 }));
      f.step(() => c.zone(x, t3 + 5, g0, g1, "d", { mid: "CE" }).num(x, s.lo(x), 2, { side: -1, gap: 18 }));
      f.step(() => c.glow(t3, ce, "d", 34).num(t3, ce, 3, { gap: 26 }).tag(t3 + 2, g1, "iFVG", "d", { gap: 16, dx: 14 }));
    },
  },

  /* ── Order blocks ── */
  "ob-valid": {
    h: [270, 0],
    alt: ["Un order block suivi d'un displacement, et une bougie rouge ordinaire sans suite", "An order block followed by a displacement, and an ordinary red candle with no follow-through", "Un order block seguido de un displacement y una vela roja cualquiera sin continuación", "Ein Order Block mit anschließendem Displacement und eine gewöhnliche rote Kerze ohne Folge"],
    draw(f) {
      const [a, b] = f.split(2, { titles: [["Un order block", "An order block", "Un order block", "Ein Order Block"], ["Une bougie rouge de plus", "Just another red candle", "Una vela roja más", "Nur eine rote Kerze mehr"]], ks: ["b", "m"], height: 170 });
      const s = seq(106, 5).go(102, 6, 1).bar(-2.4, 0.5, 0.9);
      const o = s.i;
      s.bar(4.6, 0.5, 0.3).bar(4.4, 0.6, 0.4).bar(2.4, 0.8, 0.6).go(113, 3, 0.9);
      let c = f.chart(s, { box: a, lo: 96, hi: 117 });
      f.step(() => c.zone(o - 0.5, null, s.b[o][0], s.b[o][3], "b", { mid: "CE" }).tag(o, s.b[o][0], "OB", "b", { side: 1, gap: 18, dx: -14 }));
      f.step(() => c.note(o + 3, s.hi(o + 3), "displacement", { k: "u", gap: 12, anchor: "end", dx: -12 }));
      const s2 = seq(104, 13).go(106, 5, 1.2, { cap: 109, floor: 101 }).go(103, 5, 1.2, { cap: 109, floor: 101 }).go(106.6, 5, 1.2, { cap: 109, floor: 101 }).go(104, 4, 1.1, { cap: 109, floor: 101 });
      c = f.chart(s2, { box: b, lo: 96, hi: 117 });
      const q = s2.b.findIndex((k, i) => i > 6 && k[3] < k[0]);
      f.step(() => c.ring(q, (s2.b[q][0] + s2.b[q][3]) / 2, "m", 14));
      f.step(() => f.text(b.x + b.w / 2, b.y + b.h - 14, ["aucun départ derrière elle", "nothing leaves from it", "nada arranca desde ella", "von ihr geht nichts aus"], { anchor: "middle" }));
    },
  },
  "ob-order": {
    h: [320, 320],
    alt: ["Dans l'ordre : le sweep, l'order block, puis le displacement", "In order: the sweep, the order block, then the displacement", "En orden: el sweep, el order block y luego el displacement", "Der Reihe nach: Sweep, Order Block, dann Displacement"],
    keys: [
      ["Le sweep fournit le carburant : les stops sous le creux sont pris.", "The sweep supplies the fuel: the stops below the low are taken.", "El sweep aporta el combustible: se toman los stops bajo el mínimo.", "Der Sweep liefert den Treibstoff: Die Stops unter dem Tief werden geholt."],
      ["L'order block : la dernière bougie opposée avant le départ.", "The order block: the last opposite candle before the move.", "El order block: la última vela contraria antes del impulso.", "Der Order Block: die letzte Gegenkerze vor dem Antritt."],
      ["Le displacement confirme : il laisse un FVG derrière lui.", "The displacement confirms: it leaves an FVG behind.", "El displacement confirma: deja un FVG a su paso.", "Das Displacement bestätigt: Es hinterlässt ein FVG."],
    ],
    draw(f) {
      const s = seq(114, 24).go(105, 7, 1.1, { floor: 104 });
      const l = s.i;
      s.go(110, 5, 1).go(105.4, 5, 0.9, { floor: 104.4 });
      s.raw(s.p, s.p + 0.6, 99.6, 102.4);
      const o = s.i;
      const top = s.b[o][0];
      s.bar(4.6, 0.5, 0.4).bar(6.8, 0.6, 0.4).bar(2.6, 0.8, 1).go(121, 4, 1);
      const c = f.chart(s, { n: [0, 22], lo: 95, hi: 124 });
      f.step(() => c.level(104, "v", { from: Math.max(c.i0, l), to: o + 1, dash: "7 6" }).stops(Math.max(c.i0, l), o, 104, -1, "v", 18).tag(Math.max(c.i0 + 1, l), 104, "SSL", "v", { side: -1, gap: 26 }));
      f.step(() => c.glow(o, 101, "v", 34).num(o, 99.6, 1, { side: -1, gap: 14 }));
      f.step(() => c.zone(o - 0.5, null, top, 102.4, "b", { mid: "" }).tag(o + 5, (top + 102.4) / 2, "OB", "b", { gap: 0 }).num(o, top, 2, { gap: 20, dx: -16 }));
      f.step(() => c.zone(o + 1, null, s.hi(o + 1), s.lo(o + 3), "u", { o: 0.12 }).tag(o + 5, (s.hi(o + 1) + s.lo(o + 3)) / 2, "FVG", "u", { gap: 0 }).num(o + 2, s.hi(o + 2), 3, { gap: 16, dx: -16 }));
    },
  },
  "ob-defend": {
    h: [270, 0],
    alt: ["La moitié de l'order block tient, puis cède", "The midpoint of the order block holds, then gives way", "La mitad del order block aguanta y luego cede", "Die Mitte des Order Blocks hält, dann bricht sie"],
    draw(f) {
      const bs = f.split(2, { titles: [["Défendu : le corps reste au-dessus de la CE", "Defended: the body stays above the CE", "Defendido: el cuerpo se queda sobre la CE", "Verteidigt: Der Körper bleibt über dem CE"], ["Liquidé : le corps clôture dessous", "Liquidated: the body closes below", "Liquidado: el cuerpo cierra debajo", "Liquidiert: Der Körper schließt darunter"]], ks: ["u", "d"], height: 175 });
      bs.forEach((box, j) => {
        const s = seq(106, 4).go(103.4, 3, 0.8).bar(-2.8, 0.4, 0.6);
        const o = s.i;
        const [z1, z0] = [s.b[o][0], s.b[o][3]];
        const ce = (z0 + z1) / 2;
        s.bar(4.4, 0.4, 0.3).bar(4, 0.6, 0.3).go(112, 3, 0.9).go(z1 + 1.8, 5, 0.8, { floor: z1 + 0.6 });
        if (j === 0) s.raw(s.p, s.p + 0.5, ce - 0.4, z1 - 0.2).bar(2.6, 0.5, 0.3).go(113, 4, 0.9);
        else s.bar(-2.2, 0.4, 0.4).bar(-3, 0.4, 0.7).bar(-1.6, 0.6, 0.6).go(94, 3, 0.9);
        const c = f.chart(s, { box, lo: 91, hi: 116 });
        f.step(() => c.zone(o - 0.5, null, z0, z1, "b", { mid: "CE" }).tag(o, z0, "OB", "b", { side: -1, gap: 20 }));
        f.step(() => (j === 0 ? c.glow(o + 11, ce, "u", 34) : c.glow(o + 12, ce - 1.4, "d", 34)));
      });
    },
  },
  "ob-breaker": {
    h: [330, 320],
    alt: ["Un order block tient, cède, puis rejette le prix par en dessous : c'est un breaker", "An order block holds, gives way, then rejects price from below: a breaker", "Un order block aguanta, cede y luego rechaza el precio desde abajo: es un breaker", "Ein Order Block hält, bricht und weist den Preis dann von unten ab: ein Breaker"],
    keys: [
      ["Premier retour : l'order block tient.", "First return: the order block holds.", "Primer regreso: el order block aguanta.", "Erste Rückkehr: Der Order Block hält."],
      ["Il cède en clôture : ses défenseurs sont liquidés.", "It gives way on a close: its defenders are liquidated.", "Cede al cierre: sus defensores quedan liquidados.", "Er bricht per Schlusskurs: Seine Verteidiger werden liquidiert."],
      ["Le prix revient par en dessous et se fait rejeter : c'est un breaker.", "Price comes back from below and gets rejected: that is a breaker.", "El precio vuelve desde abajo y es rechazado: es un breaker.", "Der Preis kommt von unten zurück und wird abgewiesen: ein Breaker."],
    ],
    draw(f) {
      const s = seq(107, 8).go(104, 3, 0.8).bar(-2.8, 0.4, 0.6);
      const o = s.i;
      const [z1, z0] = [s.b[o][0], s.b[o][3]];
      const ce = (z0 + z1) / 2;
      s.bar(4.4, 0.4, 0.3).bar(4.2, 0.6, 0.3).go(113, 3, 0.9).go(z1 + 1.6, 4, 0.8, { floor: z1 + 0.6 }).raw(z1 + 1.6, z1 + 2, ce, z1 + 0.4);
      const a = s.i;
      s.bar(2.6, 0.5, 0.3).go(112, 4, 0.9).go(z1 + 1.8, 4, 0.8, { floor: z1 + 0.6 }).bar(-3, 0.4, 0.4).bar(-3.4, 0.4, 0.7);
      const x = s.i;
      s.bar(-1.4, 0.6, 0.6).go(z0 - 2.2, 3, 0.7, { cap: z0 - 0.6 }).raw(z0 - 2.2, ce + 0.2, z0 - 2.8, z0 - 0.8);
      const r = s.i;
      s.bar(-3, 0.4, 0.5).go(89, 5, 0.9);
      const c = f.chart(s, { n: [0, 30], lo: 86, hi: 117 });
      f.step(() => c.zone(Math.max(o - 0.5, c.i0 - 0.5), x, z0, z1, "b", { mid: "" }).tag(Math.max(o, c.i0 + 1), z0, "OB", "b", { side: -1, gap: 20 }));
      f.step(() => c.num(a, ce, 1, { side: -1, gap: 24 }));
      f.step(() => c.zone(x, r + 5, z0, z1, "d", { mid: "" }).num(x, s.lo(x), 2, { side: -1, gap: 16 }));
      f.step(() => c.glow(r, ce, "d", 34).num(r, ce, 3, { gap: 26 }).tag(r, z1, "Breaker", "d", { gap: 16, anchor: "start", dx: f.pick(40, 17) }));
    },
  },

  /* ── Rejection blocks ── */
  "rb-short": {
    h: [350, 340],
    alt: ["Un rejection block baissier : la mèche dépasse le sommet, le corps clôture dessous, le prix y revient", "A bearish rejection block: the wick exceeds the high, the body closes below, price comes back to it", "Un rejection block bajista: la mecha supera el máximo, el cuerpo cierra debajo y el precio vuelve", "Ein bärischer Rejection Block: Der Docht überschreitet das Hoch, der Körper schließt darunter, der Preis kehrt zurück"],
    draw(f) {
      const s = seq(98, 9).go(109, 7, 1.1, { cap: 110 });
      const h = s.i;
      s.go(103, 5, 1, { cap: 110 }).go(108.6, 5, 0.9, { cap: 109.8 }).raw(108.6, 119, 107.8, 109.2);
      const w = s.i;
      s.bar(-4, 0.5, 0.6).go(100, 5, 1).go(108, 6, 0.9, { cap: 109 }).raw(108, 114, 107.4, 107.8);
      const r = s.i;
      s.bar(-3.6, 0.5, 0.6).go(96, 6, 1.1);
      const c = f.chart(s, { n: [0, 27], lo: 91, hi: 125, right: 3 });
      f.step(() => c.level(110, "g", { from: Math.max(h, c.i0), to: w + 1, dash: "7 6" }).tag(Math.max(h, c.i0 + 2), 110, "BSL", "g", { gap: 16 }));
      f.step(() => c.zone(w - 0.4, r + 4, 109.2, 119, "v", { mid: "MT" }).tag(w, 119, "RB", "v", { gap: -16, dx: 12, anchor: "start" }));
      f.step(() => c.level(120.6, "d", { from: w - 0.4, to: r + 4, dash: "4 4" }).tag(r + 2, 120.6, "Stop", "d", { gap: 0 }));
      f.step(() => c.glow(r, 113.6, "v", 34).tag(r, 107.8, "Short", "d", { side: -1, gap: 10, dx: 32, solid: true }));
      f.step(() => c.level(98.6, "u", { from: w + 5, dash: "4 4", label: "T1" }));
    },
  },
  "rb-long": {
    h: [350, 340],
    alt: ["Un rejection block haussier : la mèche passe sous le creux, le corps clôture au-dessus, le prix y revient", "A bullish rejection block: the wick goes below the low, the body closes above, price comes back to it", "Un rejection block alcista: la mecha pasa bajo el mínimo, el cuerpo cierra por encima y el precio vuelve", "Ein bullischer Rejection Block: Der Docht geht unter das Tief, der Körper schließt darüber, der Preis kehrt zurück"],
    draw(f) {
      const s = seq(112, 9).go(101, 7, 1.1, { floor: 100 });
      const h = s.i;
      s.go(107, 5, 1, { floor: 100 }).go(101.4, 5, 0.9, { floor: 100.2 }).raw(101.4, 102.2, 91, 100.8);
      const w = s.i;
      s.bar(4, 0.6, 0.5).go(110, 5, 1).go(102, 6, 0.9, { floor: 101 }).raw(102, 102.6, 96, 102.2);
      const r = s.i;
      s.bar(3.6, 0.6, 0.5).go(114, 6, 1.1);
      const c = f.chart(s, { n: [0, 27], lo: 85, hi: 119, right: 3 });
      f.step(() => c.level(100, "v", { from: Math.max(h, c.i0), to: w + 1, dash: "7 6" }).tag(Math.max(h, c.i0 + 2), 100, "SSL", "v", { side: -1, gap: 16 }));
      f.step(() => c.zone(w - 0.4, r + 4, 100.8, 91, "u", { mid: "MT" }).tag(w, 91, "RB", "u", { gap: 16, dx: 12, anchor: "start" }));
      f.step(() => c.level(89.4, "d", { from: w - 0.4, to: r + 4, dash: "4 4" }).tag(r + 2, 89.4, "Stop", "d", { gap: 0 }));
      f.step(() => c.glow(r, 96.4, "u", 34).tag(r, 102.6, "Long", "u", { gap: 10, dx: 30, solid: true }));
      f.step(() => c.level(111.4, "u", { from: w + 5, dash: "4 4", label: "T1" }));
    },
  },
};
