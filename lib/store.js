import { put, del, list } from "@vercel/blob";
import { unstable_cache, revalidateTag } from "next/cache";

// Manifest versionné : chaque sauvegarde crée un nouveau fichier (nouvelle URL),
// ce qui contourne le cache CDN ~60s de Vercel Blob sur les URLs écrasées.
const MANIFEST_PREFIX = "library/manifest/";
const LEGACY_MANIFEST_PATH = "library/manifest.json";

export const DEFAULT_LINKS = {
  tradingview: "https://www.tradingview.com/u/datanalyste/#published-scripts",
  x: "https://x.com/mxximex",
  scripts: [
    {
      name: "CVD Divergence Scalper [NQ/ES/RTY]",
      url: "https://www.tradingview.com/script/bLOEVDI7-CVD-Divergence-Scalper-NQ-ES-RTY/",
    },
    {
      name: "EMA Hub - TF Lock",
      url: "https://www.tradingview.com/script/e2ETl4qq-EMA-Hub-TF-Lock/",
    },
    {
      name: "Volumized Fair Value Gaps MTF",
      url: "https://www.tradingview.com/script/6wt6vR7H/",
    },
  ],
  discord: { enabled: false, invite: "" },
};

const EMPTY_MANIFEST = {
  categories: [],
  docs: [],
  links: DEFAULT_LINKS,
};

const str = (v, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export function sanitizeLinks(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  return {
    tradingview: str(src.tradingview) || "",
    x: str(src.x) || "",
    scripts: (Array.isArray(src.scripts) ? src.scripts : [])
      .filter((s) => s && typeof s === "object")
      .map((s) => ({ name: str(s.name, 120), url: str(s.url) }))
      .filter((s) => s.name && s.url)
      .slice(0, 20),
    discord: {
      enabled: Boolean(src.discord?.enabled),
      invite: str(src.discord?.invite),
    },
  };
}

export function sanitizeIndicator(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  return {
    enabled: Boolean(src.enabled),
    url: str(src.url),
  };
}

// "module" (défaut) | "annex" | "capstone" — voir lib/taxonomy.js. Aujourd'hui
// le classement réel vient des listes figées ANNEX_SLUGS/CAPSTONE_SLUGS ; ce
// champ permet à un futur bascule admin de les surclasser sans migration de
// code. Toute valeur inconnue retombe sur "module" — jamais d'erreur sur une
// donnée de manifest.
const DOC_KINDS = new Set(["module", "annex", "capstone"]);
function sanitizeKind(v) {
  return DOC_KINDS.has(v) ? v : "module";
}

function normalize(data) {
  return {
    categories: Array.isArray(data.categories) ? data.categories : [],
    docs: (Array.isArray(data.docs) ? data.docs : []).map((d) => ({
      ...d,
      indicator: sanitizeIndicator(d.indicator),
      kind: sanitizeKind(d.kind),
    })),
    links: data.links ? sanitizeLinks(data.links) : structuredClone(DEFAULT_LINKS),
  };
}

// À une adresse donnée, un fichier du stockage ne change jamais (chaque
// sauvegarde et chaque envoi en créent une nouvelle) : sa lecture se garde. Ne pas
// écrire `no-store` ici : Next refuserait alors de rendre la page statique.
const FOREVER = { cache: "force-cache" };

// Le SDK réessaie dix fois, de plus en plus lentement, et n'écoute pas de signal
// d'arrêt entre deux essais : un stockage muet faisait attendre un lecteur plusieurs
// minutes. Passé ce délai, l'erreur se dit.
const PATIENCE_MS = 6000;
function listNow(options) {
  let timer;
  const late = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("le stockage ne répond pas")), PATIENCE_MS);
  });
  return Promise.race([list(options), late]).finally(() => clearTimeout(timer));
}

async function fetchJson(url) {
  const res = await fetch(url, FOREVER);
  if (!res.ok) return null;
  try {
    return await res.json();
  } catch {
    return null;
  }
}

/* Lecture STRICTE : une bibliothèque vide rend un manifest vide, une lecture
   ratée lève. Les deux se confondaient, et c'est la différence entre une page
   « aucune leçon » et la page d'avant qui reste en ligne. */
async function readManifest() {
  // 1. Version la plus récente (noms horodatés → tri lexical = tri chronologique)
  const { blobs } = await listNow({ prefix: MANIFEST_PREFIX, limit: 100 });
  if (blobs.length > 0) {
    const latest = blobs.reduce((a, b) => (a.pathname > b.pathname ? a : b));
    const data = await fetchJson(latest.url);
    if (!data) throw new Error("manifest illisible");
    return normalize(data);
  }
  // 2. Migration : ancien manifest à chemin fixe
  const legacy = await listNow({ prefix: LEGACY_MANIFEST_PATH, limit: 1 });
  const legacyBlob = legacy.blobs.find((b) => b.pathname === LEGACY_MANIFEST_PATH);
  if (legacyBlob) {
    const data = await fetchJson(`${legacyBlob.url}?t=${Date.now()}`);
    if (!data) throw new Error("ancien manifest illisible");
    return normalize(data);
  }
  return structuredClone(EMPTY_MANIFEST);
}

/* Pour les routes /api/admin/*, qui lisent, modifient puis réécrivent : jamais
   de cache, et jamais un manifest vide à la place d'une lecture ratée (le PUT
   suivant effacerait toute la bibliothèque). L'erreur remonte : 500, rien écrit. */
export async function getManifest() {
  return readManifest();
}

/* Lecture PUBLIQUE, en cache et purgée à chaque sauvegarde de l'admin.
   Les pages publiques sont statiques et refaites au plus toutes les cinq
   minutes. Si le stockage ne répond pas à ce moment-là, l'erreur remonte : Next
   garde la dernière page réussie et réessaie plus tard. Ne jamais l'attraper ici
   pour rendre une page vide : elle remplacerait la bonne. */
export const MANIFEST_TAG = "hub-manifest";

export const getManifestCached = unstable_cache(readManifest, ["hub-manifest-2"], {
  tags: [MANIFEST_TAG],
  revalidate: 300,
});

/* Le contenu d'un module, à l'adresse que son envoi lui a donnée. */
export async function readModule(doc) {
  const res = await fetch(doc.blobUrl, FOREVER);
  if (!res.ok) throw new Error(`module illisible : ${doc.slug} (${res.status})`);
  return res.text();
}

export async function saveManifest(manifest) {
  const path = `${MANIFEST_PREFIX}${Date.now()}.json`;
  await put(path, JSON.stringify(manifest), {
    access: "public",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
  });
  // Purge du cache de lecture publique : sans ça, une modification admin
  // resterait invisible jusqu'à l'expiration du revalidate. Placé ici
  // plutôt que chez les trois appelants — un oubli côté appelant se
  // traduirait par une page publique figée, sans erreur visible.
  try {
    revalidateTag(MANIFEST_TAG);
  } catch {
    // Hors contexte de requête (revalidateTag exige un Route Handler ou
    // une Server Action) : le revalidate ci-dessus prend le relais.
  }
  // Nettoyage best-effort des versions antérieures
  try {
    const { blobs } = await list({ prefix: MANIFEST_PREFIX, limit: 100 });
    const old = blobs.filter((b) => b.pathname !== path);
    if (old.length) await del(old.map((b) => b.url));
  } catch {
    // pas grave, nettoyé au prochain save
  }
}

export async function saveHtmlFile(slug, content) {
  const blob = await put(`library/docs/${slug}.html`, content, {
    access: "public",
    contentType: "text/html; charset=utf-8",
    addRandomSuffix: true,
  });
  return { blobUrl: blob.url, blobPath: blob.pathname };
}

export async function deleteHtmlFile(blobUrl) {
  try {
    await del(blobUrl);
  } catch {
    // déjà supprimé — on ignore
  }
}

export function slugify(name) {
  return (
    name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\.html?$/i, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "doc"
  );
}
