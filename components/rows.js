import { Arrow } from "@/components/shell";
import { filmFile } from "@/lib/films";
import { fmtMinutes } from "@/lib/i18n-dict";

/** Une leçon : son numéro (une coche une fois finie), son titre, ce qu'on y apprend, sa durée. */
function Row({ lesson, t, lang }) {
  return (
    <a className="lr" href={lesson.href} data-lesson={lesson.slug} data-film={lesson.film ? filmFile(lesson.film, "s", lang) : undefined} suppressHydrationWarning>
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

/**
 * Les leçons d'un parcours. Un long parcours a des étapes : une seule s'ouvre à l'arrivée, la première,
 * ou celle où cet appareil en est (lib/progress.js). Les autres disent ce qu'elles contiennent.
 */
export default function Rows({ track, t, lang }) {
  const at = track.stages.map((s) => track.lessons.findIndex((l) => l.slug === s.from)).filter((i) => i >= 0);
  const row = (l) => <Row key={l.slug} lesson={l} t={t} lang={lang} />;
  return (
    <div className="lrs">
      {track.lessons.slice(0, at[0] ?? track.lessons.length).map(row)}
      {at.map((from, i) => {
        const stage = track.stages.find((s) => s.from === track.lessons[from].slug);
        const lessons = track.lessons.slice(from, at[i + 1]);
        return (
          <details className="stage" key={stage.from} open={i === 0} suppressHydrationWarning>
            <summary>
              <b>{stage.name}</b>
              <span>{stage.text}</span>
              <em>
                {t.lessons(lessons.length)}, {fmtMinutes(lessons.reduce((s, l) => s + (l.minutes || 0), 0), lang)}
              </em>
              <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                <path d="M4 6l4 4 4-4" />
              </svg>
            </summary>
            {lessons.map(row)}
          </details>
        );
      })}
      {track.references.length > 0 && (
        <>
          <p className="lr-label">{t.references}</p>
          {track.references.map(row)}
        </>
      )}
    </div>
  );
}
