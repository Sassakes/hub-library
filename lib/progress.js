// La progression : gardée sur l'appareil, jamais envoyée.
//   localStorage.gexHub = { [slug]: { i: chapitre atteint, id: son ancre, d: 1 si terminée, t: quand } }
//
// PROGRESS_SCRIPT est écrit dans la page, juste après ce qu'il peint : l'état
// s'affiche avec la page, jamais un instant plus tard. Il ne touche que des
// éléments marqués `suppressHydrationWarning`. Les fonctions vivent ici, une
// seule fois ; components/lesson-runtime.js passe par window.gexHub.
//
// L'accueil ne montre plus les leçons : la page lui en donne la liste, dans l'ordre,
// avec components/lesson-list.js. Une page de parcours donne la sienne.
function boot() {
  const KEY = "gexHub";
  const read = () => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY));
      return v && typeof v === "object" && !Array.isArray(v) ? v : {};
    } catch {
      return {};
    }
  };
  const write = (v) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(v));
    } catch {
      // stockage refusé (navigation privée) : la leçon se lit quand même
    }
  };
  const patch = (slug, p) => {
    const all = read();
    all[slug] = Object.assign({}, all[slug], p, { t: Date.now() });
    write(all);
    paint();
  };
  // [slug, parcours, adresse, titre], dans l'ordre des leçons
  const listed = () => {
    const el = document.getElementById("lesson-list");
    return el ? JSON.parse(el.textContent) : [];
  };
  const paint = () => {
    const all = read();
    const state = (slug) => (all[slug] ? (all[slug].d ? "done" : "started") : "");
    for (const r of document.querySelectorAll("[data-lesson]")) {
      const s = state(r.dataset.lesson);
      if (s) r.dataset.state = s;
      else delete r.dataset.state;
      const sr = r.querySelector("[data-done]");
      if (sr) sr.hidden = s !== "done";
    }
    const list = listed();
    for (const el of document.querySelectorAll("[data-track]")) {
      const mine = list.filter((l) => l[1] === el.dataset.track);
      const n = mine.filter((l) => state(l[0]) === "done").length;
      el.style.setProperty("--p", mine.length ? n / mine.length : 0);
      const c = el.querySelector("[data-count]");
      if (c) {
        c.hidden = !mine.some((l) => state(l[0]));
        c.firstElementChild.textContent = n;
      }
    }
    const go = document.querySelector("[data-resume]");
    if (!go) return;
    const latest = (want) => list.filter((l) => state(l[0]) === want).sort((a, b) => all[b[0]].t - all[a[0]].t)[0];
    const open = latest("started");
    // Rien d'ouvert : la leçon qui suit la dernière finie, puis la première pas encore faite.
    const last = latest("done");
    const fresh = (l) => !state(l[0]);
    const next = open || (last ? list.slice(list.indexOf(last)).find(fresh) || list.find(fresh) : null);
    go.hidden = !next;
    document.documentElement.toggleAttribute("data-back", !!next);
    if (!next) return;
    const s = all[next[0]];
    go.href = next[2] + (s && s.i > 0 && s.id ? "#" + s.id : "");
    go.querySelector("b").textContent = next[3];
    return next[0];
  };
  window.gexHub = { read, patch, paint };
  // Un long parcours s'ouvre sur l'étape en cours, pas sur la première.
  const here = paint();
  const row = here && Array.from(document.querySelectorAll(".stage [data-lesson]")).find((r) => r.dataset.lesson === here);
  if (row) for (const d of document.querySelectorAll(".stage")) d.open = d.contains(row);
  // Retour par le bouton Précédent : la page sort du cache avec l'ancien état.
  addEventListener("pageshow", (e) => e.persisted && paint());
  addEventListener("storage", (e) => e.key === KEY && paint());
}

export const PROGRESS_SCRIPT = `(${boot.toString()})()`;
