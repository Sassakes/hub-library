import { ogImage } from "@/lib/og";
import { getLesson, getLibrary, getTrack } from "@/lib/library";
import { dict, fmtMinutes } from "@/lib/i18n-dict";
import { filmFile } from "@/lib/films";

// Les leçons sans film à elles : l'atlas montre ses signes, les salles d'entraînement et les mémos une image du parcours.
const STILL = {
  "desk-atlas": (lang) => `/desk/atlas/og-${lang === "fr" ? "fr" : "en"}`,
  "desk-entrainement": (lang) => filmFile("absorption", "og", lang),
  "desk-routine": (lang) => filmFile("seance_entiere", "og", lang),
  "setups-entrainement": (lang) => filmFile("valeur", "og", lang),
  "setups-fiches": (lang) => filmFile("journee", "og", lang),
};

// L'image de partage : /og/fr pour l'accueil, /og/fr/order-flow pour une leçon, /og/fr/tracks/desk pour un parcours.
export async function GET(_req, { params: { lang, slug } }) {
  const t = dict[lang];
  const isTrack = slug?.length === 2 && slug[0] === "tracks";
  if (!t || (slug?.length > 1 && !isTrack)) return new Response(null, { status: 404 });
  let card;
  if (isTrack) {
    const found = await getTrack(lang, slug[1]);
    if (!found) return new Response(null, { status: 404 });
    const { track } = found;
    card = {
      kicker: `${t.lessons(track.lessons.length)}, ${fmtMinutes(track.minutes, lang)}`,
      title: track.name || t.other,
      text: track.text || "",
      film: track.film ? filmFile(track.film, "og", lang) : undefined,
    };
  } else if (slug) {
    const lesson = await getLesson(lang, slug[0]);
    if (!lesson) return new Response(null, { status: 404 });
    card = {
      kicker: [lesson.track?.name, lesson.n ? t.lessonOf(lesson.n, lesson.track.lessons.length) : t.reference].filter(Boolean).join(", "),
      title: lesson.title,
      text: lesson.summary,
      film: lesson.film ? filmFile(lesson.film, "og", lang) : STILL[lesson.slug]?.(lang),
    };
  } else {
    const { lessons } = await getLibrary(lang);
    card = { title: t.h1.join("\n"), text: t.lede(lessons.length), film: "/films/accueil-og" };
  }
  const res = await ogImage(card);
  res.headers.set("Cache-Control", "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800");
  return res;
}
