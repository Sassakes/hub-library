"use client";

import { useEffect, useRef } from "react";

/**
 * L'aperçu d'un film : il signe chaque parcours de l'accueil et annonce la leçon
 * suivante. Il joue sans le son quand il est à l'écran. Avec `scope`, passer sur une
 * leçon de ce bloc montre la sienne (`.on` dit laquelle). `name` : le fichier de l'aperçu, sans son extension. Mis en pause une fois, tous le restent. Mouvement
 * réduit ou données limitées : les images seules, qui suivent quand même.
 */
let still = null;
const all = new Set();

export default function TrackFilm({ name, href, scope, t }) {
  const ref = useRef(null);

  useEffect(() => {
    const root = ref.current;
    const v = root.querySelector("video");
    const btn = root.querySelector("button");
    const link = root.querySelector("a");
    if (still === null) still = window.matchMedia("(prefers-reduced-motion: reduce)").matches || Boolean(navigator.connection?.saveData);
    let now = name;
    let seen = false;
    let busy = false;
    let wait = 0;

    const file = (n, ext) => `${n}.${ext}`;
    const play = () => {
      if (still || !seen || busy) return;
      if (v.dataset.film !== now) {
        v.dataset.film = now;
        v.src = file(now, "mp4");
      }
      v.play().catch(() => {});
    };
    const paint = () => {
      root.classList.toggle("playing", !still);
      btn.setAttribute("aria-label", still ? t.play : t.pause);
    };
    // Un autre film : son image passe devant en fondu, puis il part de son début.
    const show = async (n) => {
      if (n === now) return;
      now = n;
      busy = true;
      const img = Object.assign(new Image(), { src: file(n, "webp"), alt: "", className: "in" });
      const ok = await img.decode().then(() => true, () => false);
      if (now !== n || !root.isConnected) return;
      if (ok) {
        const old = root.querySelectorAll("img");
        v.parentNode.append(img);
        await img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out" }).finished.catch(() => {});
        old.forEach((o) => o.remove());
        img.classList.remove("in");
      }
      v.pause();
      root.classList.remove("live");
      if (now !== n) return;
      busy = false;
      play();
    };
    const hover = (e) => {
      const row = e.target.closest?.("[data-film]");
      clearTimeout(wait);
      if (!row) return;
      wait = setTimeout(
        () => {
          for (const r of area.querySelectorAll("[data-film].on")) r.classList.remove("on");
          row.classList.add("on");
          if (link) link.href = row.href;
          show(row.dataset.film);
        },
        e.type === "focusin" ? 0 : 90
      );
    };
    const live = () => v.dataset.film === now && root.classList.add("live");
    const toggle = () => {
      still = !still;
      for (const f of all) f();
    };
    const sync = () => {
      paint();
      if (still) v.pause();
      else play();
    };

    const eye = new IntersectionObserver(
      ([e]) => {
        seen = e.isIntersecting;
        if (seen) play();
        else v.pause();
      },
      { threshold: 0.6 }
    );
    const area = scope ? root.closest(scope) : root;
    eye.observe(root);
    all.add(sync);
    v.addEventListener("playing", live);
    btn.addEventListener("click", toggle);
    for (const type of ["pointerover", "focusin"]) area.addEventListener(type, hover);
    paint();
    return () => {
      clearTimeout(wait);
      eye.disconnect();
      all.delete(sync);
      v.removeEventListener("playing", live);
      btn.removeEventListener("click", toggle);
      for (const type of ["pointerover", "focusin"]) area.removeEventListener(type, hover);
    };
  }, [name, scope, t]);

  return (
    <div className={name.includes("/desk/") ? "tf tf-app" : "tf"} ref={ref}>
      <div className="tf-view" aria-hidden="true">
        {/* le script remplace cette image quand on passe d'une leçon à l'autre */}
        <img src={`${name}.webp`} alt="" width="800" height="450" loading="lazy" decoding="async" />
        <video muted loop playsInline preload="none" tabIndex={-1} />
      </div>
      {/* pour la main seulement : le titre, à côté, mène au même endroit */}
      {href && <a href={href} tabIndex={-1} aria-hidden="true" suppressHydrationWarning />}
      <button type="button" className="film-btn" aria-label={t.pause}>
        <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="currentColor">
          <path className="i-play" d="M8 5l11 7-11 7z" />
          <path className="i-pause" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
        </svg>
      </button>
    </div>
  );
}
