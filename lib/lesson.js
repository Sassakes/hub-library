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
import { load } from "cheerio";
import postcss from "postcss";
import { LANGS } from "./i18n-constants.js";
import { GLOSSARY, IN_LEXICON } from "./glossary.js";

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

// Retouches de dessin, faites ici parce que le fichier vit dans le stockage : un
// texte posé sur un aplat, une case trop courte. Sans effet si le module change.
const RETOUCHES = {
  "orderflow-fondamentaux": [
    ['<text x="700" y="142" class="lbl-t"', '<text x="700" y="172" class="lbl-t"'],
    ['y="84"  width="120" height="26"', 'y="84"  width="146" height="26"'],
  ],
  // Fig. 2 : les deux lignes du texte étaient dans le désordre (« vers le plus gros
  // nœud / la pression nette penche ») et la flèche pointait le petit nœud.
  "04-lire-une-carte-gamma": [
    ['x="484" y="112" text-anchor="middle" class="lbl"', 'x="446" y="@" text-anchor="middle" class="lbl"'],
    ['x="484" y="98" text-anchor="middle" class="lbl"', 'x="446" y="108" text-anchor="middle" class="lbl"'],
    ['x="446" y="@"', 'x="446" y="92"'],
    ['d="M420 130 C480 118 520 118 550 150"', 'd="M545 160 C500 128 430 120 342 132"'],
  ],
  // Deux phrases collées une fois le retour à la ligne parti.
  "po3-amd": [['Distribution<br><span class="amd">', 'Distribution : <span class="amd">']],
};
// Un libellé de figure resté en français dans les quatre langues.
const LEFTOVERS = { PRIX: { en: "PRICE", es: "PRECIO", de: "PREIS" } };
const retouch = (html, slug) => (RETOUCHES[slug] || []).reduce((h, [from, to]) => h.replaceAll(from, to), html);

/* ── Les sigles ─────────────────────────────────────────────────────────── */

const TERMS = Object.keys(GLOSSARY).sort((a, b) => b.length - a.length);
// Des sigles qui sont aussi des mots ou des abréviations courantes ailleurs : seuls
// les parcours qui les emploient dans ce sens les expliquent.
const NARROW = new Set(["CE", "ES", "MT", "BR", "MB", "RB", "OB", "VAL", "ICT"]);
const SKIP_TAGS = new Set(["h1", "h2", "h3", "h4", "h5", "h6", "a", "code", "button", "svg", "th", "summary"]);
const SKIP_CLASSES = new Set(["gl", "tag", "ch-num", "eyebrow", "k", "kicker", "replay", "num", "n", "def", "term", "name", "defline", "formula"]);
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
      const more = lexicon && IN_LEXICON.has(t) ? `<a class="gl-more" href="${attr(`${lexicon}#${slugify(t)}`)}">${LEX_LINK[lang]}</a>` : "";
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
  "po3-amd": ["Po3 / AMD", "PO3 / AMD"],
  "rejection-blocks": ["Rejection Blocks"],
  "fvg-ifvg-masterclass": ["FVG & iFVG"],
  "market-structure-bos-choch": ["Market Structure : BOS & CHOCH", "Market Structure: BOS & CHOCH", "Market Structure"],
  "liquidity-pools": ["Liquidity Pools"],
  "order-blocks-breakers": ["Order Blocks & Breakers"],
  "volume-profile-vwap": ["Volume Profile & VWAP"],
  "delta-cvd-divergences": ["Delta & CVD"],
  "gb-time-lexique": ["Glossaire", "Glossary", "Glosario", "Glossar"],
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

// Langue, apparition au défilement, « Rejouer », sigles : le site s'en charge.
// Ne restent que les vrais jouets d'une leçon (les phases de PO3, le choix de régime).
const KNOWN_SCRIPT = /hubI18nApply|hub-lang|new IntersectionObserver|\.lt-btn|\.toc a/;

const ownScripts = ($) =>
  $("script:not([src])")
    .map((_, el) => $(el).html() || "")
    .get()
    .filter((s) => s.trim() && !KNOWN_SCRIPT.test(s));

// « Rejouer » : le texte et le tracé du site, à la place du « ↻ REJOUER » du module.
const REPLAY = { fr: "Rejouer", en: "Replay", es: "Repetir", de: "Noch einmal" };
const REPLAY_ICON = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M13 8a5 5 0 11-1.6-3.7M13 2.5v2.8h-2.8"/></svg>';

/** Les espaces insécables du français : un « : » ou un guillemet ne part jamais seul à la ligne. */
export const frenchSpaces = (s) => s.replace(/ ([:;!?»%])/g, "\u00a0$1").replace(/« /g, "«\u00a0");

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
  $c.find("svg, .gl-pop, .replay").remove();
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
  const $ = load(retouch(html, slug));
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
  const fr = lang === "fr" ? frenchSpaces : (x) => x;
  const thesis = fr(squash($h1.text()));
  const lead = fr(squash($lead.text()));
  if (lang === "fr") $lead.html(frenchSpaces($lead.html() || ""));
  if ($lead.length) markOnce($, $lead[0], mentionRules(slug, hrefOf));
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
    chapters.push({ id, title });
  });
  if (!chapters.length) return { native: false };

  $("table").each((_, el) => {
    if (!$(el).parent().hasClass("table")) $(el).wrap('<div class="table"></div>');
  });
  // La figure défile seule, dans son cadre ; sa légende et son bouton restent en place.
  // (`svg[viewBox]` ne trouve rien ici : cheerio passe le nom de l'attribut en minuscules.)
  $("svg").each((_, el) => {
    if (!el.attribs.viewBox || $(el).closest("button, a, .fx").length) return;
    $(el).wrap('<div class="fx"></div>');
  });
  $(".replay").attr("type", "button").html(`${REPLAY_ICON}${REPLAY[lang]}`);
  $("body, body *")
    .contents()
    .each((_, n) => {
      if (n.type !== "text" || ["script", "style", "code"].includes(n.parent?.name)) return;
      if (lang === "fr") n.data = frenchSpaces(n.data);
      else n.data = LEFTOVERS[n.data.trim()]?.[lang] || n.data;
    });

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

  const words = wordsIn($, $body) + lead.split(/\s+/).length;
  const figures = $("svg").length;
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

  return {
    native: true,
    terms: entries,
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
