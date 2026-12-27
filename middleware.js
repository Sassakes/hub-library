import { NextResponse } from "next/server";
import { LANG_COOKIE, LANGS, resolveLang } from "@/lib/i18n-constants";
import { TRACKS, pathOf, slugOf } from "@/lib/curriculum";

// Le middleware ne fait qu'aiguiller vers la bonne adresse. Aucun appel réseau :
// le compteur vit dans /api/learn, les pages sont servies toutes faites.
export function middleware(req) {
  const { pathname, searchParams } = req.nextUrl;
  const parts = pathname.split("/").filter(Boolean);
  const go = (to, status) => {
    const res = NextResponse.redirect(new URL(to, req.url), status);
    // La réponse dépend du visiteur : jamais gardée pour un autre.
    res.headers.set("Cache-Control", "private, no-store");
    res.headers.set("Vary", "Accept-Language, Cookie");
    return res;
  };

  if (LANGS.includes(parts[0])) {
    // /fr/01-les-greeks (le nom du fichier) → /fr/option-greeks
    const own = parts[1] && pathOf(parts[1]);
    if (parts.length === 2 && own !== parts[1]) return go(`/${parts[0]}/${own}`, 308);
    // /fr/tracks, sans dire lequel : la liste est sur l'accueil.
    if (parts.length === 2 && parts[1] === "tracks") return go(`/${parts[0]}#lessons`, 307);
    return NextResponse.next();
  }

  const lang = resolveLang(req.cookies.get(LANG_COOKIE)?.value, req.headers.get("accept-language"));

  // Les adresses d'avant : /view/<slug> et /?cat=<id>.
  if (parts[0] === "view") return go(`/${lang}${parts[1] ? `/${pathOf(parts[1])}` : ""}`, 307);
  if (!parts.length) {
    const cat = searchParams.get("cat");
    return go(`/${lang}${cat && TRACKS[cat] ? `/tracks/${TRACKS[cat].key}` : ""}`, 307);
  }
  // Une adresse sans langue (/order-flow) : la même, dans la bonne.
  return go(`/${lang}/${parts.map((p) => (parts.length === 1 ? pathOf(slugOf(p)) : p)).join("/")}`, 307);
}

// Tout, sauf l'admin, les routes, les fichiers de Next et ceux de /public.
export const config = { matcher: ["/((?!admin|api|og/|_next|.*\\.[a-z0-9]+$).*)"] };
