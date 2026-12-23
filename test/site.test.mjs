// npm test. Chaque vérification épingle une règle du site.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import postcss from "postcss";
import { dict } from "../lib/i18n-dict.js";
import { LANGS, resolveLang } from "../lib/i18n-constants.js";
import { LESSONS, TRACKS, docTitle, isAutoTitle, pathOf, slugOf, trackName } from "../lib/curriculum.js";
import { MENTIONS, buildLesson, frenchSpaces, scopeCss } from "../lib/lesson.js";
import { GLOSSARY, IN_LEXICON } from "../lib/glossary.js";
import { CANDLES, CELLS, LEVELS, SWEEP } from "../lib/readings-data.js";
import { find, score } from "../lib/search.js";
import { DISCORD_URL } from "../lib/site.js";

/* ── Les textes ── */

const shape = (v) => (typeof v === "function" ? `fn${v.length}` : Array.isArray(v) ? v.map(shape) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, shape(v[k])])) : typeof v);
const strings = (v) => (typeof v === "string" ? [v] : typeof v === "function" ? [String(v(2, 3))] : v && typeof v === "object" ? Object.values(v).flatMap(strings) : []);

test("les quatre langues ont exactement les mêmes textes, aucun vide", () => {
  for (const l of LANGS) {
    assert.deepEqual(shape(dict[l]), shape(dict.fr), l);
    assert.ok(strings(dict[l]).every((s) => s.trim()), l);
  }
});

test("chaque leçon et chaque parcours sont écrits dans les quatre langues", () => {
  for (const [slug, x] of Object.entries(LESSONS))
    for (const l of LANGS) {
      assert.ok(x.title[l], `${slug}.title.${l}`);
      assert.ok(x.summary[l]?.length >= 30 && x.summary[l].length <= 155, `${slug}.summary.${l} : ${x.summary[l]?.length} caractères`);
    }
  for (const [id, t] of Object.entries(TRACKS)) for (const l of LANGS) assert.ok(t.name[l] && t.text[l], `${id}.${l}`);
  for (const [k, g] of Object.entries(GLOSSARY)) assert.ok(g.length === 5 && g.every(Boolean), k);
});

test("aucune promesse qu'on ne peut pas prouver, aucune invitation Discord périssable", () => {
  const all = [...LANGS.flatMap((l) => strings(dict[l])), ...Object.values(LESSONS).flatMap((x) => strings(x.summary)), ...Object.values(TRACKS).flatMap((x) => strings(x.text))];
  const banned = /garanti|guarantee|garantiz|risk-free|sans risque|sin riesgo|risikolos|le plus rapide|fastest|the only (site|platform)|n°1|#1\b/i;
  for (const s of all) assert.doesNotMatch(s, banned);
  assert.equal(DISCORD_URL, "https://discord.gg/gexdash");
});

/* ── Les adresses ── */

test("une adresse par leçon, jamais celle d'une route du site", () => {
  const paths = Object.values(LESSONS).map((x) => x.path);
  assert.equal(new Set(paths).size, paths.length);
  for (const p of paths) {
    assert.match(p, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(!["admin", "api", "og", "view", ...LANGS].includes(p), p);
  }
  for (const slug of Object.keys(LESSONS)) assert.equal(slugOf(pathOf(slug)), slug);
  assert.equal(pathOf("module-inconnu"), "module-inconnu");
});

test("la langue : le choix gardé, puis le navigateur, puis l'anglais", () => {
  assert.equal(resolveLang("de", "fr-FR"), "de");
  assert.equal(resolveLang(undefined, "es-MX,es;q=0.9,en"), "es");
  assert.equal(resolveLang(undefined, "pt-BR,fr;q=0.8"), "en");
  assert.equal(resolveLang("ru", "fr-FR"), "en"); // un choix fait dans l'app, que le Hub n'a pas
  assert.equal(resolveLang(undefined, null), "en");
});

test("un titre tiré du nom de fichier ne s'affiche jamais, un titre écrit à la main reste", () => {
  const auto = { slug: "04-lire-une-carte-gamma", title: "Lire Une Carte Gamma" };
  assert.ok(isAutoTitle(auto));
  assert.equal(docTitle(auto, "fr"), "Lire une carte gamma");
  assert.equal(docTitle({ ...auto, title: "La carte gamma" }, "fr"), "La carte gamma");
  assert.equal(docTitle({ ...auto, title: "La carte gamma" }, "en"), "Reading a gamma map");
  assert.equal(trackName({ id: "cat_ajj2huj", name: "FOOT PRINT" }, "fr"), "Footprint");
  assert.equal(trackName({ id: "cat_ajj2huj", name: "Lecture fine" }, "fr"), "Lecture fine");
});

/* ── Le moteur des leçons ── */

const t4 = (fr, en, es = en, de = en) => `<hub-t class="l-fr">${fr}</hub-t><hub-t class="l-en">${en}</hub-t><hub-t class="l-es">${es}</hub-t><hub-t class="l-de">${de}</hub-t>`;
const MODULE = `<!DOCTYPE html><html data-lang="fr"><head><style>
:root{--bg:#0E0E10}*{margin:0}body{background:var(--bg)}nav.hubnav a{color:red}.card h5,.lbl{color:red!important}
html:not([data-lang="fr"]) .l-fr{display:none!important}@keyframes draw{to{stroke-dashoffset:0}}
@media (max-width:760px){.grid2{display:block}}</style><script>hubI18nApply("fr")</script></head><body>
<nav class="hubnav"><div class="wrap"><a href="#a">01</a></div></nav>
<header class="hero"><div class="wrap"><div class="eyebrow">x</div><h1>${t4("Le prix.<br>Le flux.", "Price.<br>Flow.")}</h1><p class="lead">${t4("Lis Breakout Mastery : tout y est.", "Read Breakout Mastery first.")}</p>
<div class="figure anim-scene"><svg viewBox="0 0 90 20" aria-label="fr" data-i18n="aria-label" data-i18n-aria-label-fr="un" data-i18n-aria-label-en="one"><rect class="fcell" opacity=".28" width="9" height="9"/><rect opacity=".4" width="1" height="1"/><g class="fcell" opacity=".5"></g><linearGradient id="g"/></svg><button class="replay">↻ REJOUER</button></div></div></header>
<section id="a"><div class="wrap"><div class="ch"><span class="ch-num">01</span><h2>${t4("Le FVG", "The FVG")}</h2></div>
<p>${t4("Un FVG, puis un autre FVG. Voir Breakout Mastery 2 et <code>CVD</code>.", "One FVG, then another FVG. See Breakout Mastery 2 and <code>CVD</code>.")}</p><table><tr><td>x</td></tr></table></div></section>
<section id="3b"><h2><span class="num">0.2</span>Deux</h2><p>« oui » : non</p></section>
<footer>THE HUB</footer><script>new IntersectionObserver(()=>{})</script><script>window.jouet=1</script></body></html>`;
const make = (lang, o = {}) => buildLesson(MODULE, { lang, slug: "x", hrefOf: (s) => `/${lang}/${pathOf(s)}`, ...o });

test("une leçon ne garde que sa langue, sans l'habillage du module", () => {
  const fr = make("fr");
  const en = make("en");
  assert.equal(fr.thesis, "Le prix. Le flux.");
  assert.equal(en.thesis, "Price. Flow.");
  for (const l of [fr, en]) assert.doesNotMatch(l.intro + l.body, /hubnav|<footer|<script|<style|data-i18n|hub-t|class="l-/);
  assert.doesNotMatch(en.body, /Voir/);
  assert.match(en.intro, /aria-label="one"/);
  assert.match(fr.intro, /viewBox="0 0 90 20"/); // la casse du SVG survit
  assert.match(fr.intro, /<linearGradient/);
  assert.match(fr.intro, /Rejouer/);
  assert.match(en.intro, /Replay/);
});

test("un libellé de figure oublié en français suit la langue de la leçon", () => {
  const m = MODULE.replace("<svg viewBox", "<svg><text>PRIX</text></svg><svg viewBox");
  const of = (lang) => buildLesson(m, { lang, slug: "x" }).intro.match(/<text>(.*?)<\/text>/)[1];
  assert.deepEqual(LANGS.map(of), ["PRIX", "PRICE", "PRECIO", "PREIS"]);
});

test("les chapitres ont un titre propre et une ancre valable", () => {
  assert.deepEqual(make("fr").chapters, [
    { id: "a", title: "Le FVG" },
    { id: "c-3b", title: "Deux" },
  ]);
});

test("un aplat transparent le reste une fois son animation jouée", () => {
  const { intro } = make("fr");
  assert.match(intro, /<rect class="fcell" width="9" height="9" fill-opacity="0.28" stroke-opacity="0.28">/);
  assert.match(intro, /<rect opacity=".4"/); // pas animé : intact
  assert.match(intro, /<g class="fcell" opacity=".5">/); // un groupe n'a pas de remplissage
});

test("un sigle est expliqué une fois par chapitre, jamais dans un titre ni du code", () => {
  const { body } = make("fr");
  assert.equal(body.match(/class="gl"/g).length, 1);
  assert.match(body, /<h2>Le FVG<\/h2>/);
  assert.match(body, /<code>CVD<\/code>/);
  assert.match(body, /href="\/fr\/glossary#fvg"/);
});

test("une leçon citée devient un lien, la bonne", () => {
  const { body, leadHtml } = make("fr");
  assert.match(leadHtml, /<a href="\/fr\/breakouts">Breakout Mastery<\/a>/);
  assert.match(body, /<a href="\/fr\/key-levels">Breakout Mastery 2<\/a>/);
  assert.doesNotMatch(make("fr", { hrefOf: () => null }).body, /<a /);
  assert.doesNotMatch(buildLesson(MODULE, { lang: "fr", slug: "breakout-mastery-2", hrefOf: (s) => `/fr/${s}` }).body, /Breakout Mastery 2<\/a>/); // jamais vers elle-même
  for (const slug of Object.keys(MENTIONS)) assert.ok(LESSONS[slug], slug);
  for (const k of IN_LEXICON) assert.ok(GLOSSARY[k], k);
});

test("la feuille du module reste chez lui, sous celle du site", () => {
  const css = scopeCss(MODULE.match(/<style>([\s\S]*?)<\/style>/)[1]);
  assert.match(css, /^@layer module\{/);
  assert.doesNotMatch(css, /important|hubnav|data-lang|:root|(^|[{}])\s*body/);
  assert.match(css, /\.lesson \.card h5/);
  assert.match(css, /@keyframes draw\{to\{/);
  assert.match(css, /@media \(max-width:760px\)\{\.lesson \.grid2/);
});

test("seuls les vrais scripts d'une leçon sont gardés", () => {
  assert.deepEqual(make("fr").scripts, ["window.jouet=1"]);
});

test("un fichier fait autrement passe en iframe, il ne casse rien", () => {
  assert.deepEqual(buildLesson("<h1>Seul</h1><p>rien</p>", { lang: "fr", slug: "y" }), { native: false });
});

test("les espaces insécables du français", () => {
  assert.equal(frenchSpaces("« oui » : 50 %"), "«\u00a0oui\u00a0»\u00a0: 50\u00a0%");
  assert.match(make("fr").body, /«&nbsp;oui&nbsp;»&nbsp;: non/);
  // Un nom de leçon qui en contient un se reconnaît toujours.
  const cited = MODULE.replace("« oui » : non", "Voir Market Structure : BOS &amp; CHOCH.");
  assert.match(buildLesson(cited, { lang: "fr", slug: "x", hrefOf: (s) => `/fr/${pathOf(s)}` }).body, /<a href="\/fr\/market-structure">Market Structure&nbsp;: BOS &amp; CHOCH<\/a>/);
});

/* ── Le graphique de l'accueil dit vrai ── */

test("les légendes de l'accueil décrivent bien les bougies dessinées", () => {
  CANDLES.forEach(([o, h, l, c], i) => assert.ok(h >= Math.max(o, c) && l <= Math.min(o, c), `bougie ${i}`));
  const [, , low, close, delta] = CANDLES[SWEEP];
  const bid = CELLS.reduce((s, x) => s + x[1], 0);
  const ask = CELLS.reduce((s, x) => s + x[2], 0);
  assert.equal(ask - bid, delta); // le delta affiché = le footprint affiché
  assert.equal(delta, -980);
  assert.equal(CELLS.at(-1)[1] + CELLS.at(-2)[1], 914);
  assert.equal(low, Math.min(...CANDLES.map((x) => x[2]))); // « au plus bas »
  assert.ok(low < LEVELS.prevLow && close > LEVELS.prevLow); // balayé puis repris
  assert.ok(CANDLES.slice(LEVELS.bosFrom, LEVELS.bosAt).every((x) => x[3] <= LEVELS.bos || x === CANDLES[20]));
  assert.ok(CANDLES[LEVELS.bosAt][3] > LEVELS.bos); // la structure casse en clôture
  assert.deepEqual(LEVELS.gap, [CANDLES[19][1], CANDLES[21][2]]); // le gap : haut de la 1re, bas de la 3e
  const back = CANDLES[LEVELS.retest];
  assert.ok(back[2] < LEVELS.gap[1] && back[2] >= LEVELS.gap[0]); // il revient dedans
  assert.ok(CANDLES.every((x) => x[1] <= LEVELS.call && x[2] >= LEVELS.put)); // entre les deux murs
  for (const l of LANGS) {
    assert.match(dict[l].readings.flow[1], /980/);
    assert.match(dict[l].readings.footprint[1], /914/);
  }
});

/* ── Téléphone et tablette ── */

test("chaque figure a son cadre défilant, sauf l'icône d'un bouton", () => {
  const m = `<h1>T</h1><section><h2>A</h2><figure class="figure"><svg viewBox="0 0 900 300"><text>x</text></svg><figcaption>L</figcaption></figure><button><svg viewBox="0 0 16 16"></svg></button></section>`;
  const { body } = buildLesson(m, { lang: "fr", slug: "x" });
  assert.equal(body.match(/class="fx"/g)?.length, 1);
  assert.match(body, /<div class="fx"><svg viewBox="0 0 900 300">/);
});

test("au doigt : aucun survol ne reste collé, aucune marge d'ancre comptée deux fois, champs de 16 px", () => {
  for (const f of ["app/site.css", "app/lesson.css", "app/(admin)/admin/admin.css"]) {
    postcss.parse(readFileSync(f, "utf8")).walkRules(/:hover/, (r) => {
      let p = r.parent;
      while (p && !/hover: hover/.test(p.params || "")) p = p.parent;
      assert.ok(p, `${f} : ${r.selector} hors de (hover: hover)`);
    });
  }
  assert.doesNotMatch(readFileSync("app/site.css", "utf8"), /scroll-padding-top/);
  assert.match(readFileSync("app/(admin)/admin/admin.css", "utf8"), /pointer: coarse[\s\S]*font-size: 16px/);
});

/* ── La recherche ── */

test("la recherche trouve sans accent, exige tous les mots, met le plus proche devant", () => {
  assert.ok(score("melee", { name: "Mêlée" }) > 0);
  assert.equal(score("fvg gamma", { name: "FVG" }), 0);
  const index = { lessons: [{ name: "Order blocks" }, { name: "FVG / iFVG" }], chapters: [], terms: [{ name: "iFVG" }, { name: "FVG" }] };
  assert.equal(find(index, "fvg").terms[0].name, "FVG");
  assert.equal(find(index, " ").lessons.length, 2);
});

/* ── La base ── */

test("aucune lecture sans cache dans une page publique, aucun secret, aucune police tierce", () => {
  const walk = (d) => readdirSync(d).flatMap((f) => (statSync(path.join(d, f)).isDirectory() ? walk(path.join(d, f)) : [path.join(d, f)]));
  const files = [...walk("app"), ...walk("lib"), ...walk("components")].filter((f) => /\.(js|css)$/.test(f));
  for (const f of files) {
    const s = readFileSync(f, "utf8");
    assert.doesNotMatch(s, /fonts\.googleapis|vercel_blob_rw_/, f);
    if (/\(site\)/.test(f)) assert.doesNotMatch(s, /next\/headers|no-store/, f);
  }
});
