/**
 * Règle une figure à la place qu'elle a. Dessinées pour 900 de large avec des textes
 * de 9 ou 10, elles étaient illisibles sur un téléphone et petites partout.
 *
 * 1. Les textes grandissent autant qu'ils le peuvent sans se toucher, sortir du
 *    cadre ni déborder de la case qui les contient.
 * 2. Sur un écran étroit, la figure prend la largeur qu'il lui faut pour que son
 *    plus petit texte reste lisible : tout l'écran si ça suffit, un peu plus sinon
 *    (elle défile alors sous le doigt).
 *
 * Mesuré dans la page, par figure et par langue : un mot allemand plus long a son
 * propre maximum, un module remplacé dans l'admin est remesuré tout seul.
 */
const STEPS = [2.4, 2.2, 2, 1.85, 1.7, 1.58, 1.46, 1.34, 1.28, 1.22, 1.16, 1.1, 1.05];
const AIM = 13; // au-delà, un texte de figure n'a plus rien à gagner (px à l'écran)
const LEGIBLE = 10.2; // en deçà, la figure s'élargit
const NARROW = 860; // sous cette largeur, les marges vides du dessin sont rendues au dessin
const WIDEST = 800;

const HIDDEN = "defs, clipPath, mask, marker, symbol, pattern, linearGradient, radialGradient, filter";

/** Les bords gauche et droit de ce qui est dessiné, animations à l'arrivée. */
function inkOf(svg, full) {
  let l = Infinity;
  let r = -Infinity;
  for (const el of svg.querySelectorAll("rect, path, line, circle, ellipse, polyline, polygon, text, image, use, foreignObject")) {
    if (el.closest(HIDDEN)) continue;
    let b;
    try {
      b = el.getBBox();
    } catch {
      return null;
    }
    if (!b.width && !b.height) continue;
    // Un fond qui couvre tout le dessin n'est pas une marge à garder.
    if (el.tagName === "rect" && b.width >= full.width * 0.96) continue;
    let xs = [b.x, b.x + b.width];
    let ys = [b.y, b.y + b.height];
    // Seul l'attribut compte : un `transform` de CSS est une animation en cours.
    for (let n = el; n && n !== svg; n = n.parentElement) {
      const list = n.transform?.baseVal;
      if (!list?.numberOfItems) continue;
      let m = list.getItem(0).matrix;
      for (let i = 1; i < list.numberOfItems; i++) m = m.multiply(list.getItem(i).matrix);
      const pts = xs.flatMap((x) => ys.map((y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]));
      xs = [Math.min(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[0]))];
      ys = [Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[1]))];
    }
    const w = parseFloat(getComputedStyle(el).strokeWidth) / 2 || 0;
    l = Math.min(l, xs[0] - w);
    r = Math.max(r, xs[1] + w);
  }
  return r > l ? { l, r } : null;
}

export function fitFigure(svg, room) {
  // Le cadre d'origine, gardé pour une seconde mesure (écran tourné).
  svg.dataset.view ||= svg.getAttribute("viewBox");
  svg.setAttribute("viewBox", svg.dataset.view);
  const view = svg.viewBox?.baseVal;
  if (!view?.width || !room) return;
  const texts = Array.from(svg.querySelectorAll("text")).filter((t) => t.textContent.trim() && !t.closest(".tape-roll"));
  const parts = texts.map((t) => [t, ...t.querySelectorAll("tspan")].filter((el, i) => !i || el.hasAttribute("data-fs") || el.style.fontSize || el.getAttribute("font-size")));

  // Une seconde mesure (écran tourné) repart de la taille d'origine, gardée ici.
  parts.flat().forEach((el) => {
    if (el.hasAttribute("data-fs")) el.style.fontSize = el.getAttribute("data-fs");
    else el.setAttribute("data-fs", el.style.fontSize);
  });
  texts.forEach((t) => t.hasAttribute("data-moved") && (t.removeAttribute("transform"), t.removeAttribute("data-moved")));
  if (!texts.length) {
    svg.style.width = "";
    if (room < 560) svg.style.width = `${Math.round(Math.max(room, 560))}px`;
    return;
  }

  // Mesuré à taille réelle : un navigateur arrondit la hauteur d'un texte au pixel
  // d'écran, et un dessin déjà réduit de moitié donnait des hauteurs fausses.
  svg.style.width = `${view.width}px`;
  const size = parts.map((els) => els.map((el) => parseFloat(getComputedStyle(el).fontSize)));
  const moved = (el) => {
    for (let n = el; n && n !== svg; n = n.parentElement) if (n.hasAttribute("transform")) return true;
    return false;
  };
  const box = (el) => {
    const b = el.getBBox();
    return { l: b.x, t: b.y, r: b.x + b.width, b: b.y + b.height, h: b.height };
  };
  const frames = Array.from(svg.querySelectorAll("rect"))
    .filter((r) => !moved(r))
    .map(box);
  const free = texts.map((t) => !moved(t));
  const shift = texts.map(() => 0);

  const before = texts.map(box);
  // La plus petite case qui contient le texte, s'il y en a une.
  const cell = before.map((b, i) => {
    if (!free[i]) return null;
    const own = frames.filter((f) => f.l <= b.l && f.r >= b.r && f.t <= b.t + b.h * 0.3 && f.b >= b.b - b.h * 0.3);
    return own.sort((p, q) => (p.r - p.l) * (p.b - p.t) - (q.r - q.l) * (q.b - q.t))[0] || null;
  });
  // Deux textes sur la même ligne gardent au moins 5 unités d'air entre eux.
  const hit = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > -5 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > Math.min(a.h, b.h) * 0.29;
  const out = (b, air = -1) => b.l < view.x + air || b.r > view.x + view.width - air;
  // Un texte que le module laisse sortir du cadre (donc coupé) rentre d'abord, s'il a la place.
  before.forEach((a, i) => {
    if (!free[i] || !out(a)) return;
    const dx = a.l < view.x ? view.x + 4 - a.l : view.x + view.width - 4 - a.r;
    const to = { ...a, l: a.l + dx, r: a.r + dx };
    if (!out(to) && before.every((b, j) => j === i || !hit(to, b) || hit(a, b))) {
      texts[i].setAttribute("transform", `translate(${dx.toFixed(1)} 0)`);
      texts[i].setAttribute("data-moved", "");
      before[i] = to;
      shift[i] = dx;
    }
  });
  const known = new Set();
  before.forEach((a, i) => {
    if (out(a)) known.add(`${i}`);
    for (let j = i + 1; j < before.length; j++) if (hit(a, before[j])) known.add(`${i}:${j}`);
  });

  // Déjà à l'étroit dans le module : ces textes gardent leur taille.
  const tight = new Set([...known].flatMap((id) => id.split(":")).map(Number));
  // De même s'ils dépassent déjà de la case où ils sont écrits.
  before.forEach((a, i) => {
    if (!free[i] || cell[i]) return;
    const mid = (a.l + a.r) / 2;
    if (frames.some((f) => f.r - f.l < view.width * 0.45 && f.b - f.t > a.h * 1.3 && mid > f.l && mid < f.r && f.t <= a.t + a.h * 0.3 && f.b >= a.b - a.h * 0.3)) tight.add(i);
  });
  const air = before.map((a) => (out(a, 6) ? -1 : 6)); // du bord, sauf s'il y était déjà
  const grow = texts.map(() => 1);
  const set = () => parts.forEach((els, i) => tight.has(i) || els.forEach((el, n) => (el.style.fontSize = `${(size[i][n] * grow[i]).toFixed(2)}px`)));
  const fits = () => {
    set();
    const now = texts.map((t, i) => {
      const b = box(t);
      return { ...b, l: b.l + shift[i], r: b.r + shift[i] };
    });
    return now.every((a, i) => {
      if (out(a, air[i]) && !known.has(`${i}`)) return false;
      const c = cell[i];
      if (c && (a.l < c.l - 0.5 || a.r > c.r + 0.5 || a.t < c.t - a.h * 0.22 || a.b > c.b + a.h * 0.22)) return false;
      for (let j = i + 1; j < now.length; j++) if (hit(a, now[j]) && !known.has(`${i}:${j}`)) return false;
      return true;
    });
  };

  // Tous ensemble d'abord. Puis chaque taille à son tour, la plus petite en premier : un
  // seul texte à l'étroit ne retient plus toute la figure.
  const small = size.map((s) => Math.min(...s));
  const scale = room / view.width;
  const least0 = Math.min(...small.filter((_, i) => !tight.has(i)));
  const base = STEPS.find((s) => least0 * s * scale <= AIM && (grow.fill(s), fits())) || 1;
  grow.fill(base);
  // L'échelle qu'aura vraiment la figure : élargie, ses titres sont déjà assez grands.
  const last = room < 600 ? Math.max(room, Math.min(WIDEST, (view.width * LEGIBLE) / (least0 * base))) / view.width : scale;
  const ranks = [...new Set(small.filter((_, i) => !tight.has(i)).map((s) => s.toFixed(1)))].map(Number).sort((a, b) => a - b);
  const now = new Map(ranks.map((r) => [r, base]));
  ranks.forEach((rank, n) => {
    const mine = small.flatMap((s, i) => (!tight.has(i) && Math.abs(s - rank) < 0.06 ? [i] : []));
    const put = (k) => mine.forEach((i) => (grow[i] = k));
    // une étiquette ne dépasse jamais nettement un titre
    const cap = Math.min(Infinity, ...ranks.slice(n + 1).map((r) => r * now.get(r) * 1.15));
    const k = STEPS.find((s) => s > base && rank * s * last <= AIM && rank * s <= cap && (put(s), fits())) || base;
    put(k);
    now.set(rank, k);
  });
  tight.forEach((i) => (grow[i] = 1));
  set();
  parts.forEach((els, i) => grow[i] === 1 && els.forEach((el) => (el.style.fontSize = el.getAttribute("data-fs"))));
  const least = Math.min(...small.map((s, i) => s * grow[i]));

  // À l'étroit, les marges vides du dessin reviennent au dessin.
  if (room < NARROW) {
    const ink = inkOf(svg, view);
    const l = ink ? Math.max(view.x, ink.l - 10) : view.x;
    const r = ink ? Math.min(view.x + view.width, ink.r + 10) : view.x + view.width;
    if (ink && r - l > view.width * 0.4 && r - l < view.width * 0.97) svg.setAttribute("viewBox", `${l.toFixed(1)} ${view.y} ${(r - l).toFixed(1)} ${view.height}`);
  }

  // Tablette : on ne fait défiler que ce qui serait vraiment illisible.
  const wide = svg.viewBox.baseVal.width;
  const need = (wide * LEGIBLE) / least;
  const slide = room < 600 ? need > room * 1.12 : room < NARROW && (least * room) / wide < 7.2;
  svg.style.width = slide ? `${Math.round(Math.min(room < 600 ? need : (wide * 8.5) / least, room < 600 ? WIDEST : room * 1.35))}px` : "";
  svg.dataset.fit = (least / Math.min(...small)).toFixed(2);
}
