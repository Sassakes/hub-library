import Shell, { Arrow } from "@/components/shell";
import LessonList from "@/components/lesson-list";
import Opening from "@/components/opening";
import Start from "@/components/start";
import TrackFilm from "@/components/track-film";
import { GROUPS, pathOf } from "@/lib/curriculum";
import { filmFile, openingFilm, openingHtml } from "@/lib/films";
import { getLibrary } from "@/lib/library";
import { getLearners } from "@/lib/learners";
import { dict, fmtMinutes, fmtNumber } from "@/lib/i18n-dict";
import { homeLd, jsonLd, pageMeta } from "@/lib/meta";
import { MAIN_URL } from "@/lib/site";
import { typo } from "@/lib/typo";

export const revalidate = 300;
// Aucune page au déploiement : chacune se fabrique à sa première visite, puis se
// sert toute faite. Sans cette liste vide, Next les referait à chaque visite.
export const generateStaticParams = () => [];

export async function generateMetadata({ params: { lang } }) {
  const { lessons } = await getLibrary(lang);
  const t = dict[lang];
  return pageMeta({ lang, title: t.homeTitle, description: t.homeDescription(lessons.length), type: "website" });
}

// Ce qui se rouvre pendant une séance : le glossaire, l'atlas des signes, les fiches de setups.
const KEEP = ["gb-time-lexique", "desk-atlas", "setups-fiches"];

// Avant, l'accueil portait toutes les leçons : /fr#desk menait à un parcours. Il a sa page, l'ancien lien y va.
const oldAnchors = (tracks) =>
  `(function(){var t=${jsonLd(Object.fromEntries(tracks.map((x) => [x.key, x.href])))}[location.hash.slice(1)];t&&location.replace(t)})()`;

/** Un parcours : son nom, ce qu'on y apprend, sa longueur. Sur ordinateur, son film passe à côté ; ailleurs, son image le précède. */
function Path({ track, t, lang, on }) {
  const film = track.film && filmFile(track.film, "s", lang);
  const n = track.lessons.length;
  return (
    <li>
      <a className={on ? "path on" : "path"} href={track.href} data-film={film || undefined} data-track={track.key} suppressHydrationWarning>
        {film && <img src={`${film}.webp`} alt="" width="800" height="450" loading="lazy" decoding="async" />}
        <span className="path-t">
          <b>{track.name || t.other}</b>
          {track.line && <span>{track.line}</span>}
        </span>
        <span className="path-e">
          <span>
            {t.lessons(n)}, {fmtMinutes(track.minutes, lang)}
          </span>
          <span className="count" data-count="" hidden suppressHydrationWarning dangerouslySetInnerHTML={{ __html: `<b>0</b> ${t.of} ${n}<i aria-hidden="true"></i>` }} />
        </span>
      </a>
    </li>
  );
}

export default async function Home({ params: { lang } }) {
  const t = dict[lang];
  const [lib, learners] = await Promise.all([getLibrary(lang), getLearners()]);
  const { tracks, lessons, references, scripts } = lib;
  const film = openingFilm(lang);
  const groups = GROUPS.map((key) => ({ key, tracks: tracks.filter((x) => x.group === key && x.lessons.length) })).filter((g) => g.tracks.length);
  const lead = groups[0]?.tracks[0];
  const keep = KEEP.map((slug) => [...lessons, ...references].find((l) => l.slug === slug)).filter(Boolean);

  return (
    <Shell lang={lang} here="home" tracks={tracks}>
      <script dangerouslySetInnerHTML={{ __html: oldAnchors(tracks) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(homeLd({ lang, title: t.homeTitle, description: t.homeDescription(lessons.length), tracks })) }} />

      <section className="hero">
        <div className="wrap hero-in">
          <div className="hero-t">
            <h1>
              {t.h1[0]} <br />
              {t.h1[1]}
            </h1>
            <p className="hero-lede">{typo(t.lede(lessons.length), lang)}</p>
            <Start href={lessons[0]?.href} label={t.start} resume={t.resume}>
              <a className="link" href="#lessons">
                {t.choose}
              </a>
            </Start>
            {learners && <p className="hero-fine">{t.learners(fmtNumber(learners, lang))}</p>}
          </div>
          <Opening film={{ ...film, t: { play: t.play, pause: t.pause } }} html={openingHtml(film, t)} title={film.title}>
            <span className="sr">{film.text.join(" ")}</span>
            <a className="link" href={`/${lang}/${pathOf("desk-absorption")}`}>
              {t.seeLesson}
              <Arrow />
            </a>
          </Opening>
        </div>
      </section>

      <section className="wrap paths" id="lessons" aria-labelledby="paths-t">
        <h2 id="paths-t">{typo(t.tracksTitle, lang)}</h2>
        {!lessons.length && <p className="empty">{t.empty}</p>}
        <div className="paths-in">
          <div>
            {groups.map((g) => (
              <section key={g.key} aria-labelledby={`g-${g.key}`}>
                <h3 id={`g-${g.key}`}>{t.groups[g.key]}</h3>
                <ul>
                  {g.tracks.map((tr) => (
                    <Path key={tr.key} track={tr} t={t} lang={lang} on={tr === lead} />
                  ))}
                </ul>
              </section>
            ))}
          </div>
          {lead?.film && <TrackFilm name={filmFile(lead.film, "s", lang)} href={lead.href} scope=".paths" t={{ play: t.play, pause: t.pause }} />}
        </div>
      </section>
      <LessonList tracks={tracks} />

      <section className="wrap keep" id="tools" aria-labelledby="keep-t">
        <h2 id="keep-t">{t.references}</h2>
        <ul>
          {keep.map((l) => (
            <li key={l.slug}>
              <a href={l.href}>
                <b>
                  {l.title}
                  <Arrow />
                </b>
                <span>{l.summary}</span>
              </a>
            </li>
          ))}
          {scripts.length > 0 && (
            <li>
              <b>{t.toolsTitle}</b>
              <span>{t.toolsText}</span>
              <p>
                {scripts.map((s) => (
                  <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer">
                    {s.name}
                    <Arrow out />
                  </a>
                ))}
              </p>
            </li>
          )}
        </ul>
      </section>

      <section className="cta">
        <div className="wrap cta-in">
          <h2>{t.endTitle}</h2>
          <p>{t.endText}</p>
          <a className="btn dark" href={MAIN_URL}>
            {t.endCta}
            <Arrow />
          </a>
        </div>
      </section>
    </Shell>
  );
}
