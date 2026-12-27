// La bibliothèque telle que les pages la montrent : le manifest de l'admin, le
// programme (lib/curriculum.js) et ce que le moteur lit dans chaque module
// (durée, chapitres). Serveur seulement.
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { getManifestCached, readModule } from "@/lib/store";
import { readContent, withContent } from "@/lib/content";
import { buildLesson } from "@/lib/lesson";
import { typo } from "@/lib/typo";
import { LESSON_FILM } from "@/lib/films";
import { LESSONS, TRACKS, docTitle, isHidden, isReference, pathOf, slugOf, trackName } from "@/lib/curriculum";

// Un déploiement peut changer le moteur : ce qu'il a lu avant ne vaut plus rien.
const ENGINE = process.env.VERCEL_GIT_COMMIT_SHA || "local";

export const hrefFor = (lang) => (slug) => `/${lang}/${pathOf(slug)}`;

// Les sigles ambigus (« ES », « CE », « VAL ») ne sont expliqués que dans les
// parcours qui les emploient dans ce sens.
const NARROW_TRACKS = new Set(["bases", "flow", "footprint", "ict", "desk", "setups"]);

const parse = unstable_cache(
  async (blobUrl, slug, lang, narrow, known) => {
    // Pas d'adresse dans le stockage : la leçon vit dans le dépôt (lib/content.js).
    const html = blobUrl ? await readModule({ blobUrl, slug }) : await readContent(slug);
    const here = new Set(known.split(","));
    return buildLesson(html, { lang, slug, narrow, hrefOf: (s) => (here.has(s) ? hrefFor(lang)(s) : null) });
  },
  ["hub-lesson", ENGINE],
  { revalidate: 60 * 60 * 24 * 30 }
);

function readLesson(doc, lang, docs) {
  const track = TRACKS[doc.categoryId]?.key;
  const known = docs.filter((d) => !isHidden(d)).map((d) => d.slug).sort().join(",");
  return parse(doc.local ? null : doc.blobUrl, doc.slug, lang, !track || NARROW_TRACKS.has(track), known);
}

const shorten = (s, max = 150) => (s.length <= max ? s : `${s.slice(0, max).replace(/\s+\S*$/, "")}…`);

function describe(doc, parsed, lang) {
  const own = LESSONS[doc.slug]?.summary;
  return {
    slug: doc.slug,
    path: pathOf(doc.slug),
    href: hrefFor(lang)(doc.slug),
    title: typo(docTitle(doc, lang), lang),
    summary: typo(own?.[lang] || shorten(parsed.lead || ""), lang),
    minutes: parsed.minutes || null,
    words: parsed.words || null,
    chapters: parsed.chapters || [],
    updated: doc.updatedAt || doc.createdAt || null,
    film: LESSON_FILM[doc.slug] || null,
    reference: isReference(doc),
    hidden: isHidden(doc),
    indicator: doc.indicator?.enabled && doc.indicator.url ? doc.indicator.url : null,
  };
}

/** Tout ce que l'accueil, la recherche et le plan du site montrent. */
// `cache` : la page et ses métadonnées demandent la même chose, une seule fois.
export const getLibrary = cache(async (lang) => {
  const manifest = withContent(await getManifestCached());
  const docs = [...manifest.docs].sort((a, b) => a.order - b.order);
  const parsed = new Map(await Promise.all(docs.map(async (d) => [d.slug, await readLesson(d, lang, docs)])));

  const cats = [...manifest.categories].sort((a, b) => a.order - b.order);
  if (docs.some((d) => !d.categoryId)) cats.push({ id: null, name: null });

  const tracks = cats
    .map((cat) => {
      const all = docs
        .filter((d) => (d.categoryId || null) === cat.id && !isHidden(d))
        .map((d) => describe(d, parsed.get(d.slug), lang));
      const lessons = all.filter((l) => !l.reference).map((l, i) => ({ ...l, n: i + 1 }));
      const own = TRACKS[cat.id] || {};
      const key = own.key || (cat.id || "autres").replace(/_/g, "-");
      return {
        id: cat.id || "autres",
        key,
        name: cat.name === null ? null : trackName(cat, lang),
        href: `/${lang}/tracks/${key}`,
        group: own.group || "learn",
        text: typo(own.text?.[lang] || "", lang) || null,
        line: typo((own.line || own.text)?.[lang] || "", lang) || null,
        live: own.live || "https://www.gexdash.app",
        film: own.film || lessons.find((l) => l.film)?.film || null,
        minutes: lessons.reduce((s, l) => s + (l.minutes || 0), 0),
        // les étapes d'un long parcours : chacune commence à sa première leçon
        stages: (own.stages || []).map((s) => ({ from: s.from, name: typo(s.name[lang], lang), text: typo(s.text[lang], lang) })),
        lessons,
        references: all.filter((l) => l.reference),
      };
    })
    .filter((t) => t.lessons.length || t.references.length);

  return {
    tracks,
    lessons: tracks.flatMap((t) => t.lessons.map((l) => ({ ...l, track: t.key, trackName: t.name }))),
    references: tracks.flatMap((t) => t.references),
    scripts: manifest.links?.scripts || [],
    links: manifest.links || {},
  };
});

/** Un parcours, ses voisins, et sa place dans l'ordre. `null` : adresse inconnue. */
export const getTrack = cache(async (lang, key) => {
  const { tracks } = await getLibrary(lang);
  const i = tracks.findIndex((t) => t.key === key);
  return i < 0 ? null : { track: tracks[i], next: tracks[i + 1] || null, tracks };
});

/** Une leçon entière, avec sa place dans le parcours. `null` : adresse inconnue. */
export const getLesson = cache(async (lang, path) => {
  const manifest = withContent(await getManifestCached());
  const slug = slugOf(path);
  const doc = manifest.docs.find((d) => d.slug === slug);
  if (!doc) return null;
  const parsed = await readLesson(doc, lang, manifest.docs);
  const library = await getLibrary(lang);
  const meta = describe(doc, parsed, lang);
  const track = library.tracks.find((t) => [...t.lessons, ...t.references].some((l) => l.slug === slug)) || null;
  const i = library.lessons.findIndex((l) => l.slug === slug);
  return {
    ...meta,
    ...parsed,
    title: meta.title,
    n: i >= 0 ? library.lessons[i].n : null,
    track,
    prev: i > 0 ? library.lessons[i - 1] : null,
    next: i >= 0 ? library.lessons[i + 1] || null : null,
  };
});
