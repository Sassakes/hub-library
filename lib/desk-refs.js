// Ce que les salles d'entraînement empruntent au reste, sans boucle d'imports.
import { DESK_LESSONS } from "./desk.js";
import { SETUPS_LESSONS } from "./setups.js";

export const LESSONS = { ...DESK_LESSONS, ...SETUPS_LESSONS };
export const filmFileOf = (name, f, lang) => `/films/desk/${name}-${f}-${lang === "fr" ? "fr" : "en"}`;
