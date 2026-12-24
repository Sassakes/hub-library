import { ogImage } from "@/lib/og";
import { getLesson, getLibrary } from "@/lib/library";
import { dict } from "@/lib/i18n-dict";

// L'image de partage : /og/fr pour l'accueil, /og/fr/order-flow pour une leçon.
export async function GET(_req, { params: { lang, slug } }) {
  const t = dict[lang];
  if (!t || slug?.length > 1) return new Response(null, { status: 404 });
  let card;
  if (slug) {
    const lesson = await getLesson(lang, slug[0]);
    if (!lesson) return new Response(null, { status: 404 });
    card = {
      kicker: [lesson.track?.name, lesson.n ? t.lessonOf(lesson.n, lesson.track.lessons.length) : t.reference].filter(Boolean).join(", "),
      title: lesson.title,
      text: lesson.summary,
      film: lesson.film,
    };
  } else {
    const { lessons, tracks } = await getLibrary(lang);
    card = { kicker: tracks.map((x) => x.name).filter(Boolean).join(", "), title: t.h1.join("\n"), text: t.lede(lessons.length), film: "murs" };
  }
  const res = await ogImage(card);
  res.headers.set("Cache-Control", "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800");
  return res;
}
