"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LANGS, LANG_COOKIE, LANG_META } from "@/lib/i18n-constants";
import SearchDialog from "@/components/search-dialog";

/** Le choix suit le membre d'un site à l'autre : même cookie que l'app, posé sur le domaine parent. */
function rememberLang(l) {
  const host = window.location.hostname;
  const domain = host === "gexdash.app" || host.endsWith(".gexdash.app") ? "; domain=.gexdash.app" : "";
  const secure = window.location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${LANG_COOKIE}=${l}; path=/; max-age=31536000${domain}; samesite=lax${secure}`;
}

/**
 * La barre, la même sur toutes les pages. `paths` : l'adresse de CETTE page
 * dans chaque langue, pour que changer de langue ne ramène jamais à l'accueil.
 */
export default function Nav({ lang, paths, t, appUrl, here }) {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(null); // null | "menu" | "lang" | "search"
  const [admin, setAdmin] = useState(false);
  const [keys, setKeys] = useState("Ctrl K");
  const ref = useRef(null);
  const langBtn = useRef(null);
  const menuBtn = useRef(null);
  const searchBtn = useRef(null);

  const close = useCallback(() => setOpen(null), []);
  const closeSearch = useCallback(() => {
    setOpen(null);
    searchBtn.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    setAdmin(/(?:^|;\s*)hub_admin=1/.test(document.cookie));
    if (/Mac/.test(navigator.platform)) setKeys("\u2318 K");
    // iOS ne montre l'état « pressé » (:active) que si la page écoute le toucher.
    const touched = () => {};
    document.addEventListener("touchstart", touched, { passive: true });
    const onKey = (e) => {
      const typing = /^(input|textarea|select)$/i.test(e.target?.tagName || "");
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") || (e.key === "/" && !typing)) {
        e.preventDefault();
        setOpen("search");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("touchstart", touched);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (open !== "menu" && open !== "lang") return;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      close();
      (open === "lang" ? langBtn : menuBtn).current?.focus();
    };
    const onOut = (e) => {
      if (!ref.current?.contains(e.target)) close();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onOut);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onOut);
    };
  }, [open, close]);

  const links = [
    { key: "track", label: t.navLessons, href: `/${lang}#lessons` },
    { key: "glossary", label: t.navGlossary, href: `/${lang}/glossary` },
    { key: "tools", label: t.navTools, href: `/${lang}#tools` },
  ];
  const langLinks = LANGS.map((l) => (
    <a key={l} href={paths[l]} hrefLang={l} lang={l} aria-current={l === lang ? "true" : undefined} onClick={() => rememberLang(l)}>
      <span>{LANG_META[l].name}</span>
      {l === lang && (
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
          <path d="M3.5 8.5l3 3 6-7" />
        </svg>
      )}
    </a>
  ));

  return (
    <header ref={ref} className={`nav${solid || open === "menu" ? " solid" : ""}`}>
      <a className="skip" href="#content">
        {t.skip}
      </a>
      <div className="wrap nav-in">
        <a className="brand" href={`/${lang}`} aria-label="GexDash, The Hub">
          <img src="/gd-mark.png" alt="" width={30} height={21} />
          <span>
            GexDash <i>The Hub</i>
          </span>
        </a>
        <nav className="nav-links" aria-label={t.navMain}>
          {links.map((l) => (
            <a key={l.key} href={l.href} aria-current={here === l.key ? (l.key === "track" ? "true" : "page") : undefined}>
              {l.label}
            </a>
          ))}
          {admin && <a href="/admin">{t.admin}</a>}
        </nav>
        <div className="nav-end">
          <button ref={searchBtn} type="button" className="nav-search" onClick={() => setOpen("search")} aria-label={t.search}>
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
              <circle cx="7" cy="7" r="4.4" />
              <path d="M10.4 10.4L14 14" />
            </svg>
            <span>{t.search}</span>
            <kbd>{keys}</kbd>
          </button>
          <div className="nav-lang">
            <button ref={langBtn} type="button" aria-expanded={open === "lang"} aria-controls="lang-menu" aria-label={`${t.language}, ${LANG_META[lang].name}`} onClick={() => setOpen(open === "lang" ? null : "lang")}>
              {lang.toUpperCase()}
              <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
                <path d="M4 6l4 4 4-4" />
              </svg>
            </button>
            <div id="lang-menu" className="pop" hidden={open !== "lang"}>
              {langLinks}
            </div>
          </div>
          <a className="btn dark sm nav-app" href={appUrl}>
            {t.openApp}
          </a>
          <button ref={menuBtn} type="button" className="burger" aria-expanded={open === "menu"} aria-controls="menu" aria-label={open === "menu" ? t.menuClose : t.menuOpen} onClick={() => setOpen(open === "menu" ? null : "menu")}>
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d={open === "menu" ? "M6 6l12 12M18 6L6 18" : "M4 8h16M4 16h16"} />
            </svg>
          </button>
        </div>
      </div>
      <div id="menu" className="menu" hidden={open !== "menu"}>
        <div className="wrap">
          {links.map((l) => (
            <a key={l.key} href={l.href} onClick={close}>
              {l.label}
            </a>
          ))}
          {admin && <a href="/admin">{t.admin}</a>}
          <a href={appUrl}>{t.openApp}</a>
          <div className="menu-lang" role="group" aria-label={t.language}>
            {LANGS.map((l) => (
              <a key={l} href={paths[l]} hrefLang={l} aria-label={LANG_META[l].name} aria-current={l === lang ? "true" : undefined} onClick={() => rememberLang(l)}>
                {l.toUpperCase()}
              </a>
            ))}
          </div>
        </div>
      </div>
      {open === "search" && <SearchDialog lang={lang} t={t} onClose={closeSearch} />}
    </header>
  );
}
