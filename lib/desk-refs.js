// Ce que la salle d'entraînement emprunte au reste, sans boucle d'imports.
import { DESK_LESSONS } from "./desk.js";

export const LESSONS = DESK_LESSONS;
export const filmFileOf = (name, f, lang) => `/films/desk/${name}-${f}-${lang === "fr" ? "fr" : "en"}`;
