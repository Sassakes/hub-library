import Nav from "@/components/nav";
import { pathsFor } from "@/lib/meta";
import { dict } from "@/lib/i18n-dict";
import { APP_URL, CHANGELOG_URL, DISCORD_URL, DOCS_URL, MAIN_URL, PRIVACY_URL, X_URL, YOUTUBE_URL } from "@/lib/site";

const NAV_KEYS = ["skip", "navMain", "navLessons", "navGlossary", "navTools", "openApp", "search", "menuOpen", "menuClose", "language", "admin", "close", "searchPlaceholder", "searchLessons", "searchChapters", "searchTerms", "searchEmpty", "searchError", "searchLoading", "searchHint"];

/** Les seuls textes dont un composant client a besoin : le dictionnaire entier ne part pas. */
export const pick = (t, keys) => Object.fromEntries(keys.map((k) => [k, t[k]]));

export const Arrow = ({ out = false }) => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
    <path d={out ? "M5.5 4.5h6v6M11.5 4.5l-7 7" : "M3 8h10M9 4l4 4-4 4"} />
  </svg>
);

/** `tracks` : pour le pied de page. Absent (page d'erreur) : la colonne s'efface. */
export default function Shell({ lang, path = "", here, tracks = [], children }) {
  const t = dict[lang];
  return (
    <div className="site">
      <Nav lang={lang} paths={pathsFor(path)} t={pick(t, NAV_KEYS)} appUrl={APP_URL} here={here} />
      <main id="content" tabIndex={-1}>
        {children}
      </main>
      <footer className="sf">
        <div className="wrap sf-in">
          <div className="sf-brand">
            <a className="brand" href={`/${lang}`}>
              <img src="/gd-mark.png" alt="" width={30} height={21} loading="lazy" />
              <span>
                GexDash <i>The Hub</i>
              </span>
            </a>
            <p>{t.footerText}</p>
          </div>
          {tracks.length > 0 && (
            <nav aria-label={t.footerLearn}>
              <h2>{t.footerLearn}</h2>
              {tracks.map((tr) => (
                <a key={tr.key} href={`/${lang}#${tr.key}`}>
                  {tr.name || t.other}
                </a>
              ))}
              <a href={`/${lang}/glossary`}>{t.navGlossary}</a>
            </nav>
          )}
          <nav aria-label={t.footerProduct}>
            <h2>{t.footerProduct}</h2>
            <a href={MAIN_URL}>GexDash</a>
            <a href={DOCS_URL}>{t.footerDocs}</a>
            <a href={CHANGELOG_URL}>{t.footerNews}</a>
            <a href={PRIVACY_URL}>{{ fr: "Confidentialité", en: "Privacy", es: "Privacidad", de: "Datenschutz" }[lang]}</a>
          </nav>
          <nav aria-label={t.footerCommunity}>
            <h2>{t.footerCommunity}</h2>
            <a href={DISCORD_URL}>Discord</a>
            <a href={X_URL}>X</a>
            <a href={YOUTUBE_URL}>YouTube</a>
          </nav>
        </div>
        <p className="wrap sf-legal">{t.legal}</p>
      </footer>
    </div>
  );
}
