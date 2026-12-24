// La progression : gardée sur l'appareil, jamais envoyée.
//   localStorage.gexHub = { [slug]: { i: chapitre atteint, id: son ancre, d: 1 si terminée, t: quand } }
//
// PROGRESS_SCRIPT est écrit dans la page, juste après les leçons : l'état
// s'affiche avec la page, jamais un instant plus tard. Il ne touche que des
// éléments marqués `suppressHydrationWarning`. Les fonctions vivent ici, une
// seule fois ; components/lesson-runtime.js passe par window.gexHub.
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
  const paint = () => {
    const all = read();
    const rows = Array.from(document.querySelectorAll("[data-lesson]"));
    for (const r of rows) {
      const s = all[r.dataset.lesson];
      const state = s ? (s.d ? "done" : "started") : "";
      if (state) r.dataset.state = state;
      else delete r.dataset.state;
      const sr = r.querySelector("[data-done]");
      if (sr) sr.hidden = state !== "done";
    }
    for (const el of document.querySelectorAll("[data-track]")) {
      const mine = rows.filter((r) => el.contains(r) && !r.hasAttribute("data-ref"));
      const n = mine.filter((r) => r.dataset.state === "done").length;
      el.style.setProperty("--p", mine.length ? n / mine.length : 0);
      const c = el.querySelector("[data-count]");
      if (c) {
        c.hidden = !mine.some((r) => r.dataset.state);
        c.firstElementChild.textContent = n;
      }
    }
    const go = document.querySelector("[data-resume]");
    if (!go) return;
    const list = rows.filter((r) => !r.hasAttribute("data-ref"));
    const latest = (state) => list.filter((r) => r.dataset.state === state).sort((a, b) => all[b.dataset.lesson].t - all[a.dataset.lesson].t)[0];
    const open = latest("started");
    // Rien d'ouvert : la leçon qui suit la dernière finie, puis la première pas encore faite.
    const last = latest("done");
    const fresh = (r) => !r.dataset.state;
    const next = open || (last ? list.slice(list.indexOf(last)).find(fresh) || list.find(fresh) : null);
    go.hidden = !next;
    document.documentElement.toggleAttribute("data-back", !!next);
    if (!next) return;
    const s = all[next.dataset.lesson];
    go.href = next.getAttribute("href") + (s && s.i > 0 && s.id ? "#" + s.id : "");
    go.querySelector("b").textContent = next.dataset.title;
  };
  window.gexHub = { read, patch, paint };
  paint();
  // Retour par le bouton Précédent : la page sort du cache avec l'ancien état.
  addEventListener("pageshow", (e) => e.persisted && paint());
  addEventListener("storage", (e) => e.key === KEY && paint());
}

export const PROGRESS_SCRIPT = `(${boot.toString()})()`;
