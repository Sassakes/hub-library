// Toutes les figures, par nom. Un module y renvoie par <div data-fig="nom"></div>.
import { BASE } from "./base.js";
import { FLOW } from "./flow.js";
import { GAMMA } from "./gamma.js";
import { ICT } from "./ict.js";
import { PLAN } from "./plan.js";
import { render } from "./kit.js";

export const FIGURES = { ...FLOW, ...ICT, ...GAMMA, ...BASE, ...PLAN };

/** Le HTML d'une figure, ou null si le nom n'existe pas (un test l'interdit). */
export const figure = (name, lang) => (FIGURES[name] ? render(FIGURES[name], lang) : null);

// Les lueurs des figures (.g-u, .g-d…) : un dégradé rond, écrit une fois par page.
const GLOWS = { u: "#4cc4a6", d: "#ec6581", g: "#f2b84b", b: "#7c9bff", v: "#a98aff", pos: "#4fe08c", neg: "#ff5872", w: "#ffffff" };
const stop = (at, color, o) => `<stop offset="${at}" stop-color="${color}" stop-opacity="${o}"/>`;
export const FIGURE_DEFS = `<defs>${Object.entries(GLOWS)
  .map(([k, c]) => `<radialGradient id="fg-${k}">${stop(0, c, 0.5)}${stop(0.45, c, 0.16)}${stop(1, c, 0)}</radialGradient>`)
  .join("")}</defs>`;
