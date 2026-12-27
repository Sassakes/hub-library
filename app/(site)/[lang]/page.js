import { Fragment } from "react";
import Shell, { Arrow } from "@/components/shell";
import Readings from "@/components/readings";
import { ReadingsChart } from "@/components/readings-chart";
import TrackFilm from "@/components/track-film";
import { filmFile } from "@/lib/films";
import { getLibrary } from "@/lib/library";
import { getLearners } from "@/lib/learners";
import { dict, fmtMinutes, fmtNumber } from "@/lib/i18n-dict";
import { homeLd, jsonLd, pageMeta } from "@/lib/meta";
import { PROGRESS_SCRIPT } from "@/lib/progress";
import { MAIN_URL } from "@/lib/site";

export const revalidate = 300;
// Aucune page au déploiement : chacune se fabrique à sa première visite, puis se
// sert toute faite. Sans cette liste vide, Next les referait à chaque visite.
export const generateStaticParams = () => [];

export async function generateMetadata({ params: { lang } }) {
  const { lessons } = await getLibrary(lang);
  const t = dict[lang];
  return pageMeta({ lang, title: t.homeTitle, description: t.homeDescription(lessons.length), type: "website" });
}

function Row({ lesson, t, lang }) {
  return (
    <a className="lr" href={lesson.href} data-lesson={lesson.slug} data-title={lesson.title} data-film={lesson.film ? filmFile(lesson.film, "s", lang) : undefined} data-ref={lesson.reference ? "" : undefined} suppressHydrationWarning>
      <span className="lr-n" aria-hidden="true">
        {lesson.reference ? (
          <svg viewBox="0 0 16 16" width="16" height="16">
            <path d="M4 2.5h7a1 1 0 011 1v10l-4.5-2.6L3 13.5v-10a1 1 0 011-1z" />
          </svg>
        ) : (
          <>
            <i>{lesson.n}</i>
            <svg viewBox="0 0 16 16" width="16" height="16">
              <path d="M3.5 8.5l3 3 6-7" />
            </svg>
          </>
        )}
      </span>
      <span className="lr-t">
        <b>{lesson.title}</b>
        <span>{lesson.summary}</span>
      </span>
      <span className="lr-e">
        <span data-done="" hidden suppressHydrationWarning className="sr">
          {t.done}.
        </span>
        {lesson.minutes && <span>{fmtMinutes(lesson.minutes, lang)}</span>}
        <Arrow />
      </span>
    </a>
  );
}

/** Un parcours mis en avant : ses étapes d'un côté, son film de l'autre. Passer sur une étape montre le sien. */
function Feature({ track, t, lang, film, flip }) {
  const stages = track.stages.map((s) => ({ ...s, lesson: track.lessons.find((l) => l.slug === s.from) })).filter((s) => s.lesson);
  if (!stages.length) return null;
  const [first] = track.lessons;
  return (
    <section className={flip ? "wrap feat flip" : "wrap feat"} aria-labelledby={`feat-${track.key}`}>
      <div className="feat-in">
        <div className="feat-t">
          <h2 id={`feat-${track.key}`}>{track.name}</h2>
          <p>{t.feature.text[track.key] || track.text}</p>
          <ol>
            {stages.map((s) => (
              <li key={s.from}>
                <a href={s.lesson.href} data-film={s.lesson.film ? filmFile(s.lesson.film, "s", lang) : undefined}>
                  <b>{s.name}</b>
                  <span>{s.text}</span>
                </a>
              </li>
            ))}
          </ol>
          <div className="feat-cta">
            <a className="btn light" href={first.href}>
              {t.feature.cta}
              <Arrow />
            </a>
            <a className="link" href={`#${track.key}`}>
              {t.lessons(track.lessons.length)}, {fmtMinutes(track.minutes, lang)}
            </a>
          </div>
        </div>
        <TrackFilm name={filmFile(track.feature, "s", lang)} href={first.href} scope=".feat" t={film} />
      </div>
    </section>
  );
}

export default async function Home({ params: { lang } }) {
  const t = dict[lang];
  const [lib, learners] = await Promise.all([getLibrary(lang), getLearners()]);
  const { tracks, lessons, scripts, links } = lib;
  const first = lessons[0];
  const film = { play: t.play, pause: t.pause };
  const features = tracks.filter((x) => x.feature);
  const fmt = (n) => fmtNumber(n, lang).replace("-", "\u2212");

  const readings = ["flow", "footprint", "ict", "gamma"].map((key) => {
    const track = tracks.find((x) => x.key === key);
    return { key, name: t.readings[key][0], text: t.readings[key][1], href: track ? `#${key}` : "#lessons" };
  });

  return (
    <Shell lang={lang} here="home" tracks={tracks}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(homeLd({ lang, title: t.homeTitle, description: t.homeDescription(lessons.length), tracks })) }} />

      <section className="hero">
        <div className="wrap hero-in">
          <h1>
            {t.h1[0]}
            <br />
            {t.h1[1]}
          </h1>
          <div className="hero-side">
            <p>{t.lede(lessons.length)}</p>
            <div className="hero-cta">
              {first && (
                <a className="btn light start" href={first.href}>
                  {t.start}
                  <Arrow />
                </a>
              )}
              <a className="btn light back" href={first?.href || `/${lang}`} data-resume="" hidden suppressHydrationWarning>
                <span>{t.resume}</span>
                {/* écrit par lib/progress.js avant que React n'arrive : il n'y regarde pas */}
                <span className="hero-what" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: "<b></b>" }} />
                <Arrow />
              </a>
            </div>
            {learners && <p className="hero-fine">{t.learners(fmtNumber(learners, lang))}</p>}
          </div>
        </div>
        <div className="wrap">
          <Readings items={readings} label={t.readingsLabel} cta={t.readingsCta} sample={t.sample}>
            <ReadingsChart size="wide" labels={t.chart} fmt={fmt} />
            <ReadingsChart size="mid" labels={t.chart} fmt={fmt} />
            <ReadingsChart size="narrow" labels={t.chart} fmt={fmt} />
          </Readings>
        </div>
      </section>

      {features.map((x, i) => (
        <Feature key={x.key} track={x} t={t} lang={lang} film={film} flip={i % 2 === 1} />
      ))}

      <section className="wrap tracks" id="lessons">
        <div className="head">
          <h2>{t.tracksTitle}</h2>
          <p>{t.tracksText}</p>
        </div>
        {!lessons.length && <p className="empty">{t.empty}</p>}
        {tracks.map((tr) => (
          <section className="track" key={tr.id} id={tr.key} data-track="" suppressHydrationWarning>
            <header>
              <div>
                <h3>{tr.name || t.other}</h3>
                {tr.text && <p>{tr.text}</p>}
                <p className="track-meta">
                  {t.lessons(tr.lessons.length)}, {fmtMinutes(tr.minutes, lang)}
                </p>
                <p className="track-count" data-count="" hidden suppressHydrationWarning dangerouslySetInnerHTML={{ __html: `<b>0</b> ${t.of} ${tr.lessons.length}<i aria-hidden="true"></i>` }} />
              </div>
              {tr.film && <TrackFilm name={filmFile(tr.film, "s", lang)} href={[...tr.lessons, ...tr.references].find((l) => l.film === tr.film)?.href} scope=".track" t={film} />}
            </header>
            <div className="lrs">
              {tr.lessons.map((l) => {
                const i = tr.stages.findIndex((s) => s.from === l.slug);
                return (
                  <Fragment key={l.slug}>
                    {i >= 0 && (
                      <p className="lr-stage">
                        <i>{i + 1}</i>
                        <b>{tr.stages[i].name}</b>
                        <span>{tr.stages[i].text}</span>
                      </p>
                    )}
                    <Row lesson={l} t={t} lang={lang} />
                  </Fragment>
                );
              })}
              {tr.references.length > 0 && (
                <>
                  <p className="lr-label">{t.references}</p>
                  {tr.references.map((l) => (
                    <Row key={l.slug} lesson={l} t={t} lang={lang} />
                  ))}
                </>
              )}
            </div>
          </section>
        ))}
      </section>
      <script dangerouslySetInnerHTML={{ __html: PROGRESS_SCRIPT }} />

      {scripts.length > 0 && (
        <section className="wrap track tools" id="tools">
          <header>
            <h2>{t.toolsTitle}</h2>
            <p>{t.toolsText}</p>
            {links.tradingview && (
              <a className="link" href={links.tradingview} target="_blank" rel="noopener noreferrer">
                {t.toolsProfile}
                <Arrow out />
              </a>
            )}
          </header>
          <div className="lrs">
            {scripts.map((s) => (
              <a className="lr lr-plain" key={s.url} href={s.url} target="_blank" rel="noopener noreferrer">
                <span className="lr-t">
                  <b>{s.name}</b>
                </span>
                <span className="lr-e">
                  <span>TradingView</span>
                  <Arrow out />
                </span>
              </a>
            ))}
          </div>
        </section>
      )}

      <section className="cta">
        <div className="wrap cta-in">
          <div>
            <h2>{t.endTitle}</h2>
            <p>{t.endText}</p>
          </div>
          <a className="btn dark" href={MAIN_URL}>
            {t.endCta}
            <Arrow />
          </a>
        </div>
      </section>
    </Shell>
  );
}
