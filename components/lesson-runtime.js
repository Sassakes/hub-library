"use client";

import { useEffect, useRef, useState } from "react";
import { mountFilm } from "@/lib/film-player";
import { mountQuiz } from "@/lib/quiz-player";
import { fitFigure } from "@/lib/fit-text";
import { glossaryTips } from "@/lib/tips";

/**
 * Ce qui vit dans une leçon : les figures (jouées à l'écran, réglées à sa largeur),
 * les bulles des sigles, le chapitre courant, la progression. Le contenu, lui,
 * est du HTML servi tel quel : sans JavaScript, la leçon se lit en entier.
 */
export function LessonRuntime({ slug, chapters }) {
  useEffect(() => {
    const root = document.querySelector(".lesson");
    if (!root) return;
    const off = [];
    const on = (el, type, fn, o) => {
      el.addEventListener(type, fn, o);
      off.push(() => el.removeEventListener(type, fn, o));
    };

    // ── Figures ──
    const scenes = root.querySelectorAll(".anim-scene");
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("play");
          io.unobserve(e.target);
        }
      },
      { threshold: 0.2 }
    );
    // Plus bas que l'écran : la figure attend, vide, qu'on y arrive. Déjà visible : elle reste.
    for (const s of scenes) {
      if (s.getBoundingClientRect().top > window.innerHeight) s.classList.add("arm");
      io.observe(s);
    }
    off.push(() => io.disconnect());
    on(root, "click", (e) => {
      const b = e.target.closest?.(".replay");
      const scene = b?.closest(".anim-scene") || b?.closest(".figure");
      if (!scene) return;
      scene.classList.add("arm");
      scene.classList.remove("play");
      void scene.offsetWidth;
      scene.classList.add("play");
    });

    // ── Les listes à cocher : l'état reste dans ce navigateur, leçon par leçon ──
    const boxes = Array.from(root.querySelectorAll(".check input"));
    if (boxes.length) {
      const key = `hub:check:${slug}`;
      let kept = [];
      try {
        kept = JSON.parse(localStorage.getItem(key) || "[]");
      } catch {}
      boxes.forEach((b, i) => {
        b.checked = kept.includes(i);
        on(b, "change", () => {
          try {
            localStorage.setItem(key, JSON.stringify(boxes.flatMap((x, j) => (x.checked ? [j] : []))));
          } catch {}
        });
      });
    }

    // ── La salle d'entraînement ──
    if (root.querySelector("[data-quiz-mount]")) off.push(mountQuiz(root, slug));

    // ── Les films de chapitre ──
    for (const el of root.querySelectorAll(".film-in")) off.push(mountFilm(el, JSON.parse(el.dataset.mount)));

    // ── Figures et tableaux : réglés à la largeur de l'écran, puis à chaque rotation ──
    // Ce qui déborde défile de côté : un fondu le dit, et le clavier y accède.
    const side = root.querySelectorAll(".fx, .table, .formula");
    const edges = (el) => {
      const max = el.scrollWidth - el.clientWidth;
      const more = max > 2;
      el.classList.toggle("fits", !more);
      el.toggleAttribute("data-left", more && el.scrollLeft > 4);
      el.toggleAttribute("data-right", more && el.scrollLeft < max - 4);
      if (more) el.tabIndex = 0;
      else el.removeAttribute("tabindex");
    };
    side.forEach((el) => on(el, "scroll", () => edges(el), { passive: true }));

    // Une figure se règle quand son cadre prend une largeur : au chargement, écran tourné,
    // ou quand l'onglet qui la cachait s'ouvre.
    const wide = new WeakMap();
    const queue = new Set();
    let moved = false; // la page a défilé
    let led = false; // … et c'est le lecteur qui la mène
    let busy = false;
    for (const type of ["wheel", "touchstart", "pointerdown", "keydown"]) on(window, type, () => (led = true), { passive: true });
    const settle = () => {
      const until = performance.now() + 10;
      for (const el of queue) {
        queue.delete(el);
        const pad = getComputedStyle(el);
        const room = el.clientWidth - parseFloat(pad.paddingLeft) - parseFloat(pad.paddingRight);
        const svg = el.querySelector("svg");
        if (svg) fitFigure(svg, room);
        edges(el);
        if (performance.now() > until) break;
      }
      if (queue.size) return void requestAnimationFrame(settle);
      busy = false;
      // Une ancre dans l'adresse : les figures d'au-dessus ont changé de hauteur, on y revient.
      if (led || location.hash.length < 2) return;
      document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ block: "start", behavior: "instant" });
    };
    const ro = new ResizeObserver((es) => {
      for (const { target: el } of es) {
        const w = el.clientWidth;
        if (!w || Math.abs(w - (wide.get(el) || 0)) < 8) continue;
        wide.set(el, w);
        if (el.matches(".fx")) queue.add(el);
        else edges(el);
      }
      if (!queue.size || busy) return;
      busy = true;
      requestAnimationFrame(settle);
    });
    // Les polices d'abord : la largeur d'un texte en dépend.
    document.fonts.ready.then(() => root.isConnected && side.forEach((el) => ro.observe(el)));
    off.push(() => ro.disconnect());

    off.push(glossaryTips(root));

    // ── Le sommaire déroulant se referme : chapitre choisi, toucher ailleurs, Échap ──
    const menu = document.querySelector(".tocm");
    if (menu) {
      const close = () => (menu.open = false);
      on(menu, "click", (e) => e.target.closest?.("a") && close());
      on(document, "pointerdown", (e) => menu.open && !menu.contains(e.target) && close());
      on(document, "keydown", (e) => {
        if (e.key !== "Escape" || !menu.open) return;
        close();
        menu.querySelector("summary").focus();
      });
    }

    // ── Chapitre courant et barre de lecture ──
    const heads = chapters.map((c) => document.getElementById(c.id)).filter(Boolean);
    const links = Array.from(document.querySelectorAll("[data-toc] a"));
    const bar = document.querySelector(".read");
    let cur = -1;
    let queued = 0;
    const look = () => {
      queued = 0;
      // Sous les barres fixes : sur un écran bas (téléphone couché), 30 % n'y suffit pas.
      const line = Math.max(window.innerHeight * 0.3, parseFloat(getComputedStyle(heads[0] || root).scrollMarginTop) + 12);
      let i = -1;
      heads.forEach((h, k) => {
        if (h.getBoundingClientRect().top <= line) i = k;
      });
      const r = root.getBoundingClientRect();
      // 0 quand la leçon passe sous la barre, 1 quand sa fin entre à l'écran.
      const p = Math.min(1, Math.max(0, (64 - r.top) / Math.max(1, r.height - window.innerHeight + 64)));
      bar?.style.setProperty("--p", p.toFixed(4));
      if (i === cur) return;
      cur = i;
      for (const a of links) {
        const k = Number(a.dataset.i);
        if (k === i) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
        a.toggleAttribute("data-past", k < i);
      }
      const now = document.querySelector("[data-toc-now]");
      if (now) now.textContent = i >= 0 ? chapters[i].title : "";
      if (moved && i >= 0) save(i);
    };
    const save = (i) => {
      const s = window.gexHub?.read()[slug];
      if (s?.d) return;
      window.gexHub?.patch(slug, { i, id: chapters[i].id });
    };
    on(window, "scroll", () => {
      moved = true;
      queued ||= requestAnimationFrame(look);
    }, { passive: true });
    on(window, "resize", () => (queued ||= requestAnimationFrame(look)), { passive: true });
    look();

    // ── Une page préparée d'avance (Speculation Rules) n'a encore été lue par personne ──
    const opened = () => {
      if (!/(?:^|;\s*)hub_seen=1/.test(document.cookie)) navigator.sendBeacon?.("/api/learn");
    };
    if (document.prerendering) on(document, "prerenderingchange", opened, { once: true });
    else opened();

    return () => off.forEach((f) => f());
  }, [slug, chapters]);
  return null;
}

/** La fin d'une leçon : un bouton qui la termine et mène à la suivante. */
export function Finish({ slug, next, t }) {
  const [done, setDone] = useState(false);
  const status = useRef(null);
  useEffect(() => {
    setDone(!!window.gexHub?.read()[slug]?.d);
  }, [slug]);

  function finish() {
    window.gexHub?.patch(slug, { d: 1 });
    if (next) window.location.assign(next);
    else {
      setDone(true);
      status.current?.focus();
    }
  }
  function undo() {
    window.gexHub?.patch(slug, { d: 0 });
    setDone(false);
  }

  if (done)
    return (
      <div className="fin-row">
        {next && (
          <a className="btn light" href={next}>
            {t.nextUp}
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
              <path d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          </a>
        )}
        <p className="fin-done" tabIndex={-1} ref={status} role="status">
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
            <path d="M3.5 8.5l3 3 6-7" />
          </svg>
          {t.finished}
        </p>
        <button type="button" className="plain" onClick={undo}>
          {t.undo}
        </button>
      </div>
    );
  return (
    <div className="fin-row">
      <button type="button" className="btn light" onClick={finish}>
        {next ? t.finish : t.finishLast}
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
          <path d={next ? "M3 8h10M9 4l4 4-4 4" : "M3.5 8.5l3 3 6-7"} />
        </svg>
      </button>
    </div>
  );
}

/** Le filtre du glossaire : masque les fiches et les titres vides. */
export function GlossaryFilter({ t }) {
  const [q, setQ] = useState("");
  const [none, setNone] = useState(false);
  useEffect(() => {
    const fold = (s) => s.normalize("NFD").replace(/[\u0300-\u036f\u2060]/g, "").toLowerCase();
    const w = fold(q.trim());
    let shown = 0;
    document.querySelectorAll(".lesson .chapter").forEach((sec) => {
      let any = 0;
      sec.querySelectorAll("[data-term]").forEach((el) => {
        const hit = !w || fold(el.textContent).includes(w);
        el.hidden = !hit;
        any += hit ? 1 : 0;
      });
      sec.hidden = !any;
      shown += any;
    });
    setNone(!shown);
  }, [q]);
  return (
    <div className="gf">
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.filter} aria-label={t.filter} autoComplete="off" spellCheck="false" />
      {none && <p role="status">{t.noMatch}</p>}
    </div>
  );
}
