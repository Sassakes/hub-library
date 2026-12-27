import "@/app/site.css";
import "@/app/lesson.css";
import "@/app/film.css";
import "@/app/figure.css";
import "@/app/desk.css";
import "@/app/home.css";
import { notFound } from "next/navigation";
import { FONTS } from "@/app/fonts";
import { LANGS } from "@/lib/i18n-constants";

// `cover` : la page va jusqu'aux bords d'un téléphone couché ; .wrap tient son texte à
// l'écart de l'encoche.
export const viewport = { themeColor: "#07070a", colorScheme: "dark", viewportFit: "cover" };

// Les quatre langues sont connues ; leurs pages se fabriquent à la première visite
// puis se servent toutes faites (le contenu vient du stockage, pas du dépôt).
export const dynamicParams = true;

/* La page suivante se prépare quand la souris se pose ou que le doigt appuie
   (Chrome, Edge). Ailleurs, la navigation reste ordinaire. */
// Un motif simple par adresse : la norme ignore toute règle à expression régulière.
const ahead = JSON.stringify({
  prerender: [{ where: { and: [{ href_matches: LANGS.flatMap((l) => [`/${l}`, `/${l}/*`]) }, { not: { selector_matches: "[hreflang]" } }] }, eagerness: "moderate" }],
});

export default function SiteLayout({ children, params }) {
  if (!LANGS.includes(params.lang)) notFound();
  return (
    <html lang={params.lang} className={FONTS} suppressHydrationWarning>
      <body>
        {children}
        <script type="speculationrules" dangerouslySetInnerHTML={{ __html: ahead }} />
      </body>
    </html>
  );
}
