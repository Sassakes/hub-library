// Constantes et choix de la langue. Fichier PUR : lu par le middleware, les
// pages et les composants client.
//
// Quatre langues, celles que portent TOUS les modules. En ajouter une ici sans
// l'ajouter au dictionnaire (i18n-dict.js), au programme (curriculum.js) et aux
// modules afficherait des trous.
export const LANGS = ["fr", "en", "es", "de"];
export const LANG_COOKIE = "gexLang";

export const LANG_META = {
  fr: { name: "Français", locale: "fr-FR" },
  en: { name: "English", locale: "en-US" },
  es: { name: "Español", locale: "es-ES" },
  de: { name: "Deutsch", locale: "de-DE" },
};

/**
 * La langue d'une première visite, même règle que l'app (shell.js,
 * resolveInitialLanguage) : le choix gardé, puis la langue principale du
 * navigateur, puis l'anglais. Un membre qui lit l'app en russe ou en coréen
 * (que le Hub n'a pas) tombe donc sur l'anglais.
 */
export function resolveLang(cookie, acceptLanguage) {
  if (LANGS.includes(cookie)) return cookie;
  if (cookie) return "en";
  const first = (acceptLanguage || "").split(",")[0].trim().toLowerCase().split(/[-_;]/)[0];
  return LANGS.includes(first) ? first : "en";
}
