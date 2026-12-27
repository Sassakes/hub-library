// Les métadonnées et les données structurées : une page, une adresse par langue.
import { LANGS } from "@/lib/i18n-constants";
import { SITE_URL, MAIN_URL } from "@/lib/site";

export const ogFor = (lang, path = "") => `/og/${lang}${path ? `/${path}` : ""}`;
export const pathsFor = (path = "") => Object.fromEntries(LANGS.map((l) => [l, `/${l}${path ? `/${path}` : ""}`]));

export function pageMeta({ lang, path = "", title, description, index = true, type = "article" }) {
  const paths = pathsFor(path);
  const images = [{ url: ogFor(lang, path), width: 1200, height: 630, alt: title }];
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    applicationName: "The Hub",
    alternates: { canonical: paths[lang], languages: { ...paths, "x-default": path ? paths.en : "/" } },
    openGraph: { title, description, url: paths[lang], siteName: "GexDash, The Hub", locale: lang, type, images },
    twitter: { card: "summary_large_image", title, description, site: "@gexdash", images },
    robots: index ? undefined : { index: false, follow: true },
    icons: { icon: [{ url: "/icon-32x32.png", sizes: "32x32" }, { url: "/icon-192x192.png", sizes: "192x192" }], apple: "/apple-icon.png" },
  };
}

const ORG = { "@type": "Organization", "@id": `${MAIN_URL}/#organization`, name: "GexDash", url: `${MAIN_URL}/` };
export const jsonLd = (o) => JSON.stringify(o).replace(/</g, "\\u003c");

export function homeLd({ lang, title, description, tracks }) {
  const url = `${SITE_URL}/${lang}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: "The Hub", url: `${SITE_URL}/`, inLanguage: LANGS, publisher: ORG },
      { "@type": "CollectionPage", "@id": `${url}#page`, url, name: title, description, inLanguage: lang, isPartOf: { "@id": `${SITE_URL}/#website` } },
      itemList(
        `${url}#tracks`,
        title,
        tracks.filter((t) => t.lessons.length).map((t) => ({ name: t.name, href: t.href }))
      ),
    ],
  };
}

const itemList = (id, name, items) => ({
  "@type": "ItemList",
  "@id": id,
  name,
  numberOfItems: items.length,
  itemListElement: items.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.name, url: `${SITE_URL}${x.href}` })),
});
const breadcrumb = (crumbs) => ({ "@type": "BreadcrumbList", itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${SITE_URL}${c.href}` })) });

export function trackLd({ lang, track, name, description, crumbs }) {
  const url = `${SITE_URL}${track.href}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "CollectionPage", "@id": `${url}#page`, url, name, description, inLanguage: lang, isPartOf: { "@id": `${SITE_URL}/#website` }, mainEntity: { "@id": `${url}#lessons` }, publisher: ORG },
      itemList(`${url}#lessons`, name, track.lessons.map((l) => ({ name: l.title, href: l.href }))),
      breadcrumb(crumbs),
    ],
  };
}

/** Le film d'une leçon, pour les moteurs : ce qu'il montre, étape par étape. */
const filmLd = ({ film, lang, url, date }) => ({
  "@type": "VideoObject",
  "@id": `${url}#film`,
  name: film.title,
  description: film.text.join(" "),
  thumbnailUrl: [`${SITE_URL}${film.src.w}.webp`],
  contentUrl: `${SITE_URL}${film.src.w}.mp4`,
  uploadDate: date,
  duration: `PT${Math.round(film.dur)}S`,
  inLanguage: lang,
  isFamilyFriendly: true,
  publisher: ORG,
});

export function lessonLd({ lang, lesson, crumbs, film }) {
  const url = `${SITE_URL}${lesson.href}`;
  const date = lesson.updated ? new Date(lesson.updated).toISOString() : undefined;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Article", "LearningResource"],
        "@id": `${url}#lesson`,
        headline: lesson.title,
        name: lesson.title,
        description: lesson.summary,
        url,
        mainEntityOfPage: url,
        image: `${SITE_URL}${ogFor(lang, lesson.path)}`,
        inLanguage: lang,
        learningResourceType: "Lesson",
        isAccessibleForFree: true,
        timeRequired: lesson.minutes ? `PT${lesson.minutes}M` : undefined,
        wordCount: lesson.words || undefined,
        dateModified: date,
        author: ORG,
        publisher: ORG,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        video: film ? { "@id": `${url}#film` } : undefined,
        hasPart: lesson.terms?.length ? undefined : lesson.chapters?.map((c) => ({ "@type": "WebPageElement", name: c.title, url: `${url}#${c.id}` })),
      },
      ...(film ? [filmLd({ film, lang, url, date })] : []),
      ...(lesson.terms?.length
        ? [{ "@type": "DefinedTermSet", "@id": `${url}#terms`, name: lesson.title, inLanguage: lang, hasDefinedTerm: lesson.terms.map((x) => ({ "@type": "DefinedTerm", name: x.name, description: x.text, url: `${url}#${x.id}` })) }]
        : []),
      breadcrumb(crumbs),
    ],
  };
}
