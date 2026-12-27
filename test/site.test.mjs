// npm test. Chaque vérification épingle une règle du site.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import postcss from "postcss";
import { dict } from "../lib/i18n-dict.js";
import { LANGS, resolveLang } from "../lib/i18n-constants.js";
import { GROUPS, LESSONS, TRACKS, docTitle, isAutoTitle, pathOf, slugOf, trackName } from "../lib/curriculum.js";
import { MENTIONS, buildLesson, scopeCss } from "../lib/lesson.js";
import { frenchSpaces, tie, typeQuotes, typo } from "../lib/typo.js";
import { GLOSSARY, LEXICON } from "../lib/glossary.js";
import { CONTENT_DATE, REVISED, WRITTEN, withContent } from "../lib/content.js";
import { SETUPS_LESSONS } from "../lib/setups.js";
import { FIGURES } from "../lib/figures/index.js";
import { DESK_QUIZ, SHOTS } from "../lib/desk-quiz.js";
import { FILMS, LESSON_FILM, OPENING, filmFile, filmHtml, filmNamed, filmOf, openingFilm, openingHtml } from "../lib/films.js";
import { PROGRESS_SCRIPT } from "../lib/progress.js";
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
});

test("rien ne s'arrête sur un bouton « Rejouer » : figures et films tournent en boucle", () => {
  // le bouton d'un module s'en va ; à sa place, celui qui met la figure en pause, dans la langue
  const labels = { fr: "Arrêter la figure", en: "Pause the figure", es: "Pausar la figura", de: "Abbildung anhalten" };
  for (const lang of LANGS) {
    const { intro } = make(lang);
    assert.doesNotMatch(intro, /replay|REJOUER|Rejouer/);
    assert.equal(intro.match(/class="fig-btn"/g).length, 1);
    assert.ok(intro.includes(`aria-label="${labels[lang]}"`), lang);
  }
  // un film joué tel quel boucle ; celui d'une question boucle une fois la réponse donnée
  for (const file of ["lib/films.js", "components/track-film.js"]) {
    const videos = readFileSync(new URL(`../${file}`, import.meta.url), "utf8").match(/<video[^>]*>/g);
    assert.ok(videos.length);
    for (const v of videos) assert.match(v, /\bloop\b/, file);
  }
  assert.match(readFileSync(new URL("../lib/quiz-player.js", import.meta.url), "utf8"), /v\.loop = c != null/);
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

test("ce qui ne se coupe jamais en fin de ligne, et les guillemets de chaque langue", () => {
  const nb = (x) => x.replaceAll("_", "\u00a0");
  assert.equal(typo("un compte de 2 000 $, 80 % du temps, 1 250 000 $", "es"), nb("un compte de 2_000_$, 80_% du temps, 1_250_000_$"));
  assert.equal(typo("24 bougies de 5 minutes", "fr"), "24 bougies de 5 minutes");
  assert.equal(typo("Les bases : le contrat", "fr"), nb("Les bases_: le contrat"));
  const q = Object.fromEntries(LANGS.map((l) => [l, typeQuotes('le "retail" ("lui")', l)]));
  assert.deepEqual(q, { fr: nb("le «_retail_» («_lui_»)"), en: "le \u201cretail\u201d (\u201clui\u201d)", es: "le «retail» («lui»)", de: "le \u201eretail\u201c (\u201elui\u201c)" });
});

test("les espaces insécables du français", () => {
  assert.equal(frenchSpaces("« oui » : 50 %"), "«\u00a0oui\u00a0»\u00a0: 50\u00a0%");
  assert.equal(tie("puis-je, au-dessus, lui-même, sous-jacent", "fr"), "puis-\u2060je, au-\u2060dessus, lui-\u2060même, sous-jacent");
  assert.equal(tie("well-on", "en"), "well-on");
  assert.equal(typo("bloc de 50 M$, 400 k$", "fr"), "bloc de 50\u00a0M$, 400\u00a0k$");
  assert.match(make("fr").body, /«&nbsp;oui&nbsp;»&nbsp;: non/);
  // Un nom de leçon qui en contient un se reconnaît toujours.
  const cited = MODULE.replace("« oui » : non", "Voir Market Structure : BOS &amp; CHOCH.");
  assert.match(buildLesson(cited, { lang: "fr", slug: "x", hrefOf: (s) => `/fr/${pathOf(s)}` }).body, /<a href="\/fr\/market-structure">Market Structure&nbsp;: BOS &amp; CHOCH<\/a>/);
});

/* ── Les leçons du dépôt ── */

const MODULES = readdirSync("content/modules").map((f) => f.replace(/\.html$/, ""));
const source = (slug) => readFileSync(`content/modules/${slug}.html`, "utf8");
const memo = new Map();
const lessonIn = (slug, lang) => {
  const k = `${slug} ${lang}`;
  if (!memo.has(k)) memo.set(k, buildLesson(source(slug), { lang, slug, hrefOf: (s) => `/${lang}/${pathOf(s)}` }));
  return memo.get(k);
};
const plain = (html) => html.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<span class="gl-pop">[\s\S]*?<\/span>/g, "").replace(/<[^>]+>/g, " ");

test("chaque leçon du dépôt est déclarée, et dit la même chose dans les quatre langues", () => {
  assert.deepEqual([...REVISED, ...WRITTEN.map((x) => x.slug)].sort(), [...MODULES].sort());
  for (const slug of MODULES) {
    assert.ok(LESSONS[slug], `${slug} : pas dans lib/curriculum.js`);
    const fr = lessonIn(slug, "fr");
    for (const l of LANGS) {
      const x = lessonIn(slug, l);
      assert.ok(x.native && x.thesis && x.lead, `${slug} ${l}`);
      assert.equal(x.chapters.length, fr.chapters.length, `${slug} ${l} : chapitres`);
      assert.equal(x.figures, fr.figures, `${slug} ${l} : figures`);
      assert.ok(x.words > fr.words * 0.7, `${slug} ${l} : ${x.words} mots contre ${fr.words}`);
      assert.doesNotMatch(x.intro + x.body, /data-fig|hub-t|class="l-|undefined|\[object/, `${slug} ${l}`);
    }
  }
});

test("une leçon du dépôt remplace celle de l'admin, sauf s'il l'a renvoyée depuis", () => {
  const doc = (slug, at, order) => ({ id: slug, slug, title: slug, categoryId: "cat_kw3ojes", order, createdAt: at, blobUrl: "x" });
  const m = { categories: [{ id: "cat_kw3ojes", name: "OPTIONS / GEX", order: 0 }], docs: [doc("04-lire-une-carte-gamma", 1, 3), doc("01-les-greeks", CONTENT_DATE + 1, 0), doc("un-module-a-lui", 1, 4)] };
  const { docs, categories } = withContent(m);
  const of = (slug) => docs.find((d) => d.slug === slug);
  assert.ok(of("04-lire-une-carte-gamma").local);
  assert.ok(!of("01-les-greeks").local);
  assert.ok(!of("un-module-a-lui").local);
  assert.equal(categories[0].id, "bases");
  const order = docs.filter((d) => d.categoryId === "cat_kw3ojes").sort((a, b) => a.order - b.order).map((d) => d.slug);
  assert.deepEqual(order, ["01-les-greeks", "04-lire-une-carte-gamma", "expected-move", "un-module-a-lui"]);
  // Une bibliothèque vide le reste, et une leçon reprise dans l'admin n'apparaît pas deux fois.
  assert.equal(withContent({ categories: [], docs: [] }).docs.length, 0);
  assert.equal(withContent({ ...m, docs: [...m.docs, doc("expected-move", 1, 9)] }).docs.filter((d) => d.slug === "expected-move").length, 1);
  assert.equal(m.docs.length, 3); // le manifest de l'admin n'est pas touché
});

test("les figures : aucune inconnue, aucune oubliée, numérotées dans l'ordre", () => {
  const used = new Set(MODULES.flatMap((slug) => [...source(slug).matchAll(/data-fig="([^"]+)"/g)].map((x) => x[1])));
  assert.deepEqual(Object.keys(FIGURES).filter((k) => !used.has(k)), []);
  assert.deepEqual([...used].filter((k) => !FIGURES[k]), []);
  for (const slug of MODULES) {
    // le numéro écrit à la main dans le module ne double jamais celui du moteur
    for (const l of LANGS) assert.doesNotMatch(lessonIn(slug, l).body, /\b(?:FIG|ABB)\.\s*\d/, `${slug} ${l}`);
    const n = [...lessonIn(slug, "fr").body.matchAll(/class="fig-n">Fig\.(?:\u00a0|&nbsp;)(\d+)/g)].map((x) => Number(x[1]));
    assert.deepEqual(n, n.map((_, i) => i + 1), slug);
    assert.doesNotMatch(source(slug), />\s*FIG\.? ?\d+ ?[—–]/i, `${slug} : un numéro écrit à la main`);
  }
});

test("un sigle mène à une fiche du glossaire qui existe", () => {
  for (const l of LANGS) {
    const ids = new Set(lessonIn("gb-time-lexique", l).terms.map((x) => x.id));
    for (const [k, id] of Object.entries(LEXICON)) assert.ok(GLOSSARY[k] && ids.has(id), `${k} → #${id} (${l})`);
  }
});

test("deux cadres empilés sur un téléphone : la légende dit haut et bas, plus gauche et droite", () => {
  const lesson = (l) => lessonIn("expected-move", l).body;
  assert.match(lesson("fr"), /<span class="at-w">À gauche<\/span><span class="at-t">En haut<\/span>/);
  assert.match(lesson("de"), /<span class="at-w">Rechts<\/span><span class="at-t">Unten<\/span>/);
  for (const slug of MODULES) for (const l of LANGS) assert.doesNotMatch(lessonIn(slug, l).body, /data-stack/, `${slug} ${l}`);
});

test("les textes : ni tiret long, ni promesse, ni niveau qui « tient » toujours", () => {
  // « jamais garanti » est permis, un taux de réussite ou un gain annoncé ne l'est pas.
  const promise = /(profits?|gains?|returns?) garantis?|guaranteed (win|profit|return)|win ?rate (de|of) \d|taux de réussite de \d|sans risque|risk-free|sin riesgo|risikolos|argent facile|easy money|\d+ ?% (du temps|des cas|of the time|de los casos|der Fälle)/i;
  for (const slug of MODULES)
    for (const l of LANGS) {
      const x = lessonIn(slug, l);
      const t = plain(`${x.lead} ${x.intro} ${x.body}`);
      if (l !== "es") assert.doesNotMatch(t, /\s—\s/, `${slug} ${l}`);
      assert.doesNotMatch(t, promise, `${slug} ${l}`);
    }
});

// deux familles : les films dessinés (films/scenes) et ceux tournés dans l'app, en français et en anglais
const DRAWN = Object.entries(FILMS).filter(([, f]) => !f.app);
const FILMED = Object.entries(FILMS).filter(([, f]) => f.app);

test("chaque leçon a son film : mêmes instants que la scène, une phrase par étape, neuf fichiers", () => {
  // le glossaire, les mémos et l'atlas s'en passent ; les salles d'entraînement ont les leurs
  const none = new Set(["gb-time-lexique", "desk-routine", "desk-entrainement", "desk-atlas", "setups-entrainement", "setups-fiches"]);
  for (const slug of MODULES) assert.equal(Boolean(filmOf(slug, "fr")), !none.has(slug), `${slug} : film`);
  // un film ouvre une leçon, ou vit dans un chapitre ; aucun n'attend
  const inside = MODULES.flatMap((slug) => [...source(slug).matchAll(/data-film="([^"]+)"/g)].map((x) => ({ slug, name: x[1] })));
  assert.deepEqual(new Set([...Object.values(LESSON_FILM), ...inside.map((x) => x.name)]), new Set(Object.keys(FILMS)));
  for (const { slug, name } of inside) {
    assert.notEqual(LESSON_FILM[slug], name, `${slug} : le même film deux fois`);
    const from = Object.keys(LESSON_FILM).find((s) => LESSON_FILM[s] === name);
    for (const l of LANGS) {
      const { body } = lessonIn(slug, l);
      assert.ok(body.includes(`&quot;w&quot;:&quot;${filmFile(name, "w", l)}&quot;`), `${slug} ${l} : ${name}`);
      if (from) assert.ok(body.includes(`class="film-more"`) && body.includes(`href="/${l}/${pathOf(from)}"`), `${slug} ${l} : pas de lien vers ${from}`);
    }
  }
  for (const [name, f] of DRAWN) {
    const py = readFileSync(`films/scenes/${name}.py`, "utf8");
    assert.equal(Number(py.match(/name, dur, poster = "[a-z0-9]+", ([\d.]+)/)[1]), f.dur, `${name} : durée`);
    assert.deepEqual(JSON.parse(py.match(/^    steps = (\[.*\])/m)[1]), f.steps, `${name} : étapes`);
    for (const l of LANGS) {
      assert.ok(f.title[l], `${name} ${l}`);
      assert.equal(f.text[l].length, f.steps.length, `${name} ${l}`);
      assert.ok(f.text[l].every((x) => x.length > 15 && x.length <= 118), `${name} ${l} : ${f.text[l].map((x) => x.length)}`);
    }
    // empilés sur un téléphone, deux modules ne sont plus « à gauche » et « à droite »
    if (/fa, fb|\(0, -306/.test(py)) for (const l of LANGS) assert.match(filmHtml(filmNamed(name, l), { t: dict[l], lang: l }), /class="at-t"/, `${name} ${l}`);
    for (const s of ["w", "t"]) for (const e of ["av1.mp4", "mp4", "webp"]) assert.ok(statSync(`public/films/${name}-${s}.${e}`).size > 8000, `${name}-${s}.${e}`);
    // l'aperçu de l'accueil et l'image de partage (films/small.py)
    for (const f of ["s.mp4", "s.webp", "og.jpg"]) assert.ok(statSync(`public/films/${name}-${f}`).size > 8000, `${name}-${f}`);
  }
});

test("les films tournés dans l'app : les mêmes repères dans les quatre langues, chaque fichier en français et en anglais", () => {
  const size = (f) => statSync(`public/films/desk/${f}`).size;
  // « 2 · Footprint » : le numéro écrit dans l'image
  const marks = (x) => (x.match(/(?<![\d:])\d(?= · )/g) || []).join("");
  for (const [name, f] of FILMED) {
    assert.ok(f.steps[0] === 0 && f.steps.every((s, i) => !i || s > f.steps[i - 1] + 1.2) && f.steps.at(-1) < f.dur - 2, `${name} : étapes`);
    for (const l of LANGS) {
      assert.ok(f.title[l], `${name} ${l}`);
      assert.equal(f.text[l].length, f.steps.length, `${name} ${l}`);
      assert.ok(f.text[l].every((x) => x.length > 15 && x.length <= 118), `${name} ${l} : ${f.text[l].map((x) => x.length)}`);
      assert.deepEqual(f.text[l].map(marks), f.text.fr.map(marks), `${name} ${l} : repères`);
      const html = filmHtml(filmNamed(name, l), { t: dict[l], lang: l });
      assert.ok(html.includes(`/films/desk/${name}-w-${l === "fr" ? "fr" : "en"}`), `${name} ${l} : film`);
    }
    for (const l of ["fr", "en"]) {
      for (const s of ["w", "t", "s"]) for (const e of ["mp4", "webp"]) assert.ok(size(`${name}-${s}-${l}.${e}`) > 8000, `${name}-${s}-${l}.${e}`);
      assert.ok(size(`${name}-og-${l}.jpg`) > 8000, `${name}-og-${l}`);
    }
  }
});

test("les salles d'entraînement : une seule bonne réponse, expliquée, et la leçon où la revoir", () => {
  const rooms = ["desk-entrainement", "setups-entrainement"].map((slug) => [slug, [...source(slug).matchAll(/data-quiz="([^"]+)"/g)].map((x) => x[1])]);
  assert.deepEqual(rooms.flatMap(([, asked]) => asked).sort(), Object.keys(DESK_QUIZ).sort());
  // la bonne réponse change de place : on ne peut pas la deviner
  const at = Object.values(DESK_QUIZ).map((q) => q.a.findIndex((a) => a.ok));
  assert.ok(new Set(at).size === 3 && Math.max(...[0, 1, 2].map((i) => at.filter((x) => x === i).length)) <= at.length / 2, `places ${at}`);
  for (const [name, q] of Object.entries(DESK_QUIZ)) {
    assert.equal(q.a.filter((a) => a.ok).length, 1, name);
    assert.ok(q.stop > 4 && q.stop < q.dur - 4, `${name} : arrêt`);
    assert.ok(LESSONS[q.lesson], `${name} : ${q.lesson}`);
    for (const l of LANGS) for (const x of [q.ctx, q.q, q.why, ...q.a.map((a) => a.t)]) assert.ok(x[l]?.length > 10, `${name} ${l}`);
    for (const l of ["fr", "en"]) for (const s of ["w", "t"]) for (const e of ["mp4", "webp"]) assert.ok(statSync(`public/films/desk/${name}-${s}-${l}.${e}`).size > 8000, `${name}-${s}-${l}.${e}`);
  }
  for (const [slug, asked] of rooms)
    for (const l of LANGS) {
      const { body } = lessonIn(slug, l);
      assert.equal(body.match(/data-quiz-mount=/g).length, asked.length, `${slug} ${l}`);
      assert.equal(body.match(/ data-ok=""/g).length, asked.length, `${slug} ${l}`);
      assert.equal(JSON.parse(body.match(/class="qz-score" data-say="([^"]+)"/)[1].replace(/&quot;/g, '"')).length, asked.length + 1, `${slug} ${l}`);
    }
});

test("une leçon mène aux setups qui s'en servent, et la fiche les réunit tous", () => {
  const aimed = new Set();
  for (const slug of MODULES) {
    const to = [...source(slug).matchAll(/<a data-to="([^"]+)" data-title>/g)].map((x) => x[1]);
    if (!to.length) continue;
    to.forEach((s) => aimed.add(s));
    assert.ok(!to.includes(slug), `${slug} : renvoi vers elle-même`);
    for (const l of LANGS) {
      const { body } = lessonIn(slug, l);
      for (const s of to) assert.ok(body.includes(`href="/${l}/${pathOf(s)}"><b>`), `${slug} ${l} → ${s}`);
      assert.doesNotMatch(body, /data-title|<a [^>]*><b><\/b>/, `${slug} ${l} : un titre manque`);
    }
  }
  // chaque leçon du parcours est le but d'une autre ; chaque setup a sa ligne sur la fiche
  assert.deepEqual(Object.keys(SETUPS_LESSONS).filter((s) => !aimed.has(s)), []);
  const card = source("setups-fiches");
  for (const s of Object.keys(SETUPS_LESSONS)) if (/^setup-|^gamma-(?!grille|confluence)/.test(s)) assert.ok(card.includes(`data-to="${s}"`), `fiche : ${s}`);
});

test("les photos de l'app existent, à la taille annoncée", () => {
  const used = new Set(MODULES.flatMap((slug) => [...source(slug).matchAll(/data-shot="([^"]+)"/g)].map((x) => x[1])));
  assert.deepEqual([...used].sort(), Object.keys(SHOTS).sort());
  for (const name of used)
    for (const l of ["fr", "en"]) {
      const b = readFileSync(`public/desk/${name}-${l}.webp`);
      // en-tête WebP « VP8 » (avec perte) : la taille est à l'octet 26
      assert.equal(b.toString("latin1", 12, 16), "VP8 ", name);
      assert.deepEqual([b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff], SHOTS[name], `${name}-${l}`);
    }
});

test("l'atlas : une image par signe, en français et en anglais, aucune oubliée, et le compte annoncé", () => {
  const used = [...source("desk-atlas").matchAll(/data-cut="([^"]+)"/g)].map((x) => x[1]);
  assert.equal(new Set(used).size, used.length);
  const files = readdirSync("public/desk/atlas").filter((f) => f.endsWith(".webp"));
  assert.deepEqual(files.sort(), used.flatMap((n) => [`${n}-en.webp`, `${n}-fr.webp`]).sort());
  for (const f of files) {
    const b = readFileSync(`public/desk/atlas/${f}`);
    assert.deepEqual([b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff], [640, 400], f);
  }
  assert.equal(used.length, 48);
  // écrit en toutes lettres dans la leçon, et dans son résumé : l'accueil, Google et le partage le montrent
  for (const [l, word] of Object.entries({ fr: "quarante-huit", en: "forty-eight", es: "cuarenta y ocho", de: "achtundvierzig" })) assert.match(LESSONS["desk-atlas"].summary[l], new RegExp(word, "i"), l);
  for (const l of ["fr", "en"]) assert.ok(statSync(`public/desk/atlas/og-${l}.jpg`).size > 8000, `image de partage ${l}`);
  for (const l of LANGS) {
    const { body, signs } = lessonIn("desk-atlas", l);
    assert.equal(body.match(/<div class="sgn" id="s-/g).length, used.length, l);
    // la recherche mène à chacun
    assert.deepEqual(signs.map((x) => x.id), used.map((n) => `s-${n}`), l);
    assert.ok(signs.every((x) => x.name && x.text.length > 15), l);
  }
});

/* ── L'accueil et les parcours ── */

test("chaque parcours a sa place sur l'accueil, une phrase courte dans les quatre langues, et un film", () => {
  for (const [id, tr] of Object.entries(TRACKS)) {
    assert.ok(tr.group === undefined || GROUPS.includes(tr.group), id);
    for (const l of LANGS) assert.ok((tr.line || tr.text)[l].length <= 64, `${id} ${l} : ${(tr.line || tr.text)[l]}`);
    if (tr.film) assert.ok(FILMS[tr.film], `${id} : film inconnu, ${tr.film}`);
  }
  assert.deepEqual(new Set(Object.keys(dict.fr.groups)), new Set(GROUPS));
  assert.equal(TRACKS.bases.group, "start"); // on débute par là
  // une étape commence à une leçon de son parcours
  for (const tr of Object.values(TRACKS)) for (const s of tr.stages || []) assert.ok(LESSONS[s.from], s.from);
});

test("le film de l'accueil : les instants de sa scène, une phrase par étape dans les quatre langues, ses sept fichiers", () => {
  const scene = readFileSync("films/scenes/accueil.py", "utf8");
  assert.deepEqual(JSON.parse(scene.match(/steps = (\[[^\]]+\])/)[1]), OPENING.steps);
  assert.equal(Number(scene.match(/dur, poster = "accueil", ([\d.]+)/)[1]), OPENING.dur);
  for (const l of LANGS) {
    const film = openingFilm(l);
    assert.equal(film.text.length, OPENING.steps.length, l);
    assert.ok(film.text.every((s) => s.length <= 68), l);
    assert.doesNotMatch(film.text.join(" "), /—|garanti|guarantee|toujours|always|siempre|immer/i);
    const html = openingHtml(film, dict[l]);
    assert.equal(html.match(/<li>/g).length, 4);
    // une seule phrase se voit à la fois : le lecteur d'écran lit les quatre d'un bloc, ailleurs dans la page
    assert.equal(html.match(/<p aria-hidden="true">/g).length, 4);
  }
  for (const f of ["h.mp4", "h.av1.mp4", "h.webp", "m.mp4", "m.av1.mp4", "m.webp", "og.jpg"]) assert.ok(statSync(`public/films/accueil-${f}`).size > 10_000, f);
});

test("reprendre : la leçon ouverte, sinon celle qui suit la dernière finie, dans la liste que la page donne", () => {
  const list = [["a", "bases", "/fr/a", "A"], ["b", "bases", "/fr/b", "B"], ["c", "flow", "/fr/c", "C"], ["d", "flow", "/fr/d", "D"]];
  const run = (saved) => {
    const el = (o) => ({ dataset: {}, hidden: true, href: "", b: { textContent: "" }, style: { p: {}, setProperty(k, v) { this.p[k] = v; } }, ...o });
    const go = el({ querySelector: () => go.b });
    const tracks = ["bases", "flow"].map((key) => {
      const count = el({ firstElementChild: { textContent: "" } });
      return el({ dataset: { track: key }, count, querySelector: () => count });
    });
    const doc = {
      getElementById: (id) => (id === "lesson-list" ? { textContent: JSON.stringify(list) } : null),
      querySelector: () => go,
      querySelectorAll: (s) => (s === "[data-track]" ? tracks : []),
      documentElement: { toggleAttribute() {} },
    };
    const win = {};
    new Function("document", "localStorage", "window", "addEventListener", PROGRESS_SCRIPT)(doc, { getItem: () => JSON.stringify(saved), setItem() {} }, win, () => {});
    return { go: go.hidden ? null : [go.href, go.b.textContent], p: tracks.map((x) => x.style.p["--p"]), seen: tracks.map((x) => !x.count.hidden) };
  };
  assert.equal(run({}).go, null);
  assert.deepEqual(run({ a: { d: 1, t: 1 } }).go, ["/fr/b", "B"]);
  assert.deepEqual(run({ a: { d: 1, t: 1 }, c: { i: 2, id: "x", t: 5 } }), { go: ["/fr/c#x", "C"], p: [0.5, 0], seen: [true, true] });
  // la dernière finie est la dernière de la liste : on revient à la première pas encore faite
  assert.deepEqual(run({ d: { d: 1, t: 9 }, a: { d: 1, t: 1 } }).go, ["/fr/b", "B"]);
  assert.equal(run(Object.fromEntries(list.map(([s]) => [s, { d: 1, t: 1 }]))).go, null);
});

test("les anciennes adresses d'un parcours mènent à sa page", () => {
  const home = readFileSync("app/(site)/[lang]/page.js", "utf8");
  assert.match(home, /location\.replace/);
  for (const f of ["components/shell.js", "app/(site)/[lang]/[slug]/page.js", "middleware.js"]) assert.doesNotMatch(readFileSync(f, "utf8"), /#\$\{(tr|track|TRACKS\[cat\])\??\.key/, f);
});

/* ── Téléphone et tablette ── */

test("chaque figure a son cadre défilant, sauf l'icône d'un bouton", () => {
  const m = `<h1>T</h1><section><h2>A</h2><figure class="figure"><svg viewBox="0 0 900 300"><text>x</text></svg><figcaption>L</figcaption></figure><button><svg viewBox="0 0 16 16"></svg></button></section>`;
  const { body } = buildLesson(m, { lang: "fr", slug: "x" });
  assert.equal(body.match(/class="fx"/g)?.length, 1);
  assert.match(body, /<div class="fx"><svg viewBox="0 0 900 300">/);
});

test("au doigt : aucun survol ne reste collé, aucune marge d'ancre comptée deux fois, champs de 16 px", () => {
  for (const f of ["app/site.css", "app/home.css", "app/lesson.css", "app/(admin)/admin/admin.css"]) {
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
