// Ce qui ne doit jamais se couper en fin de ligne. Fichier pur : le moteur, les films, les tests.
const NB = "\u00a0";

/** Les espaces insécables du français : un « : » ou un guillemet ne part jamais seul à la ligne. */
export const frenchSpaces = (s) => s.replace(/ ([:;!?»%])/g, `${NB}$1`).replace(/« /g, `«${NB}`);

/** Un nombre et son unité, un millier et sa suite : « 2 000 $ », « 80 % ». */
const numbers = (s) => s.replace(/(\d) (?=\d{3}(?!\d)|[%$€σ]|[kM]\$|Mio\.)/g, `$1${NB}`);

/** « 100% » se colle en anglais, jamais dans les trois autres langues. */
const percent = (s) => s.replace(/(\d)%/g, `$1${NB}%`);

export const typo = (s, lang) => (lang === "fr" ? frenchSpaces(percent(numbers(s))) : lang === "en" ? numbers(s) : percent(numbers(s)));

/** « puis-je », « au-dessus », « lui-même » : la ligne ne se coupe pas après le trait d'union. */
const TIED = "je|tu|ils?|elles?|on|nous|vous|ce|ci|là|les?|la|lui|leur|moi|toi|y|en|t|mêmes?|dessus|dessous|delà|haut|bas";
const TIE = new RegExp(`(\\p{L})-(?=(?:${TIED})(?![\\p{L}]))`, "gu");
export const tie = (s, lang) => (lang === "fr" ? s.replace(TIE, "$1-\u2060") : s);

/** Les guillemets droits deviennent ceux de la langue. `before` : le caractère qui précède. */
const QUOTES = { fr: [`«${NB}`, `${NB}»`], en: ["\u201c", "\u201d"], es: ["«", "»"], de: ["\u201e", "\u201c"] };
export const typeQuotes = (s, lang, before = " ") =>
  s.replace(/"/g, (_, i) => QUOTES[lang][/[\s([\u2013\u2014]/.test(i ? s[i - 1] : before) ? 0 : 1]);
