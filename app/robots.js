import { SITE_URL } from "@/lib/site";

// Tout le monde peut lire, moteurs comme assistants : comme gexdash.app, ce site
// est fait pour être trouvé et cité. Ce qui ne doit pas sortir porte « noindex »
// (next.config.mjs) : un robot doit pouvoir lire la page pour le voir.
export default function robots() {
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/admin", "/api/auth"] }], sitemap: `${SITE_URL}/sitemap.xml` };
}
