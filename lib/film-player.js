/**
 * Le lecteur d'un film, sans React : la page d'une leçon l'ouvre en tête, et les chapitres en
 * contiennent d'autres, écrits dans le HTML du module (lib/lesson.js).
 *
 * L'image fixe est là tout de suite ; le film se charge quand on approche, tourne en boucle
 * muette tant qu'il est à l'écran, et ses étapes suivent. Toucher une étape y va. Mouvement
 * réduit ou données limitées : rien ne démarre seul, chaque étape montre son image.
 *
 * @param {HTMLElement} root  la figure (.film)
 * Un film de l'app (`app`) a deux boutons de plus : au ralenti, et en grand.
 *
 * @param {{ src: { w: string, t: string }, app?: boolean, dur: number, steps: number[], t: { play: string, pause: string } }} film
 * @returns {() => void}      défait tout
 */
export function mountFilm(root, { src, app, dur, steps, t }) {
  const v = root.querySelector("video");
  v.muted = true;
  const items = Array.from(root.querySelectorAll("li"));
  const btn = root.querySelector(".film-btn");
  const narrow = window.matchMedia("(max-width: 620px)");
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData;
  let wanted = !calm;
  let loaded = "";
  let raf = 0;
  let seen = false;
  let rate = 1;
  const slow = root.querySelector(".film-slow");
  const full = root.querySelector(".film-full");
  const box = root.querySelector(".film-view");
  // l'iPhone n'agrandit que la vidéo elle-même, avec ses propres commandes
  const canFull = box.requestFullscreen || v.webkitEnterFullscreen;
  if (full && !canFull) full.remove();

  const load = () => {
    const f = narrow.matches ? "t" : "w";
    if (loaded === f) return;
    const at = v.currentTime || 0;
    loaded = f;
    v.replaceChildren(
      ...[
        !app && [`${src[f]}.av1.mp4`, 'video/mp4; codecs="av01.0.08M.10"'],
        [`${src[f]}.mp4`, 'video/mp4; codecs="avc1.640028"'],
      ]
        .filter(Boolean)
        .map(([src, type]) => Object.assign(document.createElement("source"), { src, type }))
    );
    v.load();
    if (at) v.currentTime = at;
    v.playbackRate = rate;
  };
  const end = (i) => steps[i + 1] ?? dur;
  const paint = () => {
    const now = v.currentTime;
    let on = steps.length - 1;
    while (on > 0 && now < steps[on] - 0.03) on--;
    items.forEach((li, i) => {
      li.classList.toggle("on", i === on && root.classList.contains("live"));
      li.style.setProperty("--k", i < on ? 1 : i > on ? 0 : ((now - steps[i]) / (end(i) - steps[i])).toFixed(3));
    });
  };
  const tick = () => {
    paint();
    raf = v.paused ? 0 : requestAnimationFrame(tick);
  };
  const play = () => v.play().catch(() => {});
  const state = () => {
    root.classList.toggle("playing", !v.paused);
    btn.setAttribute("aria-label", v.paused ? t.play : t.pause);
    if (!v.paused && !raf) raf = requestAnimationFrame(tick);
  };
  const shown = () => {
    root.classList.add("live");
    paint();
  };
  // Une étape : on y va. Sans mouvement, on montre là où elle aboutit.
  const go = (i) => {
    load();
    const to = wanted ? steps[i] + 0.02 : Math.max(steps[i], end(i) - (i === steps.length - 1 ? 1.1 : 0.25));
    const seek = () => {
      v.currentTime = to;
      if (wanted) play();
    };
    if (v.readyState >= 1) seek();
    else v.addEventListener("loadedmetadata", seek, { once: true });
  };
  const toggle = () => {
    wanted = v.paused;
    if (!wanted) return v.pause();
    load();
    play();
  };

  const near = new IntersectionObserver(([e]) => e.isIntersecting && wanted && (load(), near.disconnect()), { rootMargin: "700px 0px" });
  const view = new IntersectionObserver(
    ([e]) => {
      seen = e.isIntersecting;
      if (seen && wanted) {
        load();
        play();
      } else v.pause();
    },
    { threshold: 0.3 }
  );
  const turn = () => loaded && (load(), seen && wanted && play());
  const clicks = (e) => {
    if (e.target.closest(".film-btn")) return toggle();
    if (slow && e.target.closest(".film-slow")) {
      rate = rate === 1 ? 0.5 : 1;
      v.defaultPlaybackRate = v.playbackRate = rate;
      slow.setAttribute("aria-pressed", String(rate !== 1));
      return;
    }
    if (full && e.target.closest(".film-full")) {
      load();
      if (document.fullscreenElement) document.exitFullscreen();
      else if (box.requestFullscreen) box.requestFullscreen().then(() => screen.orientation?.lock?.(narrow.matches ? "portrait" : "landscape").catch(() => {})).catch(() => {});
      else v.webkitEnterFullscreen();
      return;
    }
    const li = e.target.closest("li");
    if (li) go(items.indexOf(li));
  };
  for (const type of ["play", "pause"]) v.addEventListener(type, state);
  for (const type of ["playing", "seeked"]) v.addEventListener(type, shown);
  root.addEventListener("click", clicks);
  narrow.addEventListener("change", turn);
  near.observe(root);
  view.observe(root.querySelector(".film-box"));
  state();
  return () => {
    cancelAnimationFrame(raf);
    for (const type of ["play", "pause"]) v.removeEventListener(type, state);
    for (const type of ["playing", "seeked"]) v.removeEventListener(type, shown);
    root.removeEventListener("click", clicks);
    narrow.removeEventListener("change", turn);
    near.disconnect();
    view.disconnect();
  };
}
