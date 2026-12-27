import { getLibrary } from "@/lib/library";
import { SITE_URL, MAIN_URL } from "@/lib/site";

// Fabriqué à la demande, jamais au déploiement : un stockage muet une seconde ne
// doit pas faire échouer une mise en ligne. Les données, elles, sont en cache.
export const dynamic = "force-dynamic";

/** Le plan du site pour un assistant : ce que chaque leçon explique, et où. */
export async function GET() {
  const { tracks, lessons } = await getLibrary("en");
  const line = (l) => `- [${l.title}](${SITE_URL}${l.href}): ${l.summary}`;
  const body = [
    "# The Hub, by GexDash",
    "",
    `> ${lessons.length} illustrated lessons on reading a futures chart (NQ, ES): the contract and risk, order flow, footprint, ICT, options and dealer gamma. Each lesson opens with a short film. Open to everyone, no account needed.`,
    "",
    "Every lesson exists in English (/en), French (/fr), Spanish (/es) and German (/de), at the same address after the language. The charts in the lessons use sample data. Educational content, not financial advice.",
    "",
    ...tracks.flatMap((t) => [`## [${t.name || "Other lessons"}](${SITE_URL}${t.href})`, "", ...(t.text ? [t.text, ""] : []), ...t.lessons.map(line), ...t.references.map(line), ""]),
    "## The product",
    "",
    `- [GexDash](${MAIN_URL}): live GEX levels and order flow for index futures. Product facts: ${MAIN_URL}/llms.txt`,
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
}
