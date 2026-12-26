import { NextResponse } from "next/server";
import { getLibrary, getLesson } from "@/lib/library";
import { LANGS } from "@/lib/i18n-constants";
import { GLOSSARY, LEXICON } from "@/lib/glossary";

export const revalidate = 300;

/** L'index de la recherche d'une langue : leçons, chapitres, sigles, fiches du glossaire et signes de l'atlas. */
export async function GET(_req, { params: { lang } }) {
  if (!LANGS.includes(lang)) return NextResponse.json({ error: "unknown language" }, { status: 404 });
  const [lib, lexicon, atlas] = await Promise.all([getLibrary(lang), getLesson(lang, "glossary"), getLesson(lang, "screen-atlas")]);
  const all = [...lib.lessons, ...lib.references];
  const i = LANGS.indexOf(lang) + 1;

  const entries = lexicon?.terms || [];
  const has = new Set(entries.map((x) => x.id));
  // Un sigle sans fiche mène à la première leçon qui l'emploie dans un titre, sinon au glossaire.
  const homeOf = (term) => {
    const re = new RegExp(`(^|[^\\w])${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^\\w]|$)`);
    for (const l of all) {
      const c = l.chapters.find((x) => re.test(x.title));
      if (c) return `${l.href}#${c.id}`;
      if (re.test(l.title) || re.test(l.summary)) return l.href;
    }
    return lexicon?.href || `/${lang}`;
  };
  const names = (id) => Object.keys(GLOSSARY).filter((k) => LEXICON[k] === id).map((k) => `${k} ${GLOSSARY[k][0]}`).join(" ");
  const terms = [
    // Une fiche répond aussi au nom complet de ses sigles (« VAH / VAL » : Value Area High).
    ...entries.map((x) => ({ name: x.name, more: names(x.id), show: x.text, href: `${lexicon.href}#${x.id}` })),
    ...Object.entries(GLOSSARY)
      .filter(([k]) => !has.has(LEXICON[k]))
      .map(([k, g]) => ({ name: k, more: g[0], show: `${g[0]} : ${g[i]}`, href: homeOf(k) })),
    // Un signe vu à l'écran, et qu'on ne sait pas nommer autrement.
    ...(atlas?.signs || []).map((x) => ({ name: x.name, show: x.text, href: `${atlas.href}#${x.id}` })),
  ];

  return NextResponse.json({
    lessons: all.map((l) => ({ name: l.title, more: l.summary, href: l.href })),
    chapters: all.filter((l) => !l.reference).flatMap((l) => l.chapters.map((c) => ({ name: c.title, more: l.title, href: `${l.href}#${c.id}` }))),
    terms,
  });
}
