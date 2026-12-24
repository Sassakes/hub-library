// L'atelier des figures : les mêmes bougies, zones et étiquettes que les films, en SVG.
//
// Une figure est une fonction qui dessine dans un `Fig`. Elle est appelée deux fois :
// large (880 de large, sous un texte d'ordinateur) et étroite (360, un téléphone, à
// l'échelle 1). Ses mots sont soit universels (« FVG »), soit [fr, en, es, de].
// Les couleurs sont des classes : app/figure.css les accorde à la charte.
import { LANGS } from "../i18n-constants.js";

const W600 = { 25: " ", 26: "ijlîïí", 28: "IÎÍ", 29: "’‘", 32: "!,.:·", 33: "';", 35: "`t", 36: "|", 37: "()[]", 38: "/\\", 39: "f", 40: "r", 42: "1", 45: "{}", 46: "°", 47: "-_", 48: "^„", 50: "”–", 51: "“", 52: '"', 54: "*?", 55: "s", 57: "Lakxzàâäáã", 58: "7Jcç", 59: "Fevyéèêëγ", 61: "EhnouôöóõûüúùñÉÈÊ", 62: "2bdpq", 63: "5g«»", 64: "#3689ßσ", 65: "$PRSZ", 66: "&0BT√", 67: "+4<=>~−×±≥≤≈", 68: "€", 70: "K", 71: "Y", 72: "DXΔ", 73: "AVÀÂÄÁ", 74: "CUÇÛÜÚ", 75: "GH", 76: "NÑ", 77: "OQÔÖÓ", 84: "w", 88: "↑↓✓", 90: "m", 92: "M", 95: "→←", 96: "…", 99: "œ", 100: "%@—", 101: "Œ", 102: "W" };
const ADV = {};
for (const [w, cs] of Object.entries(W600)) for (const c of cs) ADV[c] = w / 100;

/** Largeur d'un texte en Inter, à peu près : pour tailler une étiquette. */
export const textWidth = (s, size) => [...s].reduce((n, c) => n + (ADV[c] ?? 0.62), 0) * size;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const r1 = (v) => Math.round(v * 10) / 10;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x) => x * x * (3 - 2 * x);

/* ── Des bougies : précises quand il le faut, naturelles entre deux ── */
function rng(seed) {
  let a = (seed * 0x9e3779b1) >>> 0;
  const u = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { u, g: () => Math.sqrt(-2 * Math.log(u() || 1e-9)) * Math.cos(6.28318 * u()), in: (x, y) => x + (y - x) * u() };
}

export class Seq {
  constructor(p, seed = 1) {
    this.p = p;
    this.r = rng(seed);
    this.b = [];
  }
  get i() {
    return this.b.length - 1;
  }
  /** Une bougie : clôture − ouverture, mèche du haut, mèche du bas. */
  bar(d, up = 1, dn = 1) {
    const o = this.p;
    const c = o + d;
    this.b.push([o, Math.max(o, c) + up, Math.min(o, c) - dn, c]);
    this.p = c;
    return this;
  }
  /** Une bougie entière, écrite à la main : ouverture, haut, bas, clôture. */
  raw(o, h, l, c) {
    this.b.push([o, h, l, c]);
    this.p = c;
    return this;
  }
  /** n bougies ordinaires jusqu'à `to`, sans dépasser `cap` ni `floor`. */
  go(to, n, vol = 2.2, { cap = Infinity, floor = -Infinity, wick = 0.7 } = {}) {
    const a = this.p;
    let e = 0;
    for (let j = 1; j <= n; j++) {
      const k = j / n;
      e = e * 0.45 + this.r.g() * vol * 0.8;
      const v = clamp(a + (to - a) * (k * 0.5 + smooth(k) * 0.5) + (j === n ? 0 : e), floor + 1, cap - 1);
      const o = this.p;
      const h = Math.max(o, v, Math.min(cap, Math.max(o, v) + Math.abs(this.r.g()) * vol * wick + 0.25));
      const l = Math.min(o, v, Math.max(floor, Math.min(o, v) - Math.abs(this.r.g()) * vol * wick - 0.25));
      this.b.push([o, h, l, v]);
      this.p = v;
    }
    return this;
  }
  hi(i = this.i) {
    return this.b[i][1];
  }
  lo(i = this.i) {
    return this.b[i][2];
  }
  /** L'indice du plus haut (s=1) ou du plus bas (s=−1) entre deux bougies. */
  ext(s, i0, i1 = this.i) {
    let k = i0;
    for (let i = i0; i <= i1; i++) if (s > 0 ? this.b[i][1] > this.b[k][1] : this.b[i][2] < this.b[k][2]) k = i;
    return k;
  }
}
export const seq = (p, seed) => new Seq(p, seed);

/* ── La feuille ── */
export class Fig {
  constructor(fmt, lang) {
    this.fmt = fmt;
    this.wide = fmt === "w";
    this.lang = Math.max(0, LANGS.indexOf(lang));
    this.W = this.wide ? 880 : 360;
    this.H = 320;
    this.out = [];
    this.defs = "";
    this.n = 0;
    this.t = 0.2; // l'instant où entre la prochaine annotation
  }
  /** La valeur pour ce format : large, étroit. */
  pick(w, t) {
    return this.wide ? w : t;
  }
  T(s) {
    return Array.isArray(s) ? s[this.lang] : s;
  }
  /** Un entier, écrit comme dans la langue : 1 240, 1,240, 1.240. */
  nf(v) {
    return v.toLocaleString("en-US").replace(/,/g, ["\u202f", ",", ".", "."][this.lang]);
  }
  add(s) {
    this.out.push(s);
    return this;
  }
  /** Tout ce que `fn` dessine entre ensemble, à son tour. */
  step(fn, gap = 0.28) {
    const at = this.out.length;
    fn();
    const inner = this.out.splice(at).join("");
    if (inner) this.out.push(`<g class="a" style="--at:${Math.round(this.t * 100) / 100}s">${inner}</g>`);
    this.t += gap;
    return this;
  }
  text(x, y, s, { size = 13, k = "m", anchor = "start", w = 500, halo = false, max = 0 } = {}) {
    const t = this.T(s);
    if (!t) return this;
    let z = size;
    if (max) while (z > 10.5 && textWidth(t, z) > max) z -= 0.5; // un mot allemand plus long rentre quand même
    return this.add(`<text x="${r1(x)}" y="${r1(y)}" class="f-${k}${halo ? " halo" : ""}" font-size="${z}" font-weight="${w}"${anchor === "start" ? "" : ` text-anchor="${anchor}"`}>${esc(t)}</text>`);
  }
  /** Les lignes d'un texte coupé à `max`. */
  wrap(s, size, max) {
    const words = this.T(s).split(" ");
    const lines = [];
    let line = "";
    for (const m of words) {
      const next = line ? `${line} ${m}` : m;
      if (line && textWidth(next, size) > max) {
        lines.push(line);
        line = m;
      } else line = next;
    }
    lines.push(line);
    return lines;
  }
  /** Un texte sur plusieurs lignes, coupé à `max`. Rend la hauteur prise. */
  para(x, y, s, { size = 13, k = "m", anchor = "start", w = 400, max = 300, lh = 1.45 } = {}) {
    const lines = this.wrap(s, size, max);
    lines.forEach((l, i) => this.text(x, y + i * size * lh, l, { size, k, anchor, w }));
    return lines.length * size * lh;
  }
  /** Une étiquette : un mot dans un petit cadre teinté. */
  tag(x, y, s, k = "g", { anchor = "start", size = 13, solid = false } = {}) {
    const t = this.T(s);
    const w = textWidth(t, size) + 14;
    const h = size * 1.62;
    const x0 = clamp(anchor === "start" ? x : anchor === "end" ? x - w : x - w / 2, 2, this.W - w - 2);
    this.add(`<g class="tag t-${k}${solid ? " solid" : ""}"><rect x="${r1(x0)}" y="${r1(y - h / 2)}" width="${r1(w)}" height="${r1(h)}" rx="5"/><text x="${r1(x0 + w / 2)}" y="${r1(y + size * 0.36)}" font-size="${size}" text-anchor="middle">${esc(t)}</text></g>`);
    return this;
  }
  /** Un repère numéroté, que la légende reprend. */
  num(x, y, n, k = "w") {
    return this.add(`<g class="num n-${k}"><circle cx="${r1(x)}" cy="${r1(y)}" r="10"/><text x="${r1(x)}" y="${r1(y + 4.4)}" font-size="12.5" text-anchor="middle">${n}</text></g>`);
  }
  line(x0, y0, x1, y1, k = "l", { w = 1.6, dash = "", o = 1 } = {}) {
    return this.add(`<path class="s-${k}" d="M${r1(x0)} ${r1(y0)}L${r1(x1)} ${r1(y1)}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ""}${o < 1 ? ` stroke-opacity="${o}"` : ""}/>`);
  }
  rect(x, y, w, h, k, { o = 1, rx = 0, s = "", so = 1 } = {}) {
    return this.add(`<rect x="${r1(x)}" y="${r1(y)}" width="${r1(Math.max(0, w))}" height="${r1(Math.max(0, h))}"${rx ? ` rx="${rx}"` : ""} class="f-${k}${s ? ` s-${s}` : ""}"${o < 1 ? ` fill-opacity="${o}"` : ""}${s && so < 1 ? ` stroke-opacity="${so}"` : ""}/>`);
  }
  path(d, k, { w = 2.2, dash = "", o = 1, fill = "" } = {}) {
    return this.add(`<path class="${fill ? `f-${fill}` : "nofill"} s-${k}" d="${d}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ""}${o < 1 ? ` stroke-opacity="${o}"` : ""}/>`);
  }
  /** Une courbe lisse par ses points, et l'aire dessous si `base` est donnée. */
  curve(pts, k, { w = 2.4, base = null, dash = "", o = 1 } = {}) {
    const P = pts.map(([x, y]) => [r1(x), r1(y)]);
    let d = `M${P[0][0]} ${P[0][1]}`;
    for (let i = 0; i < P.length - 1; i++) {
      const [p0, p1, p2, p3] = [P[i - 1] || P[i], P[i], P[i + 1], P[i + 2] || P[i + 1]];
      d += `C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${p2[0]} ${p2[1]}`;
    }
    if (base != null) this.add(`<path class="f-${k}" fill-opacity=".14" d="${d}L${P[P.length - 1][0]} ${r1(base)}L${P[0][0]} ${r1(base)}Z"/>`);
    return this.path(d, k, { w, dash, o });
  }
  dot(x, y, k = "w", r = 4) {
    return this.add(`<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" class="f-${k}"/>`);
  }
  ring(x, y, k = "g", r = 9) {
    return this.add(`<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" class="nofill s-${k}" stroke-width="2"/>`);
  }
  glow(x, y, k = "g", r = 34) {
    return this.add(`<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" class="glow g-${k}"/>`);
  }
  arrow(x0, y0, x1, y1, k = "m", { bend = 0, w = 1.8, dash = "" } = {}) {
    const [mx, my] = [(x0 + x1) / 2 - (y1 - y0) * bend, (y0 + y1) / 2 + (x1 - x0) * bend];
    const a = Math.atan2(y1 - my, x1 - mx);
    const h = (t) => `${r1(x1 - 8 * Math.cos(a + t))} ${r1(y1 - 8 * Math.sin(a + t))}`;
    return this.path(`M${r1(x0)} ${r1(y0)}Q${r1(mx)} ${r1(my)} ${r1(x1)} ${r1(y1)}`, k, { w, dash }).path(`M${h(0.5)}L${r1(x1)} ${r1(y1)}L${h(-0.5)}`, k, { w });
  }
  /** Des cadres : côte à côte en large, l'un sous l'autre en étroit. Chacun peut avoir un titre. */
  split(n, { gap = 26, titles = [], ks = [], top = 0, height = 190 } = {}) {
    const head = titles.length ? 26 : 0;
    const out = [];
    if (this.wide) {
      const w = (this.W - gap * (n - 1)) / n;
      for (let i = 0; i < n; i++) out.push({ x: i * (w + gap), y: top + head, w, h: this.H - top - head });
      for (let i = 1; i < n; i++) this.line(out[i].x - gap / 2, top + 4, out[i].x - gap / 2, this.H - 4, "l", { w: 1 });
    } else {
      this.stacked = true;
      this.H = top + n * (height + head) + (n - 1) * 22;
      for (let i = 0; i < n; i++) out.push({ x: 0, y: top + i * (height + head + 22) + head, w: this.W, h: height });
      for (let i = 1; i < n; i++) this.line(0, out[i].y - head - 11, this.W, out[i].y - head - 11, "l", { w: 1 });
    }
    titles.forEach((s, i) => this.text(out[i].x + 2, out[i].y - head + 15, s, { size: 14, k: ks[i] || "w", w: 600, max: out[i].w - 4 }));
    return out;
  }
  chart(s, o = {}) {
    return new Chart(this, s, o);
  }
  svg(alt) {
    return `<svg class="fg-${this.fmt}" viewBox="0 0 ${this.W} ${r1(this.H)}" role="img" aria-label="${esc(alt).replace(/"/g, "&quot;")}">${this.out.join("")}</svg>`;
  }
}

/* ── Un graphique de prix ── */
export class Chart {
  constructor(f, s, { box, n = [0, 0], lo, hi, pad = [0.1, 0.1], right = 2.5, left = 0.5, axis = 0, draw = true, dim, cw = 0.62 } = {}) {
    this.f = f;
    this.s = s;
    const b = box || { x: 0, y: 0, w: f.W, h: f.H };
    Object.assign(this, { x: b.x, y: b.y, w: b.w - axis, h: b.h });
    const all = s.b.length;
    const shown = (f.wide ? n[0] : n[1]) || all;
    this.i0 = all - shown;
    this.span = shown + left + right;
    this.left = left;
    const v = s.b.slice(this.i0);
    const mx = Math.max(...v.map((q) => q[1]));
    const mn = Math.min(...v.map((q) => q[2]));
    this.hi = hi ?? mx + (mx - mn) * pad[0];
    this.lo = lo ?? mn - (mx - mn) * pad[1];
    this.cw = cw;
    this.dim = dim;
    if (draw) this.candles();
  }
  X(i) {
    return this.x + ((i - this.i0 + this.left + 0.5) * this.w) / this.span;
  }
  Y(p) {
    return this.y + ((this.hi - p) / (this.hi - this.lo)) * this.h;
  }
  get bw() {
    return Math.min(18, (this.w / this.span) * this.cw);
  }
  candles() {
    const { f, s, bw } = this;
    const w = r1(bw);
    s.b.forEach(([o, h, l, c], i) => {
      if (i < this.i0) return;
      const x = r1(this.X(i));
      const y0 = this.Y(Math.max(o, c));
      const y1 = this.Y(Math.min(o, c));
      const faint = this.dim?.(i) ? " faint" : "";
      f.add(`<g class="k ${c >= o ? "u" : "d"}${faint}" style="--i:${f.n++}"><path d="M${x} ${r1(this.Y(h))}V${r1(this.Y(l))}"/><rect x="${r1(x - bw / 2)}" y="${r1(y0)}" width="${w}" height="${r1(Math.max(1.8, y1 - y0))}" rx="1.2"/></g>`);
    });
    f.t = Math.min(1.5, 0.25 + f.n * 0.018);
    return this;
  }
  /** Un niveau, de la bougie `from` à la bougie `to` (tout le graphique par défaut). */
  level(p, k, { label, dash = "", from, to, side = "end", w = 1.8, o = 1, at = 0, size } = {}) {
    const x0 = from == null ? this.x : this.X(from);
    const x1 = to == null ? this.x + this.w : this.X(to);
    this.f.line(x0, this.Y(p), x1, this.Y(p), k, { w, dash, o });
    if (label) this.f.tag(side === "end" ? x1 - 2 : x0 + 2, this.Y(p) + at, label, k, { anchor: side, size });
    return this;
  }
  zone(i0, i1, p0, p1, k, { label, mid, at = "start", o = 0.16, size } = {}) {
    const x0 = i0 == null ? this.x : Math.max(this.x, this.X(i0));
    const x1 = i1 == null ? this.x + this.w : Math.min(this.x + this.w, this.X(i1));
    const y0 = this.Y(Math.max(p0, p1));
    const y1 = this.Y(Math.min(p0, p1));
    this.f.rect(x0, y0, x1 - x0, y1 - y0, k, { o }).line(x0, y0, x1, y0, k, { w: 1.4 }).line(x0, y1, x1, y1, k, { w: 1.4 });
    if (mid != null) {
      this.f.line(x0, (y0 + y1) / 2, x1, (y0 + y1) / 2, "w", { w: 1.2, dash: "5 4", o: 0.75 });
      if (mid) this.f.text(x1 - 5, (y0 + y1) / 2 - 4, mid, { k: "w", anchor: "end", size: 12.5, w: 600 });
    }
    if (label) this.f.tag(at === "start" ? x0 + 5 : at === "end" ? x1 - 5 : (x0 + x1) / 2, at === "over" ? y0 - 14 : (y0 + y1) / 2, label, k, { anchor: at === "start" ? "start" : at === "end" ? "end" : "middle", size });
    return this;
  }
  /** Une étiquette posée au-dessus (side=1) ou au-dessous (−1) d'une bougie. */
  tag(i, p, s, k, { side = 1, gap = 17, dx = 0, anchor = "middle", solid, size } = {}) {
    this.f.tag(this.X(i) + dx, this.Y(p) - side * gap, s, k, { anchor, solid, size });
    return this;
  }
  num(i, p, n, { side = 1, gap = 20, dx = 0, k } = {}) {
    this.f.num(this.X(i) + dx, this.Y(p) - side * gap, n, k);
    return this;
  }
  note(i, p, s, { side = 1, gap = 14, dx = 0, k = "m", anchor = "middle", size = 13, max = 0 } = {}) {
    this.f.text(this.X(i) + dx, this.Y(p) - side * gap + (side > 0 ? 0 : size * 0.8), s, { k, anchor, size, halo: true, max });
    return this;
  }
  glow(i, p, k, r) {
    this.f.glow(this.X(i), this.Y(p), k, r);
    return this;
  }
  ring(i, p, k, r) {
    this.f.ring(this.X(i), this.Y(p), k, r);
    return this;
  }
  dot(i, p, k, r) {
    this.f.dot(this.X(i), this.Y(p), k, r);
    return this;
  }
  /** Des stops posés derrière un sommet (side=1) ou un creux. */
  stops(i0, i1, p, side, k, n = 22) {
    const r = rng(i0 * 7 + n);
    let d = "";
    for (let j = 0; j < n; j++) {
      const x = this.X(i0 + ((i1 - i0) * (j + r.u())) / n);
      const y = this.Y(p) - side * (5 + 15 * r.u() ** 1.3);
      d += `M${r1(x - 3)} ${r1(y)}h6`;
    }
    this.f.add(`<path class="s-${k} dots" d="${d}" stroke-width="2.6"/>`);
    return this;
  }
  arrow(i0, p0, i1, p1, k, o) {
    this.f.arrow(this.X(i0), this.Y(p0), this.X(i1), this.Y(p1), k, o);
    return this;
  }
  line(i0, p0, i1, p1, k, o) {
    this.f.line(this.X(i0), this.Y(p0), this.X(i1), this.Y(p1), k, o);
    return this;
  }
  /** Une séance : un voile de couleur et son nom. */
  shade(i0, i1, k, label, { o = 0.1 } = {}) {
    const x0 = Math.max(this.x, this.X(i0 - 0.5));
    const x1 = Math.min(this.x + this.w, this.X(i1 + 0.5));
    this.f.rect(x0, this.y, x1 - x0, this.h, k, { o });
    if (label) this.f.text(x0 + 6, this.y + 16, label, { k, w: 600, size: 13, max: x1 - x0 - 8 });
    return this;
  }
  /** Un volet dessous : une courbe ({type:"line"}) ou des barres. vals[k] va avec la bougie i0+k. */
  pane(vals, { y, h, k = "v", type = "line", label, lo, hi } = {}) {
    const v = vals.slice(vals.length - (this.s.b.length - this.i0));
    const f = this.f;
    f.line(this.x, y, this.x + this.w, y, "l", { w: 1 });
    const mx = hi ?? Math.max(...v);
    const mn = lo ?? Math.min(...v, type === "bars" ? 0 : Infinity);
    const Y = (q) => y + 8 + ((mx - q) / (mx - mn || 1)) * (h - 14);
    if (type === "line") f.curve(v.map((q, j) => [this.X(this.i0 + j), Y(q)]), k, { base: y + h });
    else {
      const z = Y(0);
      v.forEach((q, j) => {
        const x = this.X(this.i0 + j) - this.bw / 2;
        f.rect(x, q > 0 ? Y(q) : z, this.bw, Math.max(1.4, Math.abs(Y(q) - z)), q > 0 ? "buy" : "sell", { rx: 1 });
      });
    }
    if (label) f.text(this.x + 2, y + 17, label, { k: "m", w: 600, size: 12.5, halo: true });
    return Y;
  }
}

/* ── Une bougie de footprint : vendeurs à gauche, acheteurs à droite ── */
export function imbalances(rows, ratio = 3, min = 40) {
  const buy = new Set();
  const sell = new Set();
  rows.forEach(([b, a], i) => {
    if (rows[i + 1] && a >= ratio * Math.max(1, rows[i + 1][0]) && a >= min) buy.add(i);
    if (rows[i - 1] && b >= ratio * Math.max(1, rows[i - 1][1]) && b >= min) sell.add(i);
  });
  return { buy, sell, poc: rows.reduce((k, [b, a], i) => (b + a > rows[k][0] + rows[k][1] ? i : k), 0) };
}

/** rows : [bid, ask] du haut vers le bas. mark : { buy, sell } force les cases éclairées. */
export function footprint(f, x, y, rows, { cw = 52, rh = 24, size = 13, poc = true, mark, faint } = {}) {
  const q = imbalances(rows);
  const m = mark || q;
  const mx = Math.max(...rows.flat());
  rows.forEach(([b, a], i) => {
    [["sell", b, 0, m.sell?.has(i)], ["buy", a, 1, m.buy?.has(i)]].forEach(([k, v, s, on]) => {
      const x0 = x + s * cw;
      const y0 = y + i * rh;
      f.add(`<g class="fp fp-${k}${on ? " on" : ""}${faint?.(i, s) ? " faint" : ""}"><rect x="${r1(x0 + 1)}" y="${r1(y0 + 1)}" width="${cw - 2}" height="${rh - 2}" rx="2" fill-opacity="${on ? 1 : r1((0.1 + 0.55 * (v / mx)) * 100) / 100}"/><text x="${r1(s ? x0 + 8 : x0 + cw - 8)}" y="${r1(y0 + rh / 2 + size * 0.36)}" font-size="${size}"${s ? "" : ' text-anchor="end"'}>${f.nf(v)}</text></g>`);
    });
  });
  if (poc) f.rect(x, y + q.poc * rh, cw * 2, rh, "none", { s: "poc", rx: 2 });
  return { cell: (i, s) => ({ x: x + s * cw, y: y + i * rh, w: cw, h: rh }), w: cw * 2, h: rows.length * rh, ...q };
}

/** Des étapes reliées par des flèches : en ligne en large, en colonne en étroit. */
export function steps(f, L, { h = 96, loop = false } = {}) {
  const n = L.length;
  if (f.wide) {
    const g = 34;
    const w = (f.W - g * (n - 1)) / n;
    const y = (f.H - h) / 2 - (loop ? 20 : 0);
    L.forEach(([k, t, s], i) => {
      const x = i * (w + g);
      f.step(() => {
        const n0 = f.wrap(s, 13, w - 22).length;
        const y0 = y + (h - (22 + n0 * 18.8)) / 2 + 13;
        f.rect(x, y, w, h, "p", { rx: 10, s: k, so: 0.75 }).text(x + w / 2, y0, t, { k, w: 700, anchor: "middle", size: 15, max: w - 16 });
        f.para(x + w / 2, y0 + 23, s, { anchor: "middle", max: w - 22, size: 13 });
        if (i) f.arrow(x - g + 5, y + h / 2, x - 6, y + h / 2, "m");
      });
    });
    if (loop) f.step(() => f.path(`M${f.W - w / 2} ${y + h + 8}V${y + h + 34}H${w / 2}V${y + h + 14}`, "g", { w: 2 }).path(`M${w / 2 - 6} ${y + h + 21}l6 -8l6 8`, "g", { w: 2 }).text(f.W / 2, y + h + 54, loop, { k: "g", anchor: "middle", w: 600 }));
  } else {
    const hh = 74;
    const g = 24;
    f.H = n * hh + (n - 1) * g + (loop ? 34 : 0);
    L.forEach(([k, t, s], i) => {
      const y = i * (hh + g);
      f.step(() => {
        const n0 = f.wrap(s, 13, f.W - 26).length;
        const y0 = y + (hh - (22 + n0 * 18.8)) / 2 + 13;
        f.rect(0, y, f.W, hh, "p", { rx: 10, s: k, so: 0.75 }).text(f.W / 2, y0, t, { k, w: 700, anchor: "middle", size: 15 });
        f.para(f.W / 2, y0 + 22, s, { anchor: "middle", max: f.W - 26, size: 13 });
        if (i) f.arrow(f.W / 2, y - g + 3, f.W / 2, y - 4, "m");
      });
    });
    if (loop) f.step(() => f.text(f.W / 2, f.H - 6, loop, { k: "g", anchor: "middle", w: 600, max: f.W - 6 }));
  }
}

/** Une figure prête à poser dans la page : ses deux cadrages et, dessous, sa légende numérotée. */
/** `data-stack` : sur un téléphone, les deux cadres sont l'un sous l'autre (le moteur adapte la légende). */
export function render(def, lang) {
  const i = Math.max(0, LANGS.indexOf(lang));
  let stacked = false;
  const pick = (s) => (Array.isArray(s) ? s[i] : s);
  const draw = (fmt) => {
    const f = new Fig(fmt, lang);
    f.H = fmt === "w" ? def.h?.[0] || 320 : def.h?.[1] || 320;
    def.draw(f);
    stacked ||= Boolean(f.stacked);
    return f.svg(pick(def.alt));
  };
  const keys = def.keys?.length ? `<ol class="fg-k">${def.keys.map((k) => `<li>${esc(pick(k))}</li>`).join("")}</ol>` : "";
  const both = draw("w") + draw("t");
  return `<div class="fg"${stacked ? " data-stack" : ""}>${both}</div>${keys}`;
}
