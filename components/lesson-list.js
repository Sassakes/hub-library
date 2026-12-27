import { jsonLd } from "@/lib/meta";
import { PROGRESS_SCRIPT } from "@/lib/progress";

/** Les leçons que la page connaît, puis le script qui dit où en est cet appareil. À poser après ce qu'il peint. */
export default function LessonList({ tracks }) {
  const list = tracks.flatMap((tr) => tr.lessons.map((l) => [l.slug, tr.key, l.href, l.title]));
  return (
    <>
      <script type="application/json" id="lesson-list" dangerouslySetInnerHTML={{ __html: jsonLd(list) }} />
      <script dangerouslySetInnerHTML={{ __html: PROGRESS_SCRIPT }} />
    </>
  );
}
