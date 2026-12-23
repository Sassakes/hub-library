"use client";

import { useRef, useState } from "react";

/**
 * Les quatre lectures du même graphique : des onglets, une légende, un lien
 * vers le parcours. Le dessin arrive tout fait du serveur (`children`) ; ici on
 * ne fait que dire quel calque se voit.
 */
export default function Readings({ items, label, cta, sample, children }) {
  const [on, setOn] = useState(0);
  const refs = useRef([]);
  const start = useRef(null);

  // Au doigt, on passe d'une lecture à l'autre en balayant le graphique.
  function onTouchEnd(e) {
    const a = start.current;
    const b = e.changedTouches[0];
    start.current = null;
    if (!a) return;
    const dx = b.clientX - a.x;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(b.clientY - a.y) * 1.6) return;
    setOn((i) => Math.min(items.length - 1, Math.max(0, i + (dx < 0 ? 1 : -1))));
  }

  function onKey(e) {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    const to = e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : d ? (on + d + items.length) % items.length : null;
    if (to === null) return;
    e.preventDefault();
    setOn(to);
    refs.current[to]?.focus();
  }

  const item = items[on];
  return (
    <figure className="rd" data-on={item.key}>
      <div className="rd-tabs" role="tablist" aria-label={label} onKeyDown={onKey}>
        {items.map((it, i) => (
          <button
            key={it.key}
            ref={(el) => (refs.current[i] = el)}
            type="button"
            role="tab"
            id={`rd-${it.key}`}
            aria-selected={i === on}
            aria-controls="rd-panel"
            tabIndex={i === on ? 0 : -1}
            onClick={() => setOn(i)}
          >
            {it.name}
          </button>
        ))}
      </div>
      <div
        className="rd-plot"
        id="rd-panel"
        role="tabpanel"
        aria-labelledby={`rd-${item.key}`}
        aria-describedby={`rd-text-${item.key}`}
        onTouchStart={(e) => (start.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null)}
        onTouchEnd={onTouchEnd}
      >
        {children}
      </div>
      <figcaption className="rd-cap">
        {/* les quatre textes occupent la même case : la plus longue fixe la hauteur, rien ne saute */}
        <div className="rd-texts">
          {items.map((it, i) => (
            <p key={it.key} id={`rd-text-${it.key}`} className={i === on ? "on" : ""}>
              {it.text}
            </p>
          ))}
        </div>
        <a className="link" href={item.href}>
          {cta}
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            <path d="M3 8h10M9 4l4 4-4 4" />
          </svg>
        </a>
        <span className="rd-sample">{sample}</span>
      </figcaption>
    </figure>
  );
}
