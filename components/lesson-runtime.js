"use client";

import { useEffect, useRef, useState } from "react";
import { fitText } from "@/lib/fit-text";

/**
 * Ce qui vit dans une leçon : les figures qui se jouent à l'écran, « Rejouer »,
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
    scenes.forEach((s) => io.observe(s));
    off.push(() => io.disconnect());
    on(root, "click", (e) => {
      const b = e.target.closest?.(".replay");
      const scene = b?.closest(".anim-scene") || b?.closest(".figure");
      if (!scene) return;
      scene.classList.remove("play");
      void scene.offsetWidth;
      scene.classList.add("play");
    });

    // Les textes d'une figure se règlent avant qu'elle n'arrive à l'écran.
    const fit = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (!e.isIntersecting) continue;
          fit.unobserve(e.target);
          e.target.dataset.fit = fitText(e.target);
        }
      },
      { rootMargin: "900px 0px" }
    );
    // Les polices d'abord : la largeur d'un texte en dépend.
    document.fonts.ready.then(() => root.querySelectorAll("svg[viewBox]").forEach((s) => !s.closest("button") && fit.observe(s)));
    off.push(() => fit.disconnect());

    // Ce qui défile de côté (un tableau, une figure au téléphone) se défile aussi au clavier.
    const reach = () =>
      root.querySelectorAll(".table, .figure, .hero-chart, .formula").forEach((el) => {
        if (el.scrollWidth > el.clientWidth + 1) el.tabIndex = 0;
        else el.removeAttribute("tabindex");
      });
    reach();
    on(window, "resize", reach, { passive: true });

    // ── Bulles des sigles : recadrées au bord, ouvertes au toucher ──
    const place = (g) => {
      const pop = g?.querySelector(".gl-pop");
      if (!pop) return;
      pop.style.setProperty("--dx", "0px");
      const r = pop.getBoundingClientRect();
      const w = document.documentElement.clientWidth;
      const dx = r.left < 12 ? 12 - r.left : r.right > w - 12 ? w - 12 - r.right : 0;
      pop.style.setProperty("--dx", `${dx}px`);
      g.classList.toggle("below", g.getBoundingClientRect().top - pop.offsetHeight < 80);
    };
    const shut = (but) => root.querySelectorAll(".gl.on").forEach((g) => g !== but && g.classList.remove("on"));
    on(root, "pointerover", (e) => place(e.target.closest?.(".gl")));
    on(root, "focusin", (e) => place(e.target.closest?.(".gl")));
    on(document, "click", (e) => {
      if (e.target.closest?.(".gl-more")) return;
      const g = e.target.closest?.(".gl");
      shut(g);
      if (g && e.pointerType === "touch") {
        g.classList.toggle("on");
        place(g);
      }
    });
    on(document, "keydown", (e) => {
      if (e.key === "Escape") {
        shut();
        document.activeElement?.closest?.(".gl")?.blur();
      }
      if ((e.key === "Enter" || e.key === " ") && document.activeElement?.classList.contains("gl")) {
        e.preventDefault();
        document.activeElement.classList.toggle("on");
      }
    });

    // ── Chapitre courant et barre de lecture ──
    const heads = chapters.map((c) => document.getElementById(c.id)).filter(Boolean);
    const links = Array.from(document.querySelectorAll("[data-toc] a"));
    const bar = document.querySelector(".read");
    let cur = -1;
    let queued = 0;
    let moved = false;
    const look = () => {
      queued = 0;
      const line = window.innerHeight * 0.3;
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
    const fold = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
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
