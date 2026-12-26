/**
 * Les figures d'une leçon : elles se dessinent quand on y arrive, restent le temps d'être lues,
 * s'effacent, puis se redessinent, en boucle tant qu'elles sont à l'écran. Comme les films.
 *
 * Un bouton les arrête, dessin entier. Il ne se montre qu'au survol, au clavier ou après un toucher.
 * Mouvement réduit : le dessin est là, immobile. Sans JavaScript aussi.
 *
 * @param {HTMLElement} root  la leçon
 * @returns {() => void}      défait tout
 */
const HOLD = 7000; // le temps de lire une figure finie
const GONE = 420; // elle s'efface (.out, app/figure.css)

export function mountFigures(root) {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scenes = root.querySelectorAll(".anim-scene");
  const seen = new Set();
  const wait = new Map();
  const shown = new Map();

  const strokes = (s) => s.getAnimations?.({ subtree: true }) ?? [];
  // ce qu'il lui reste à dessiner, en millisecondes
  const left = (s) =>
    Math.max(
      0,
      ...strokes(s).map((a) => {
        const end = Number(a.effect?.getComputedTiming().endTime);
        return Number.isFinite(end) ? end - Number(a.currentTime ?? 0) : 0;
      })
    );
  const draw = (s) => {
    s.classList.add("arm");
    s.classList.remove("play", "out");
    void s.offsetWidth;
    s.classList.add("play");
  };
  const stop = (s) => {
    clearTimeout(wait.get(s));
    s.classList.remove("out");
  };
  const next = (s) => {
    clearTimeout(wait.get(s));
    if (calm || !seen.has(s) || s.classList.contains("paused")) return;
    wait.set(
      s,
      setTimeout(() => {
        s.classList.add("out");
        wait.set(
          s,
          setTimeout(() => {
            draw(s);
            next(s);
          }, GONE)
        );
      }, left(s) + HOLD)
    );
  };

  const eye = new IntersectionObserver(
    (es) => {
      for (const { target: s, isIntersecting } of es) {
        if (isIntersecting) {
          seen.add(s);
          s.classList.add("play");
          next(s);
        } else {
          seen.delete(s);
          stop(s);
        }
      }
    },
    { threshold: 0.2 }
  );
  // Plus bas que l'écran : la figure attend, vide, qu'on y arrive. Déjà visible : elle reste.
  for (const s of scenes) {
    if (s.getBoundingClientRect().top > window.innerHeight) s.classList.add("arm");
    eye.observe(s);
  }

  const click = (e) => {
    const s = e.target.closest?.(".anim-scene");
    if (!s || calm) return;
    const b = e.target.closest(".fig-btn");
    if (b) {
      const paused = s.classList.toggle("paused");
      const label = b.getAttribute("aria-label");
      b.setAttribute("aria-label", b.dataset.alt);
      b.dataset.alt = label;
      stop(s);
      if (paused) strokes(s).forEach((a) => Number.isFinite(Number(a.effect?.getComputedTiming().endTime)) && a.finish());
      else {
        draw(s);
        next(s);
      }
      return;
    }
    // Au doigt, rien ne se survole : toucher la figure montre son bouton trois secondes.
    if (e.target.closest("a, button, summary, label, .gl")) return;
    clearTimeout(shown.get(s));
    s.classList.add("show");
    shown.set(s, setTimeout(() => s.classList.remove("show"), 3000));
  };
  root.addEventListener("click", click);

  return () => {
    eye.disconnect();
    root.removeEventListener("click", click);
    for (const m of [wait, shown]) m.forEach((id) => clearTimeout(id));
  };
}
