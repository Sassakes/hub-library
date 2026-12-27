import { notFound } from "next/navigation";
import Shell, { Arrow } from "@/components/shell";
import LessonList from "@/components/lesson-list";
import Rows from "@/components/rows";
import Start from "@/components/start";
import TrackFilm from "@/components/track-film";
import { filmFile } from "@/lib/films";
import { getTrack } from "@/lib/library";
import { dict, fmtMinutes } from "@/lib/i18n-dict";
import { jsonLd, pageMeta, trackLd } from "@/lib/meta";

export const revalidate = 300;
// Aucune page au déploiement : chacune se fabrique à sa première visite, puis se
// sert toute faite. Sans cette liste vide, Next les referait à chaque visite.
export const generateStaticParams = () => [];

// Google coupe vers 160 signes : la présentation d'un long parcours y laisse sa place à sa phrase courte.
const describe = (t, track) => t.trackDescription((track.text?.length > 110 ? track.line : track.text) || "", track.lessons.length).trim();

export async function generateMetadata({ params: { lang, key } }) {
  const found = await getTrack(lang, key);
  if (!found) return {};
  const t = dict[lang];
  return pageMeta({ lang, path: `tracks/${key}`, title: t.trackTitle(found.track.name || t.other, found.track.lessons.length), description: describe(t, found.track), type: "website" });
}

/** Un parcours : à gauche ce qu'il apprend et son film, à droite ses leçons dans l'ordre. */
export default async function TrackPage({ params: { lang, key } }) {
  const found = await getTrack(lang, key);
  if (!found) notFound();
  const { track, next, tracks } = found;
  const t = dict[lang];
  const film = { play: t.play, pause: t.pause };
  const n = track.lessons.length;
  const name = track.name || t.other;
  const shown = [...track.lessons, ...track.references].find((l) => l.film === track.film);
  const crumbs = [
    { name: t.crumbHome, href: `/${lang}` },
    { name, href: track.href },
  ];

  return (
    <Shell lang={lang} path={`tracks/${key}`} here="track" tracks={tracks}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(trackLd({ lang, track, name, description: describe(t, track), crumbs })) }} />

      <div className="wrap tk">
        <header>
          <div className="tk-t">
            <nav className="crumbs" aria-label="Breadcrumb">
              <ol>
                <li>
                  <a href={`/${lang}`}>{t.crumbHome}</a>
                </li>
                <li>
                  <a href={`/${lang}#lessons`}>{t.navLessons}</a>
                </li>
              </ol>
            </nav>
            <h1>{name}</h1>
            {track.text && <p>{track.text}</p>}
            <p className="tk-meta">
              {t.lessons(n)}, {fmtMinutes(track.minutes, lang)}
            </p>
            <Start href={track.lessons[0]?.href} label={t.startTrack} resume={t.resume} />
            <div data-track={track.key} suppressHydrationWarning>
              <p className="count" data-count="" hidden suppressHydrationWarning dangerouslySetInnerHTML={{ __html: `<b>0</b> ${t.of} ${n}. ${t.saved}<i aria-hidden="true"></i>` }} />
            </div>
          </div>
          {track.film && <TrackFilm name={filmFile(track.film, "s", lang)} href={shown?.href} scope=".tk" t={film} />}
        </header>
        <Rows track={track} t={t} lang={lang} />
      </div>
      <LessonList tracks={[track]} />

      {next && (
        <section className="fin">
          <div className="wrap fin-in">
            <div>
              <p className="fin-k">{t.nextUp}</p>
              <h2>{next.name || t.other}</h2>
              {next.text && <p className="fin-p">{next.text}</p>}
              <p className="fin-row">
                <a className="btn dark" href={next.href}>
                  {t.seeTrack}
                  <Arrow />
                </a>
              </p>
            </div>
            {next.film && <TrackFilm name={filmFile(next.film, "s", lang)} href={next.href} t={film} />}
          </div>
        </section>
      )}
    </Shell>
  );
}
