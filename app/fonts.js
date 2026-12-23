import localFont from "next/font/local";

// Les polices du site central et de gexdash.app, servies d'ici : aucune requête
// vers un tiers. Une de lecture, une à chasse fixe pour les chiffres et les figures.
const sans = localFont({ src: "./fonts/inter.woff2", weight: "100 900", variable: "--font-sans", display: "swap", fallback: ["system-ui", "Segoe UI", "sans-serif"] });
const mono = localFont({
  src: [
    { path: "./fonts/mono-400.woff2", weight: "400" },
    { path: "./fonts/mono-500.woff2", weight: "500" },
  ],
  variable: "--font-mono",
  display: "swap",
  fallback: ["ui-monospace", "Menlo", "monospace"],
});
export const FONTS = `${sans.variable} ${mono.variable}`;
