/**
 * La salle d'entraînement : chaque film joue la situation, s'arrête au moment de décider, et
 * attend. Une réponse choisie dit si c'est la bonne, montre pourquoi, et lance la suite ; la
 * situation entière tourne ensuite en boucle, comme les autres films.
 * Les réponses restent dans ce navigateur ; le score se compte en bas de page.
 */
export function mountQuiz(root, slug) {
  const off = [];
  const on = (el, type, fn, o) => {
    el.addEventListener(type, fn, o);
    off.push(() => el.removeEventListener(type, fn, o));
  };
  const key = `hub:quiz:${slug}`;
  let kept = {};
  try {
    kept = JSON.parse(localStorage.getItem(key) || "{}");
  } catch {}
  const keep = () => {
    try {
      localStorage.setItem(key, JSON.stringify(kept));
    } catch {}
  };
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData;
  const narrow = window.matchMedia("(max-width: 620px)");
  const figs = Array.from(root.querySelectorAll("[data-quiz-mount]"));
  const board = root.querySelector(".qz-score");

  const score = () => {
    if (!board) return;
    const line = board.querySelector("p");
    board.dataset.wait ??= line.textContent;
    const done = figs.filter((f) => kept[JSON.parse(f.dataset.quizMount).name] != null).length;
    const right = figs.filter((f) => {
      const d = JSON.parse(f.dataset.quizMount);
      return kept[d.name] === d.ok;
    }).length;
    const all = done === figs.length;
    line.textContent = all ? JSON.parse(board.dataset.say)[right] : board.dataset.wait;
    board.classList.toggle("on", all);
    board.querySelector(".qz-reset").hidden = !done;
  };

  const resets = [];
  for (const fig of figs) {
    const { name, src, stop, ok, t } = JSON.parse(fig.dataset.quizMount);
    const v = fig.querySelector("video");
    const btn = fig.querySelector(".film-btn");
    const answers = Array.from(fig.querySelectorAll(".qz-a button"));
    const verdict = fig.querySelector(".qz-why b");
    v.muted = true;
    let loaded = "";
    let wanted = !calm;
    fig.classList.add("live-quiz");

    const load = () => {
      const f = narrow.matches ? "t" : "w";
      if (loaded === f) return;
      const at = v.currentTime || 0;
      loaded = f;
      v.src = `${src[f]}.mp4`;
      v.load();
      if (at) v.currentTime = at;
    };
    const answered = () => kept[name] != null;
    const state = () => {
      fig.classList.toggle("playing", !v.paused);
      btn.setAttribute("aria-label", v.paused ? t.play : t.pause);
    };
    const play = () => v.play().catch(() => {});
    const paint = () => {
      const c = kept[name];
      v.loop = c != null;
      fig.classList.toggle("answered", c != null);
      fig.classList.remove("ask");
      answers.forEach((b, i) => {
        b.setAttribute("aria-pressed", String(i === c));
        b.classList.toggle("good", c != null && i === ok);
        b.classList.toggle("bad", c != null && i === c && i !== ok);
      });
      verdict.textContent = c == null ? "" : `${c === ok ? t.good : t.bad} `;
    };
    // le film s'arrête tout seul au moment de décider
    const watch = () => {
      if (!answered() && v.currentTime >= stop - 0.06) {
        v.pause();
        v.currentTime = stop - 0.05;
        fig.classList.add("ask");
      }
    };
    const toggle = () => {
      load();
      if (!v.paused) {
        wanted = false;
        return v.pause();
      }
      wanted = true;
      if (!answered() && v.currentTime >= stop - 0.3) v.currentTime = 0;
      fig.classList.remove("ask");
      play();
    };
    on(btn, "click", toggle);
    on(fig.querySelector(".film-box"), "click", toggle);
    on(v, "timeupdate", watch);
    on(v, "playing", () => fig.classList.add("live"));
    on(v, "seeked", () => fig.classList.add("live"));
    for (const type of ["play", "pause", "ended"]) on(v, type, state);
    answers.forEach((b, i) =>
      on(b, "click", () => {
        if (answered()) return;
        kept[name] = i;
        keep();
        paint();
        score();
        load();
        const go = () => {
          v.currentTime = Math.max(v.currentTime, stop);
          play();
        };
        if (v.readyState >= 1) go();
        else on(v, "loadedmetadata", go, { once: true });
      })
    );
    const near = new IntersectionObserver(([e]) => e.isIntersecting && (load(), near.disconnect()), { rootMargin: "500px 0px" });
    const view = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return v.pause();
        // une question qui attend sa réponse ne repart pas seule
        if (wanted && (answered() || (!fig.classList.contains("ask") && v.currentTime < stop - 0.3))) {
          load();
          play();
        }
      },
      { threshold: 0.45 }
    );
    near.observe(fig);
    view.observe(fig.querySelector(".film-box"));
    off.push(() => (near.disconnect(), view.disconnect()));
    on(narrow, "change", () => loaded && load());
    resets.push(() => {
      delete kept[name];
      fig.classList.remove("ask", "live");
      v.pause();
      v.currentTime = 0;
      paint();
    });
    paint();
    state();
  }
  if (board)
    on(board.querySelector(".qz-reset"), "click", () => {
      resets.forEach((f) => f());
      keep();
      score();
      figs[0].scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
    });
  score();
  return () => off.forEach((f) => f());
}
