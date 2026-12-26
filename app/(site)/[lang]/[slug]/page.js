import { notFound } from "next/navigation";
import Shell, { Arrow, pick } from "@/components/shell";
import Film from "@/components/film";
import TrackFilm from "@/components/track-film";
import { Finish, GlossaryFilter, LessonRuntime } from "@/components/lesson-runtime";
import { FIGURE_DEFS } from "@/lib/figures/index.js";
import { filmFile, filmHtml, filmOf } from "@/lib/films";
import { getLesson, getLibrary } from "@/lib/library";
import { dict, fmtDate, fmtMinutes } from "@/lib/i18n-dict";
import { jsonLd, lessonLd, pageMeta } from "@/lib/meta";
import { PROGRESS_SCRIPT } from "@/lib/progress";

export const revalidate = 300;
// Aucune page au déploiement : chacune se fabrique à sa première visite, puis se
// sert toute faite. Sans cette liste vide, Next les referait à chaque visite.
export const generateStaticParams = () => [];

export async function generateMetadata({ params: { lang, slug } }) {
  const lesson = await getLesson(lang, slug);
  if (!lesson) return {};
  return pageMeta({
    lang,
    path: lesson.path,
    title: `${lesson.title} | The Hub`,
    description: lesson.summary,
    index: !lesson.hidden,
  });
}

export default async function LessonPage({ params: { lang, slug } }) {
  const lesson = await getLesson(lang, slug);
  if (!lesson) notFound();
  const t = dict[lang];
  const { tracks } = await getLibrary(lang);
  const { track, next, prev } = lesson;
  const isGlossary = lesson.terms?.length > 0;
  const film = lesson.native ? filmOf(lesson.slug, lang) : null;

  const crumbs = [
    { name: t.crumbHome, href: `/${lang}` },
    ...(track ? [{ name: track.name || t.other, href: `/${lang}#${track.key}` }] : []),
    { name: lesson.title, href: lesson.href },
  ];
  const meta = [
    lesson.n ? t.lessonOf(lesson.n, track.lessons.length) : t.reference,
    lesson.minutes && !isGlossary ? fmtMinutes(lesson.minutes, lang) : null,
    lesson.native && !isGlossary ? t.chapters(lesson.chapters.length) : null,
    lesson.updated ? t.updated(fmtDate(lesson.updated, lang)) : null,
  ].filter(Boolean);

  const toc = lesson.native && (
    <ol>
      {lesson.chapters.map((c, i) => (
        <li key={c.id}>
          <a href={`#${c.id}`} data-i={i}>
            {c.title}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <Shell lang={lang} path={lesson.path} here={isGlossary ? "glossary" : undefined} tracks={tracks}>
      {!lesson.hidden && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(lessonLd({ lang, lesson, crumbs, film })) }} />}
      <div className="read" aria-hidden="true" />

      <header className="wrap lh">
        <nav aria-label="Breadcrumb">
          <ol>
            {crumbs.slice(0, -1).map((c) => (
              <li key={c.href}>
                <a href={c.href}>{c.name}</a>
              </li>
            ))}
          </ol>
        </nav>
        <h1>{lesson.title}</h1>
        {lesson.thesis && !isGlossary && <p className="lh-thesis">{lesson.thesis}</p>}
        <p className="lh-meta">
          {meta.map((m) => (
            <span key={m}>{m}</span>
          ))}
        </p>
      </header>

      {film && <Film film={{ ...pick(film, ["src", "app", "dur", "steps"]), t: pick(t, ["play", "pause"]) }} html={filmHtml(film, { t, lang, first: true })} title={film.title} />}

      {lesson.native ? (
        <>
          <details className="tocm" data-toc="">
            <summary>
              <span>{t.tocMobile}</span>
              <b data-toc-now="" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: "" }} />
              <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                <path d="M4 6l4 4 4-4" />
              </svg>
            </summary>
            {toc}
          </details>
          <div className="wrap lb">
            <article>
              <style dangerouslySetInnerHTML={{ __html: lesson.css }} />
              <svg width="0" height="0" className="fg-defs" aria-hidden="true" dangerouslySetInnerHTML={{ __html: FIGURE_DEFS }} />
              {lesson.leadHtml && <div className="lh-lead" dangerouslySetInnerHTML={{ __html: lesson.leadHtml }} />}
              {isGlossary && <GlossaryFilter t={pick(t, ["filter", "noMatch"])} />}
              <div className={`lesson l-${lesson.path}`} lang={lang} data-lang={lang} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: `${lesson.intro ? `<div class="intro">${lesson.intro}</div>` : ""}${lesson.body}` }} />
              {lesson.scripts.map((s, i) => (
                <script key={i} dangerouslySetInnerHTML={{ __html: `(function(){${s}\n})()` }} />
              ))}
              <script dangerouslySetInnerHTML={{ __html: PROGRESS_SCRIPT }} />
              <LessonRuntime slug={lesson.slug} chapters={lesson.chapters} />
            </article>
            <aside data-toc="">
              <nav aria-label={lesson.reference ? t.tocMobile : t.toc}>
                <p>{lesson.reference ? t.tocMobile : t.toc}</p>
                {toc}
                {lesson.indicator && (
                  <a className="link" href={lesson.indicator} target="_blank" rel="noopener noreferrer">
                    {t.indicator}
                    <Arrow out />
                  </a>
                )}
              </nav>
            </aside>
          </div>
        </>
      ) : (
        <div className="wrap">
          <iframe className="raw" src={`/api/raw/${lesson.slug}`} title={lesson.title} sandbox="allow-scripts allow-same-origin" />
          <script dangerouslySetInnerHTML={{ __html: PROGRESS_SCRIPT }} />
        </div>
      )}

      <section className="fin">
        <div className="wrap">
          {lesson.n ? (
            <div className="fin-in">
              <div>
                {next ? (
                  <>
                    <p className="fin-k">
                      {t.nextUp}
                      {next.track !== track.key && `, ${next.trackName}`}
                    </p>
                    <h2>{next.title}</h2>
                    <p className="fin-p">{next.summary}</p>
                  </>
                ) : (
                  <h2>{t.lastText}</h2>
                )}
                <Finish slug={lesson.slug} next={next?.href || null} t={pick(t, ["finish", "finishLast", "finished", "undo", "nextUp"])} />
              </div>
              {next?.film && <TrackFilm name={filmFile(next.film, "s", lang)} href={next.href} t={pick(t, ["play", "pause"])} />}
            </div>
          ) : null}
          <nav className="fin-nav" aria-label={t.allLessons}>
            {prev && <a href={prev.href}>{t.prevLesson}</a>}
            <a href={`/${lang}#${track?.key || "lessons"}`}>{t.allLessons}</a>
            {track && <a href={track.live}>{t.liveTrack}</a>}
          </nav>
        </div>
      </section>
    </Shell>
  );
}
