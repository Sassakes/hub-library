// Les leçons tenues dans le dépôt : content/modules/<slug>.html.
//
// Même format qu'un module de l'admin (un fichier, quatre langues dedans), à une
// différence près : une figure y est un renvoi, <div data-fig="nom"></div>, que le moteur
// remplace par le dessin de lib/figures.
//
// Deux sortes :
// · REVISED : la leçon existe dans l'admin, le fichier d'ici la remplace. Un module
//   renvoyé dans l'admin APRÈS la date ci-dessous repasse devant, tout seul ;
// · WRITTEN : la leçon n'existe qu'ici. Elle se glisse dans son parcours.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { DESK_LESSONS } from "./desk.js";
import { SETUPS_LESSONS } from "./setups.js";

export const CONTENT_DATE = Date.parse("2026-12-24T03:30:00Z");

export const REVISED = [
  "orderflow-fondamentaux", "volume-profile-vwap", "delta-cvd-divergences", "orderflow-open-us",
  "footprint-anatomie", "breakout-mastery", "breakout-mastery-2",
  "market-structure-bos-choch", "liquidity-pools", "fvg-ifvg-masterclass", "order-blocks-breakers", "rejection-blocks", "po3-amd", "footprint-execution-ict",
  "01-les-greeks", "02-positionnement-dealer-gex", "03-vex-regimes-volatilite", "04-lire-une-carte-gamma", "05-execution-et-regimes", "06-flux-institutionnel-dark-pools",
  "gb-time-lexique", "gex-gamma-notes",
];

// Trois parcours de plus : un avant ceux de l'admin, deux après.
export const CATEGORIES = [
  { id: "bases", name: "BASES", order: -1 },
  { id: "desk", name: "DESK", order: 1e6 },
  { id: "setups", name: "SETUPS", order: 1e6 + 1 },
];

// Le parcours « Le desk order flow » est arrivé d'un bloc : ses leçons sont toutes de ce jour-là.
export const DESK_DATE = Date.parse("2026-12-26T12:00:00Z");
export const SETUPS_DATE = Date.parse("2026-12-27T08:00:00Z");

// Les leçons retouchées ce même jour, pour mener aux setups (et l'atlas, qui a dix signes de plus).
export const RETOUCHED = new Set([
  ...Object.keys(DESK_LESSONS),
  "orderflow-fondamentaux", "volume-profile-vwap", "delta-cvd-divergences", "orderflow-open-us", "footprint-anatomie", "breakout-mastery",
  "breakout-mastery-2", "footprint-execution-ict", "04-lire-une-carte-gamma", "05-execution-et-regimes", "expected-move",
]);

// `after` : la leçon qu'elle suit dans son parcours (à la fin si elle n'y est plus).
export const WRITTEN = [
  { slug: "futures-nq-es", categoryId: "bases" },
  { slug: "risque-et-taille", categoryId: "bases" },
  { slug: "preparer-sa-seance", categoryId: "bases" },
  { slug: "expected-move", categoryId: "cat_kw3ojes", after: "04-lire-une-carte-gamma" },
  ...Object.keys(DESK_LESSONS).map((slug) => ({ slug, categoryId: "desk", at: DESK_DATE })),
  ...Object.keys(SETUPS_LESSONS).map((slug) => ({ slug, categoryId: "setups", at: SETUPS_DATE })),
];

const revised = new Set(REVISED);

/** Le manifest de l'admin, complété par le dépôt. L'admin, lui, ne voit jamais ces ajouts. */
export function withContent(manifest) {
  if (!manifest.docs.length) return manifest; // bibliothèque vide : rien à compléter
  const docs = manifest.docs.map((d) => {
    const sent = d.updatedAt || d.createdAt || 0;
    return revised.has(d.slug) && sent < CONTENT_DATE ? { ...d, local: true, updatedAt: RETOUCHED.has(d.slug) ? SETUPS_DATE : CONTENT_DATE } : d;
  });
  const known = new Set(docs.map((d) => d.slug));
  const cats = new Set([...CATEGORIES, ...manifest.categories].map((c) => c.id));
  WRITTEN.forEach((w, i) => {
    // Envoyée un jour dans l'admin sous le même nom : c'est lui qui la tient désormais.
    if (known.has(w.slug) || !cats.has(w.categoryId)) return;
    const prev = docs.find((d) => d.slug === w.after);
    const order = (prev ? prev.order : 1e6) + (i + 1) / 100;
    docs.push({ id: `local-${w.slug}`, slug: w.slug, title: w.slug, categoryId: w.categoryId, order, local: true, createdAt: w.at || CONTENT_DATE, ...(RETOUCHED.has(w.slug) && { updatedAt: SETUPS_DATE }) });
  });
  return { ...manifest, docs, categories: [...CATEGORIES, ...manifest.categories] };
}

export const readContent = (slug) => readFile(path.join(process.cwd(), "content", "modules", `${slug}.html`), "utf8");
