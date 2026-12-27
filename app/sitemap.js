import { getLibrary } from "@/lib/library";
import { LANGS } from "@/lib/i18n-constants";
import { pathsFor } from "@/lib/meta";
import { SITE_URL } from "@/lib/site";

// Fabriqué à la demande, jamais au déploiement : un stockage muet une seconde ne
// doit pas faire échouer une mise en ligne. Les données, elles, sont en cache.
export const dynamic = "force-dynamic";

const abs = (paths) => Object.fromEntries(Object.entries(paths).map(([l, p]) => [l, SITE_URL + p]));

export default async function sitemap() {
  const lib = await getLibrary("en");
  const all = [...lib.lessons, ...lib.references];
  const last = Math.max(0, ...all.map((l) => l.updated || 0));
  const tracks = lib.tracks.map((t) => ({ path: `tracks/${t.key}`, updated: Math.max(0, ...t.lessons.map((l) => l.updated || 0)) }));
  const pages = [{ path: "", updated: last }, ...tracks, ...all];
  return pages.flatMap((p) => {
    const urls = abs(pathsFor(p.path));
    return LANGS.map((l) => ({
      url: urls[l],
      ...(p.updated ? { lastModified: new Date(p.updated) } : {}),
      alternates: { languages: urls },
    }));
  });
}
