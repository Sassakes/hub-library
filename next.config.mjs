/** @type {import('next').NextConfig} */
const HOST = "thehub\\.gexdash\\.app";

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Le moteur des leçons ne tourne que sur le serveur : gardé hors du paquet.
  experimental: {
    serverComponentsExternalPackages: ["cheerio", "postcss"],
    // Lus sur le disque par lib/og.js : à emporter dans la fonction, Vercel ne le devine pas.
    // Les leçons du dépôt (lib/content.js) servent à toutes les pages : l'accueil en compte les minutes.
    outputFileTracingIncludes: { "/**": ["./content/modules/*.html"], "/og/**": ["./app/fonts/*.woff", "./public/gd-mark.png", "./public/films/*-og.jpg", "./public/films/desk/*-og-*.jpg", "./public/desk/atlas/og-*.jpg"] },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
      // Un film refait garde son nom : un jour de cache, puis on revérifie.
      { source: "/films/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
      // Ailleurs que sur le vrai domaine (aperçus Vercel, poste local) : jamais indexé.
      { source: "/:path*", missing: [{ type: "host", value: HOST }], headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      // Le module brut est la même leçon, sans adresse par langue : une seule doit sortir.
      { source: "/api/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;
