// Le moteur des leçons : un module .html de l'admin → une leçon du site.
//
// Les modules restent la source, tels que l'admin les envoie (un fichier
// autonome, quatre langues dedans). Avant, le site les montrait dans une iframe :
// deux barres, deux sélecteurs de langue, rien à lire pour un moteur de
// recherche. Ici on lit le module, on n'en garde que la langue demandée, on
// retire son habillage (barre, sélecteur, pied), et la page l'écrit elle-même.
//
// Un module fait autrement (aucun titre h1 ou h2 reconnu) n'est pas forcé :
// `buildLesson` rend `native: false` et la page le montre en iframe, comme avant.
import { DESK_QUIZ, SHOTS, quizHtml } from "./desk-quiz.js";
import { load } from "cheerio";
import postcss from "postcss";
import { LANGS } from "./i18n-constants.js";
import { GLOSSARY, LEXICON } from "./glossary.js";
import { figure } from "./figures/index.js";
import { FILMS, LESSON_FILM, filmHtml, filmNamed } from "./films.js";
import { LESSONS } from "./curriculum.js";
import { dict } from "./i18n-dict.js";
import { bothWays, saysSide } from "./sides.js";
import { tie, typeQuotes, typo } from "./typo.js";

const CHROME = "nav, .foot, .sign, .pill, .hubbar, .bar, .langtog, .toc, footer, .prompt, script, style, link, meta, title";
const WORDS_PER_MINUTE = 200;
const SECONDS_PER_FIGURE = 15;

/* ── La langue ──────────────────────────────────────────────────────────── */

function keepLanguage($, lang) {
  for (const l of LANGS) if (l !== lang) $(`.l-${l}`).remove();
  $("[data-i18n]").each((_, el) => {
    const $el = $(el);
    for (const attr of ($el.attr("data-i18n") || "").split(" ").filter(Boolean)) {
      const v = $el.attr(`data-i18n-${attr}-${lang}`) ?? $el.attr(`data-i18n-${attr}-fr`);
      if (v == null) continue;
      if (attr === "text") $el.text(v);
      else $el.attr(attr, v);
    }
    for (const name of Object.keys(el.attribs)) if (name.startsWith("data-i18n")) $el.removeAttr(name);
  });
  $(`hub-t`).each((_, el) => $(el).replaceWith($(el).contents()));
  $(`.l-${lang}`).removeClass(`l-${lang}`);
}

/* ── Les figures ────────────────────────────────────────────────────────── */

// Les animations finissent à `opacity: 1`, ce qui écrasait l'attribut
// `opacity=".28"` des aplats : une fois la figure jouée, un voile devenait un
// bloc plein posé sur le texte. La transparence voulue passe donc dans le
// remplissage et le trait, que l'animation ne touche pas.
const SHAPES = "rect, path, circle, ellipse, line, polyline, polygon, text";

export function keepFigureTransparency($) {
  $("svg [opacity][class]").each((_, el) => {
    const $el = $(el);
    if (!$el.is(SHAPES)) return;
    const o = Number($el.attr("opacity"));
    if (!(o > 0 && o < 1)) return;
    for (const a of ["fill-opacity", "stroke-opacity"]) {
      const own = Number($el.attr(a) ?? 1);
      $el.attr(a, String(Math.round(o * (Number.isFinite(own) ? own : 1) * 1000) / 1000));
    }
    $el.removeAttr("opacity");
  });
}

// Un libellé de figure resté en français dans les quatre langues.
const LEFTOVERS = { PRIX: { en: "PRICE", es: "PRECIO", de: "PREIS" } };

/** Les figures du dépôt : <div data-fig="nom"></div> devient le dessin (lib/figures). */
function drawFigures($, lang) {
  $("[data-fig]").each((_, el) => {
    const name = $(el).attr("data-fig");
    const html = figure(name, lang);
    if (!html) throw new Error(`figure inconnue : ${name}`);
    $(el).replaceWith(html);
  });
}

/**
 * Les films de chapitre : <div data-film="nom"></div>. Un film peut être celui d'une autre leçon,
 * montré là où son mécanisme sert : un lien mène alors à la leçon entière.
 */
function drawFilms($, lang, slug, hrefOf) {
  const t = dict[lang];
  $("[data-film]").each((_, el) => {
    const name = $(el).attr("data-film");
    if (!FILMS[name]) throw new Error(`film inconnu : ${name}`);
    const film = filmNamed(name, lang);
    const from = Object.keys(LESSON_FILM).find((s) => LESSON_FILM[s] === name && s !== slug);
    const href = from && hrefOf(from);
    const more = href ? `<p class="film-more">${t.whole}<a href="${attr(href)}">${text(typo(LESSONS[from].title[lang], lang))}</a></p>` : "";
    const data = attr(JSON.stringify({ src: film.src, app: film.app, dur: film.dur, steps: film.steps, t: { play: t.play, pause: t.pause } }));
    $(el).replaceWith(`<figure class="film film-in${film.app ? " app" : ""}" aria-label="${attr(film.title)}" data-mount="${data}">${filmHtml(film, { t, lang })}${more}</figure>`);
  });
}

/** Une situation filmée, à trancher : <div data-quiz="nom"></div> (lib/desk-quiz.js), puis le score. */
function drawQuiz($, lang, hrefOf) {
  const t = dict[lang];
  const all = $("[data-quiz]");
  all.each((i, el) => {
    const name = $(el).attr("data-quiz");
    if (!DESK_QUIZ[name]) throw new Error(`question inconnue : ${name}`);
    $(el).replaceWith(quizHtml(name, { lang, t, n: i + 1, total: all.length, hrefOf }));
  });
  $("[data-quiz-score]").each((_, el) => {
    const say = Array.from({ length: all.length + 1 }, (_, n) => typo(t.quiz.score(n, all.length), lang));
    $(el).replaceWith(`<div class="qz-score" data-say="${attr(JSON.stringify(say))}"><p>${text(typo(t.quiz.wait(all.length), lang))}</p><button type="button" class="btn qz-reset" hidden>${text(t.quiz.reset)}</button></div>`);
  });
}

/** Une photo de l'app : <div data-shot="nom"></div>. Un clic l'ouvre en grand. */
function drawShots($, lang) {
  $("[data-shot]").each((_, el) => {
    const name = $(el).attr("data-shot");
    const [w, h] = SHOTS[name] || [];
    if (!w) throw new Error(`photo inconnue : ${name}`);
    const src = `/desk/${name}-${lang === "fr" ? "fr" : "en"}.webp`;
    const alt = text(squash($(el).closest("figure").find("figcaption").text()));
    $(el).replaceWith(`<a class="shot-a" href="${src}" target="_blank" rel="noopener"><img src="${src}" alt="${attr(alt)}" width="${w}" height="${h}" loading="lazy" decoding="async"></a>`);
  });
  // l'atlas : un signe découpé dans l'app, <div data-cut="nom"></div>, toujours 640 × 400
  $("[data-cut]").each((_, el) => {
    const name = text(squash($(el).nextAll("h3").first().text()));
    $(el).replaceWith(`<img src="/desk/atlas/${$(el).attr("data-cut")}-${lang === "fr" ? "fr" : "en"}.webp" alt="${attr(name)}" width="640" height="400" loading="lazy" decoding="async">`);
  });
}

/** Les légendes des figures dont les deux cadres s'empilent sur un téléphone. */
function stackedCaptions($, lang) {
  $(".fg[data-stack]").each((_, el) => {
    $(el).removeAttr("data-stack");
    const cap = $(el).closest("figure, .figure").find("figcaption");
    const nodes = cap.find("*").addBack().contents().filter((_, x) => x.type === "text" && saysSide(x.data, lang));
    nodes.each((_, x) => {
      $(x).replaceWith(bothWays(text(x.data), lang));
    });
  });
}

/** « Fig. 3 » : comptées ici, dans l'ordre de la page. Une figure retirée ne laisse pas de trou. */
const FIG_LABEL = /^\s*(?:(?:FIG|ABB)\.?\s*\d+)?\s*(?:[—–:-]\s+)?/i;
const FIG = { fr: "Fig.", en: "Fig.", es: "Fig.", de: "Abb." };
function numberFigures($, lang) {
  let n = 0;
  $("section figure > figcaption").each((_, el) => {
    // Le numéro écrit dans le module (« <b>FIG. 01</b> — ») s'en va, avec son tiret.
    const texts = (node) => (node.type === "text" ? [node] : (node.children || []).flatMap(texts));
    for (const x of texts(el)) {
      x.data = x.data.replace(FIG_LABEL, "");
      if (x.data.trim()) break;
    }
    $(el).children("b, span, strong").first().filter((_, x) => !$(x).text().trim()).remove();
    $(el).prepend(`<span class="fig-n">${FIG[lang]}\u00a0${++n}</span> `);
  });
  // Un renvoi dans le texte, écrit comme l'étiquette.
  $("section").find("*").contents().each((_, x) => {
    if (x.type === "text" && /(?:FIG|ABB)\./.test(x.data)) x.data = x.data.replace(/(?:FIG|ABB)\.\s*0?(\d+)/g, `${FIG[lang]}\u00a0$1`);
  });
}

/* ── Les sigles ─────────────────────────────────────────────────────────── */

const TERMS = Object.keys(GLOSSARY).sort((a, b) => b.length - a.length);
// Des sigles qui sont aussi des mots ou des abréviations courantes ailleurs : seuls
// les parcours qui les emploient dans ce sens les expliquent.
const NARROW = new Set(["CE", "ES", "MT", "BR", "MB", "RB", "OB", "VAL", "ICT"]);
const SKIP_TAGS = new Set(["h1", "h2", "h3", "h4", "h5", "h6", "a", "code", "button", "svg", "th", "summary"]);
const SKIP_CLASSES = new Set(["gl", "tag", "ch-num", "eyebrow", "k", "kicker", "num", "n", "def", "term", "name", "defline", "formula", "fg-k", "gd", "fig-n"]);
const WORD = "\\w\\u00C0-\\u017F-";
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const TERM_RE = new Map(TERMS.map((t) => [t, new RegExp(`(^|[^${WORD}])(${esc(t)})(?![${WORD}])`)]));

const text = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const attr = (s) => text(s).replace(/"/g, "&quot;");

function textNodes(root) {
  const out = [];
  const walk = (node) => {
    for (const child of node.children || []) {
      if (child.type === "text") out.push(child);
      else if (child.type === "tag") {
        if (SKIP_TAGS.has(child.name)) continue;
        // un dessin décrit d'un bloc (role="img") n'a rien à toucher à l'intérieur
        if (child.attribs?.role === "img") continue;
        if ((child.attribs?.class || "").split(/\s+/).some((c) => SKIP_CLASSES.has(c))) continue;
        walk(child);
      }
    }
  };
  walk(root);
  return out;
}

/** La correspondance la plus à gauche parmi `rules` ; à égalité, la plus longue. */
function leftmost(value, rules) {
  let best = null;
  for (const r of rules) {
    const m = r.re.exec(value);
    if (!m) continue;
    const at = m.index + m[1].length;
    if (!best || at < best.at || (at === best.at && m[2].length > best.len)) best = { at, len: m[2].length, r, hit: m[2] };
  }
  return best;
}

/** Remplace, une fois par règle, dans les nœuds de texte de `root`. */
function markOnce($, root, rules) {
  let left = [...rules];
  for (const node of textNodes(root)) {
    let rest = node.data;
    let html = "";
    let hit;
    while (left.length && (hit = leftmost(rest, left))) {
      html += text(rest.slice(0, hit.at)) + hit.r.html(hit.hit);
      rest = rest.slice(hit.at + hit.len);
      const id = hit.r.id;
      left = left.filter((r) => r.id !== id);
    }
    if (html) $(node).replaceWith(html + text(rest));
  }
}

const LEX_LINK = { fr: "Voir la fiche", en: "See the full entry", es: "Ver la ficha", de: "Zum Eintrag" };

function termRules(lang, { narrow, lexicon }) {
  const i = LANGS.indexOf(lang) + 1;
  return TERMS.filter((t) => narrow || !NARROW.has(t)).map((t) => ({
    id: `t:${t}`,
    re: TERM_RE.get(t),
    html: () => {
      const g = GLOSSARY[t];
      const more = lexicon && LEXICON[t] ? `<a class="gl-more" href="${attr(`${lexicon}#${LEXICON[t]}`)}">${LEX_LINK[lang]}</a>` : "";
      return `<span class="gl" tabindex="0" role="button" aria-label="${attr(`${t} : ${g[0]}`)}">${text(t)}<span class="gl-pop"><b>${text(g[0])}</b>${text(g[i])}${more}</span></span>`;
    },
  }));
}

/* ── Les leçons qui se citent ───────────────────────────────────────────── */

// Les modules se nomment entre eux (« Breakout Mastery pose déjà… ») sans jamais se
// lier. La première mention, dans chaque chapitre, devient un lien.
export const MENTIONS = {
  "orderflow-fondamentaux": ["Orderflow Fondamentaux", "Order Flow Fondamentaux", "Fondamentaux"],
  "orderflow-open-us": ["Orderflow US Open"],
  "breakout-mastery-2": ["Breakout Mastery 2"],
  "breakout-mastery": ["Breakout Mastery"],
  "footprint-anatomie": ["Footprint Anatomie"],
  "footprint-execution-ict": ["Footprint Execution ICT", "Footprint × ICT"],
  "po3-amd": ["PO3 / AMD"],
  "rejection-blocks": ["Rejection Blocks"],
  "fvg-ifvg-masterclass": ["FVG & iFVG"],
  "market-structure-bos-choch": ["Market Structure : BOS & CHOCH", "Market Structure: BOS & CHOCH", "Market Structure"],
  "liquidity-pools": ["Liquidity Pools"],
  "order-blocks-breakers": ["Order Blocks & Breakers"],
  "volume-profile-vwap": ["Volume Profile & VWAP"],
  "delta-cvd-divergences": ["Delta & CVD"],
  "gb-time-lexique": ["Glossaire", "Glossary", "Glosario", "Glossar"],
  "01-les-greeks": ["Les Greeks", "The Greeks", "Las griegas", "Die Griechen"],
  "02-positionnement-dealer-gex": ["Positionnement dealer & GEX", "Dealer positioning & GEX", "Posicionamiento de los dealers y GEX", "Dealer-Positionierung & GEX"],
  "04-lire-une-carte-gamma": ["Lire une carte gamma", "Reading a gamma map", "Leer un mapa gamma", "Eine Gamma-Karte lesen"],
  "risque-et-taille": ["Risque et taille", "Risk and size", "Riesgo y tamaño", "Risiko und Größe"],
  "expected-move": ["expected move", "Expected Move"],
  "preparer-sa-seance": ["Préparer sa séance", "Preparing your session", "Preparar tu sesión", "Die Session vorbereiten"],
};

function mentionRules(self, hrefOf) {
  const rules = [];
  for (const [slug, names] of Object.entries(MENTIONS)) {
    if (slug === self) continue;
    const href = hrefOf(slug);
    if (!href) continue;
    for (const n of names) {
      // « Breakout Mastery » ne doit pas prendre le début de « Breakout Mastery 2 »
      const tail = n === "Breakout Mastery" ? `(?! ?2)(?![${WORD}])` : `(?![${WORD}])`;
      rules.push({ id: `m:${slug}`, re: new RegExp(`(^|[^${WORD}])(${esc(n).replace(/ /g, "[ \\u00a0]")})${tail}`), html: (hit) => `<a href="${attr(href)}">${text(hit)}</a>` });
    }
  }
  return rules;
}

/* ── La feuille de style du module ──────────────────────────────────────── */

const CHROME_CSS = /hubnav|\.nav-|\.hubbar|\.hb-|\.langtog|\.lt-|\.gl\b|\.gl-|(^|[\s>+~])footer|\[data-lang|::selection|(^|\s)nav(\s|$|\.)|\.prompt|\.toc\b/;

function scopeSelector(sel) {
  const s = sel.trim();
  if (!s || CHROME_CSS.test(s)) return null;
  const root = s.replace(/^(html|body|:root)(?=$|[\s.:#[>+~])/, ".lesson");
  if (root.startsWith(".lesson")) return root.replace(/^\.lesson\s+body\b/, ".lesson");
  return `.lesson ${s}`;
}

/**
 * Les règles du module, bornées à `.lesson` et rangées dans la couche
 * `module` : l'habillage du site (app/lesson.css, hors couche) passe toujours
 * devant, sans surenchère de sélecteurs ni de !important.
 */
export function scopeCss(css) {
  const root = postcss.parse(css);
  root.walkComments((c) => c.remove());
  root.walkAtRules(/^(import|font-face|charset)$/, (r) => r.remove());
  root.walkRules((rule) => {
    if (rule.parent?.type === "atrule" && /keyframes$/.test(rule.parent.name)) return;
    const next = [...new Set(rule.selectors.map(scopeSelector).filter(Boolean))];
    if (next.length) rule.selectors = next;
    else rule.remove();
  });
  root.walkDecls((d) => {
    d.important = false;
  });
  root.walkAtRules((r) => {
    if (r.nodes && !r.nodes.length) r.remove();
  });
  const out = root.toString().replace(/\s*\n\s*/g, "").replace(/\s{2,}/g, " ");
  return `@layer module{${out}}`;
}

/* ── Les scripts du module ──────────────────────────────────────────────── */

// Langue, apparition au défilement, boucle des figures, sigles : le site s'en charge.
// Ne restent que les vrais jouets d'une leçon (les phases de PO3, le choix de régime).
const KNOWN_SCRIPT = /hubI18nApply|hub-lang|new IntersectionObserver|\.lt-btn|\.toc a/;

const ownScripts = ($) =>
  $("script:not([src])")
    .map((_, el) => $(el).html() || "")
    .get()
    .filter((s) => s.trim() && !KNOWN_SCRIPT.test(s));

// Une figure tourne en boucle (lib/figure-player.js) : le « ↻ REJOUER » d'un module s'en va, un bouton discret
// permet de l'arrêter.
const PAUSE_ICON = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="currentColor"><path class="i-play" d="M8 5l11 7-11 7z"/><path class="i-pause" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>';

/**
 * La typographie d'un morceau de page, dans l'ordre : un guillemet s'ouvre ou se ferme selon le
 * caractère d'avant, qui peut être dans l'élément d'à côté (« "<b>mot</b>" »).
 */
function typeset(root, lang) {
  let last = " ";
  const walk = (node, svg) => {
    if (node.type === "text") {
      const raw = node.data;
      node.data = typo(LEFTOVERS[raw.trim()]?.[lang] || typeQuotes(raw, lang, last), lang);
      if (!svg) node.data = tie(node.data, lang);
      last = raw.at(-1) || last;
    } else if (!["script", "style", "code"].includes(node.name)) {
      if (/^(p|li|td|th|div|h\d|figcaption|section|text|tspan)$/.test(node.name)) last = " ";
      for (const x of node.children || []) walk(x, svg || node.name === "svg");
    }
  };
  walk(root, false);
}

const tidy = (h) => h.replace(/\n\s*(\n\s*)+/g, "\n").trim();

/* ── La leçon ───────────────────────────────────────────────────────────── */

const squash = (s) => s.replace(/[^\S\u00a0]+/g, " ").trim();
const NUMBER = /^\s*\d+(\.\d+)?\s*[.:—-]?\s*/;

export const slugify = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "partie";

function wordsIn($, root) {
  const $c = $(root).clone();
  $c.find("svg, .gl-pop").remove();
  return $c.text().split(/\s+/).filter(Boolean).length;
}

/**
 * @param {string} html       le module, tel qu'envoyé
 * @param {object} o
 * @param {string} o.lang     la langue à garder
 * @param {string} o.slug     le slug du manifest
 * @param {boolean} [o.narrow] explique aussi les sigles ambigus (parcours order flow et ICT)
 * @param {(slug: string) => string|null} [o.hrefOf] l'adresse d'une autre leçon
 */
export function buildLesson(html, { lang, slug, narrow = true, hrefOf = () => null }) {
  const $ = load(html);
  const css = $("style").map((_, el) => $(el).html() || "").get().join("\n");
  keepLanguage($, lang);
  const scripts = ownScripts($);

  $("*")
    .contents()
    .filter((_, n) => n.type === "comment")
    .remove();
  $(CHROME).remove();
  keepFigureTransparency($);

  // Les cadres du module (sa largeur, ses marges) : le site a les siens.
  $("body .wrap, body > main").each((_, el) => $(el).replaceWith($(el).contents()));

  const $h1 = $("h1").first();
  if (!$h1.length || !$("h2").length) return { native: false };

  const $lead = $(".lead, .lede, .thesis").first();
  $h1.find("br").replaceWith(" ");
  const tune = (x) => typo(typeQuotes(x, lang), lang);
  const thesis = tune(squash($h1.text()));
  const lead = tune(squash($lead.text()));
  if ($lead.length) {
    typeset($lead[0], lang);
    markOnce($, $lead[0], mentionRules(slug, hrefOf));
  }
  const leadHtml = $lead.html()?.trim() || "";
  $h1.remove();
  $lead.remove();
  $(".hero-tags, .hero .eyebrow, header .eyebrow, header .bar").remove();
  $("body > .eyebrow").remove();
  $("header").each((_, el) => $(el).replaceWith($(el).contents()));

  // Un chapitre = une <section> avec son titre, ou, dans un module à plat, ce
  // qui suit un h2 jusqu'au suivant.
  if (!$("body > section").length) {
    $("body > h2").each((_, el) => {
      const $sec = $("<section></section>");
      $(el).before($sec);
      let n = el;
      while (n) {
        const next = n.next;
        $sec.append(n);
        n = next && !(next.type === "tag" && (next.name === "h2" || next.name === "section")) ? next : null;
      }
    });
  }

  const chapters = [];
  const seen = new Set();
  $("body > section").each((i, el) => {
    const $s = $(el);
    const $h = $s.find("h2").first();
    if (!$h.length) return;
    $s.find(".ch-num, h2 .num, h2 .n").remove();
    $s.children(".eyebrow, .kicker").remove();
    $s.find(".sec-head > .kicker, .sec-head > .eyebrow, .ch > .eyebrow").remove();
    const title = squash($h.text()).replace(NUMBER, "");
    let id = $s.attr("id") || slugify(title);
    if (/^\d/.test(id)) id = `c-${id}`;
    while (seen.has(id)) id += "-2";
    seen.add(id);
    $s.attr("id", id).addClass("chapter").removeClass("reveal");
    // Le numéro de tête a pu être collé au texte du titre (« 0.1Comment… »).
    $h.contents().each((k, n) => {
      if (k === 0 && n.type === "text") n.data = n.data.replace(NUMBER, "");
    });
    $h.replaceWith($(`<h2></h2>`).append($h.contents()));
    chapters.push({ id, title: typo(title, lang) });
  });
  if (!chapters.length) return { native: false };

  $("table").each((_, el) => {
    if (!$(el).parent().hasClass("table")) $(el).wrap('<div class="table"></div>');
  });
  // une rangée devient une fiche sur un téléphone : chaque case y redit le titre de sa colonne
  $("table.rows").each((_, el) => {
    const heads = $(el).find("thead th").toArray().map((th) => squash($(th).text()));
    // empilée, la feuille de style lui retire son rôle de tableau : on l'écrit
    $(el).attr("role", "table").find("tr").attr("role", "row");
    $(el).find("th").attr("role", "columnheader");
    $(el).find("td").attr("role", "cell");
    if ($(el).find("tbody td:first-child").toArray().every((td) => /^\d$/.test($(td).text().trim()))) $(el).addClass("num");
    $(el).find("tbody tr").each((_, tr) => {
      $(tr).children("td").each((i, td) => {
        if (i && heads[i]) $(td).attr("data-l", heads[i]);
      });
    });
  });
  // La figure défile seule, dans son cadre ; sa légende et son bouton restent en place.
  // (`svg[viewBox]` ne trouve rien ici : cheerio passe le nom de l'attribut en minuscules.)
  $("svg").each((_, el) => {
    if (!el.attribs.viewBox || $(el).closest("button, a, .fx").length) return;
    $(el).wrap('<div class="fx"></div>');
  });
  // un renvoi écrit à la main : <a data-to="slug">, sans adresse si la leçon n'est pas là
  $("a[data-to]").each((_, el) => {
    const slug = $(el).attr("data-to");
    const href = hrefOf(slug);
    // `data-title` : le titre de la leçon visée, à sa place dans le bloc
    if ($(el).is("[data-title]")) {
      if (!href) return void $(el).remove();
      $(el).removeAttr("data-title").find("b").first().text(typo(LESSONS[slug].title[lang], lang));
    }
    if (href) $(el).attr("href", href).removeAttr("data-to");
    else $(el).replaceWith($(el).contents());
  });
  // une liste à cocher : la case et son texte d'un seul tenant (l'état vit dans le navigateur)
  $("ul.check > li").each((_, el) => {
    const inner = $(el).contents();
    $(el).empty().append($('<label><input type="checkbox"><span></span></label>'));
    $(el).find("span").first().append(inner);
  });
  drawFigures($, lang);
  stackedCaptions($, lang);
  numberFigures($, lang);
  $(".replay").remove();
  $(".anim-scene").append(`<button type="button" class="fig-btn" aria-label="${attr(dict[lang].figPause)}" data-alt="${attr(dict[lang].figPlay)}">${PAUSE_ICON}</button>`);
  typeset($("body")[0], lang);

  // L'ordre compte : les liens d'abord (un nom de leçon contient des sigles).
  const lexicon = hrefOf("gb-time-lexique");
  const $body = $("body");
  // Une fiche du glossaire a son adresse : /glossary#fvg.
  $(".term").each((_, el) => {
    const name = squash($(el).find(".abbr").first().text());
    if (!name) return;
    $(el).attr("data-term", name);
    let id = slugify(name);
    while (seen.has(id)) id += "-2";
    seen.add(id);
    $(el).attr("id", id);
  });
  const linkRules = mentionRules(slug, hrefOf);
  const terms = slug === "gb-time-lexique" ? [] : termRules(lang, { narrow, lexicon });
  $body.children("section.chapter").each((_, el) => {
    markOnce($, el, linkRules);
    markOnce($, el, terms);
  });

  $("[class]").each((_, el) => {
    if (!($(el).attr("class") || "").trim()) $(el).removeAttr("class");
  });
  $(".glhint").remove();
  drawFilms($, lang, slug, hrefOf);
  drawQuiz($, lang, hrefOf);
  drawShots($, lang);

  const words = wordsIn($, $body) + lead.split(/\s+/).length;
  const figures = $(".fg").length + $("svg").not(".fg svg, button svg").length;
  const minutes = Math.max(1, Math.round(words / WORDS_PER_MINUTE + (figures * SECONDS_PER_FIGURE) / 60));

  // Ce qui précède le premier chapitre : la figure d'ouverture, la légende.
  const $intro = $("<div></div>");
  $body.contents().each((_, n) => {
    if (n.type === "tag" && $(n).is("section.chapter")) return false;
    $intro.append(n);
    return undefined;
  });

  const entries = $(".term")
    .map((_, el) => ({ id: $(el).attr("id"), name: $(el).attr("data-term"), text: squash($(el).find(".def").first().text()) }))
    .get();

  // Les signes de l'atlas : la recherche y mène (« UA », « losange »).
  const signs = $(".sgn")
    .map((_, el) => {
      const $p = $(el).children("p").first().clone();
      $p.find(".gl-pop").remove();
      return { id: $(el).attr("id"), name: squash($(el).children("h3").text()), text: squash($p.text()) };
    })
    .get();

  return {
    native: true,
    terms: entries,
    signs,
    thesis,
    lead,
    leadHtml,
    intro: tidy($intro.html()),
    body: tidy($body.html()),
    css: scopeCss(css),
    scripts,
    chapters,
    words,
    figures,
    minutes,
  };
}
