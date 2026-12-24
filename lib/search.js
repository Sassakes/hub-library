// Le classement de la recherche. Fichier pur : le composant et les tests.
export const fold = (s) =>
  (s || "")
    .normalize("NFD")
    // accents, et la jointure invisible que lib/typo.js pose après un trait d'union
    .replace(/[\u0300-\u036f\u2060]/g, "")
    .toLowerCase();

/** 0 = rien ; plus c'est haut, plus c'est proche. Tous les mots doivent y être. */
export function score(query, { name, more = "" }) {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return 0;
  const n = fold(name);
  const m = fold(more);
  let total = 0;
  for (const w of words) {
    if (n === w) total += 100;
    else if (n.startsWith(w)) total += 60;
    else if (n.split(/[^a-z0-9]+/).some((x) => x.startsWith(w))) total += 40;
    else if (w.length > 2 && n.includes(w)) total += 20;
    else if (m.split(/[^a-z0-9]+/).some((x) => x.startsWith(w))) total += 8;
    else return 0;
  }
  return total;
}

const LIMITS = { terms: 5, lessons: 6, chapters: 8 };

/** Sans rien de tapé : toutes les leçons, dans l'ordre. */
export function find(index, query) {
  if (!query.trim()) return { terms: [], lessons: index.lessons, chapters: [] };
  const best = (list, kind) =>
    list
      .map((it, i) => ({ it, i, s: score(query, it) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s || a.i - b.i)
      .slice(0, LIMITS[kind])
      .map((x) => x.it);
  return { terms: best(index.terms, "terms"), lessons: best(index.lessons, "lessons"), chapters: best(index.chapters, "chapters") };
}
