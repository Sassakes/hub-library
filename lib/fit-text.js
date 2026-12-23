/**
 * Les textes des figures font 9 ou 10 px : trop petits. Chaque figure les grandit
 * autant qu'elle le peut (jusqu'à un tiers) sans qu'un texte en touche un autre,
 * sorte de son cadre ou déborde de la case qui le contient. Mesuré dans la page,
 * par figure et par langue : un mot allemand plus long a son propre maximum, et un
 * module remplacé dans l'admin est remesuré tout seul.
 * Une collision déjà présente dans le module ne bloque pas les autres textes.
 */
const STEPS = [1.34, 1.28, 1.22, 1.16, 1.1, 1.05];

export function fitText(svg) {
  const view = svg.viewBox?.baseVal;
  if (!view?.width) return 1;
  const texts = Array.from(svg.querySelectorAll("text")).filter((t) => t.textContent.trim() && !t.closest(".tape-roll"));
  if (!texts.length) return 1;
  const parts = texts.map((t) => [t, ...t.querySelectorAll("tspan")].filter((el, i) => !i || el.style.fontSize || el.getAttribute("font-size")));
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

  let before = texts.map(box);
  // La plus petite case qui contient le texte, s'il y en a une.
  const cell = before.map((b, i) => {
    if (!free[i]) return null;
    const own = frames.filter((f) => f.l <= b.l && f.r >= b.r && f.t <= b.t + b.h * 0.3 && f.b >= b.b - b.h * 0.3);
    return own.sort((p, q) => (p.r - p.l) * (p.b - p.t) - (q.r - q.l) * (q.b - q.t))[0] || null;
  });
  // Deux textes sur la même ligne gardent au moins 5 unités d'air entre eux.
  const hit = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > -5 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > Math.min(a.h, b.h) * 0.3;
  const out = (b) => b.l < view.x - 1 || b.r > view.x + view.width + 1;
  // Un texte que le module laisse sortir du cadre (donc coupé) rentre d'abord, s'il a la place.
  before.forEach((a, i) => {
    if (!free[i] || !out(a)) return;
    const dx = a.l < view.x ? view.x + 4 - a.l : view.x + view.width - 4 - a.r;
    const to = { ...a, l: a.l + dx, r: a.r + dx };
    if (!out(to) && before.every((b, j) => j === i || !hit(to, b) || hit(a, b))) {
      texts[i].setAttribute("transform", `translate(${dx.toFixed(1)} 0)`);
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
  const set = (k) => parts.forEach((els, i) => tight.has(i) || els.forEach((el, n) => (el.style.fontSize = `${(size[i][n] * k).toFixed(2)}px`)));
  const inline = parts.map((els) => els.map((el) => el.style.fontSize));
  const fits = (k) => {
    set(k);
    const now = texts.map((t, i) => {
      const b = box(t);
      return { ...b, l: b.l + shift[i], r: b.r + shift[i] };
    });
    return now.every((a, i) => {
      if (out(a) && !known.has(`${i}`)) return false;
      if (cell[i] && (a.l < cell[i].l - 0.5 || a.r > cell[i].r + 0.5)) return false;
      for (let j = i + 1; j < now.length; j++) if (hit(a, now[j]) && !known.has(`${i}:${j}`)) return false;
      return true;
    });
  };
  for (const k of STEPS) if (fits(k)) return k;
  parts.forEach((els, i) => els.forEach((el, n) => (el.style.fontSize = inline[i][n])));
  return 1;
}
