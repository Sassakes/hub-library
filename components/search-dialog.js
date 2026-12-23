"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { find } from "@/lib/search";

// L'index d'une langue ne se charge qu'une fois par page, à la première ouverture.
const cache = {};
const loadIndex = (lang) =>
  (cache[lang] ||= fetch(`/api/search/${lang}`)
    .then((r) => {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    })
    .catch((e) => {
      delete cache[lang];
      throw e;
    }));

export default function SearchDialog({ lang, t, onClose }) {
  const [index, setIndex] = useState(null);
  const [failed, setFailed] = useState(false);
  const [q, setQ] = useState("");
  const [at, setAt] = useState(0);
  const dialog = useRef(null);
  const list = useRef(null);

  useEffect(() => {
    let live = true;
    loadIndex(lang).then(
      (i) => live && setIndex(i),
      () => live && setFailed(true)
    );
    const d = dialog.current;
    if (!d.open) d.showModal();
    const root = document.documentElement;
    root.classList.add("no-scroll");
    // Le clavier d'un téléphone recouvre la page sans la redimensionner (iOS) : la liste
    // s'arrête au-dessus de lui.
    const view = window.visualViewport;
    const fit = () => {
      d.style.setProperty("--vh", `${Math.round(view.height)}px`);
      d.style.setProperty("--vt", `${Math.round(view.offsetTop)}px`);
    };
    if (view) {
      fit();
      view.addEventListener("resize", fit);
      view.addEventListener("scroll", fit);
    }
    return () => {
      live = false;
      view?.removeEventListener("resize", fit);
      view?.removeEventListener("scroll", fit);
      root.classList.remove("no-scroll");
    };
  }, [lang]);

  const found = useMemo(() => (index ? find(index, q) : null), [index, q]);
  const groups = found
    ? [
        { key: "terms", title: t.searchTerms, items: found.terms },
        { key: "lessons", title: t.searchLessons, items: found.lessons },
        { key: "chapters", title: t.searchChapters, items: found.chapters },
      ].filter((g) => g.items.length)
    : [];
  const flat = groups.flatMap((g) => g.items);

  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [at, q]);

  function onKeyDown(e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (flat.length) setAt((at + (e.key === "ArrowDown" ? 1 : -1) + flat.length) % flat.length);
    } else if (e.key === "Enter" && flat[at]) {
      e.preventDefault();
      window.location.assign(flat[at].href);
      onClose();
    }
  }

  let i = -1;
  return (
    <dialog
      ref={dialog}
      className="sd"
      aria-label={t.search}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onPointerDown={(e) => e.target === dialog.current && onClose()}
    >
      <div className="sd-in">
        <div className="sd-field">
          <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true">
            <circle cx="7" cy="7" r="4.4" />
            <path d="M10.4 10.4L14 14" />
          </svg>
          <input
            autoFocus
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="sd-list"
            aria-activedescendant={flat[at] ? `sd-${at}` : undefined}
            aria-label={t.searchPlaceholder}
            placeholder={t.searchPlaceholder}
            autoComplete="off"
            spellCheck="false"
            enterKeyHint="go"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setAt(0);
            }}
            onKeyDown={onKeyDown}
          />
          <button type="button" onClick={onClose}>
            {t.close}
          </button>
        </div>
        <div className="sd-list" id="sd-list" role="listbox" aria-label={t.search} ref={list}>
          {failed && <p className="sd-note">{t.searchError}</p>}
          {!failed && !index && <p className="sd-note">{t.searchLoading}</p>}
          {index && !flat.length && <p className="sd-note">{t.searchEmpty}</p>}
          {groups.map((g) => (
            <div key={g.key} role="group" aria-label={g.title}>
              <p className="sd-group">{g.title}</p>
              {g.items.map((it) => {
                i += 1;
                const n = i;
                return (
                  <a key={it.href + it.name} id={`sd-${n}`} role="option" aria-selected={n === at} href={it.href} onPointerMove={() => at !== n && setAt(n)} onClick={onClose} className={`sd-row ${g.key}`} tabIndex={-1}>
                    <span className="sd-name">{it.name}</span>
                    <span className="sd-more">{it.show || it.more}</span>
                  </a>
                );
              })}
            </div>
          ))}
        </div>
        <p className="sd-hint">{t.searchHint}</p>
      </div>
    </dialog>
  );
}
