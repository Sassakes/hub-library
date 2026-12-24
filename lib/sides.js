// « À gauche… à droite » : sur un téléphone, ces deux cadres sont l'un sous l'autre. Les deux
// mots sont écrits, la feuille de style montre le bon (app/figure.css). Fichier pur : les
// figures (lib/lesson.js) et les films (lib/films.js).
const SIDES = {
  fr: { "à gauche": "en haut", "à droite": "en bas" },
  en: { "on the left": "at the top", "on the right": "at the bottom", left: "top", right: "bottom" },
  es: { "a la izquierda": "arriba", "a la derecha": "abajo" },
  de: { links: "oben", rechts: "unten" },
};
const RE = Object.fromEntries(Object.entries(SIDES).map(([l, m]) => [l, new RegExp(`(?<![\\p{L}-])(${Object.keys(m).join("|")})(?![\\p{L}-])`, "giu")]));
const like = (from, to) => (from[0] === from[0].toUpperCase() ? to[0].toUpperCase() + to.slice(1) : to);

export const saysSide = (s, lang) => s.search(RE[lang]) >= 0;

/** @param {string} html du texte déjà échappé */
export const bothWays = (html, lang) =>
  html.replace(RE[lang], (m) => `<span class="at-w">${m}</span><span class="at-t">${like(m, SIDES[lang][m.toLowerCase()])}</span>`);
