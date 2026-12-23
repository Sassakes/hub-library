/** @type {import('next').NextConfig} */
const HOST = "thehub\\.gexdash\\.app";

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Le moteur des leçons ne tourne que sur le serveur : gardé hors du paquet.
  experimental: {
    serverComponentsExternalPackages: ["cheerio", "postcss"],
    // Lus sur le disque par lib/og.js : à emporter dans la fonction, Vercel ne le devine pas.
    outputFileTracingIncludes: { "/og/**": ["./app/fonts/*.woff", "./public/gd-mark.png"] },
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
      // Ailleurs que sur le vrai domaine (aperçus Vercel, poste local) : jamais indexé.
      { source: "/:path*", missing: [{ type: "host", value: HOST }], headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      // Le module brut est la même leçon, sans adresse par langue : une seule doit sortir.
      { source: "/api/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;
