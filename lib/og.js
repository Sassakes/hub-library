import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

// L'image de partage, dessinée à la demande dans la même encre que le site.
export const OG_SIZE = { width: 1200, height: 630 };
const asset = (p) => readFile(path.join(process.cwd(), p));

export async function ogImage({ kicker, title, text, film }) {
  const [w4, w5, mark, still] = await Promise.all([
    asset("app/fonts/og-400.woff"),
    asset("app/fonts/og-500.woff"),
    asset("public/gd-mark.png"),
    // une image du film de la leçon, à droite ; sans film, le texte prend la largeur
    film ? asset(`public${film}.jpg`).catch(() => null) : null,
  ]);
  // la police réduite n'a ni le trait d'union insécable ni la jointure invisible
  const plain = (x) => x.replace(/\u2011/g, "-").replace(/\u2060/g, "");
  const lines = plain(title).split("\n");
  const size = still ? (lines.length > 1 ? 60 : title.length > 24 ? 54 : 66) : title.length > 40 ? 68 : 82;
  const ink = still ? "#020203" : "#07070a";
  const back = still ? {} : { backgroundImage: "radial-gradient(circle at 92% -12%, rgba(110,120,236,0.42), rgba(72,82,196,0.12) 34%, rgba(7,7,10,0) 58%)" };
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: ink, ...back, color: "#f4f4f5", fontFamily: "Inter" }}>
        {still && <img src={`data:image/jpeg;base64,${still.toString("base64")}`} width={1080} height={608} style={{ position: "absolute", left: 350, top: 14 }} />}
        {still && <div style={{ position: "absolute", left: 0, top: 0, width: 1200, height: 630, display: "flex", backgroundImage: "linear-gradient(90deg, rgba(2,2,3,1) 0%, rgba(2,2,3,1) 36%, rgba(2,2,3,0.9) 45%, rgba(2,2,3,0.5) 54%, rgba(2,2,3,0) 66%)" }} />}
        <div style={{ width: still ? 640 : 1200, height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "58px 0 58px 64px" }}>
          <div style={{ display: "flex", alignItems: "center", fontSize: 30, fontWeight: 500 }}>
            <img src={`data:image/png;base64,${mark.toString("base64")}`} width={54} height={38} style={{ marginRight: 18 }} />
            <span>GexDash</span>
            <span style={{ marginLeft: 12, color: "#9a9aa5" }}>The Hub</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {kicker && <div style={{ display: "flex", fontSize: 25, color: "#9a9aa5", marginBottom: 16, maxWidth: still ? 480 : 1060 }}>{plain(kicker)}</div>}
            <div style={{ display: "flex", flexDirection: "column", fontSize: size, fontWeight: 500, letterSpacing: "-0.04em", lineHeight: 1.08, maxWidth: still ? (lines.length > 1 ? 620 : 540) : 1060 }}>
              {lines.map((l) => (
                <div key={l} style={{ display: "flex", textWrap: "balance" }}>
                  {l}
                </div>
              ))}
            </div>
            <div style={{ display: "flex", fontSize: 26, color: "#c2c2ca", lineHeight: 1.42, marginTop: 22, maxWidth: still ? 470 : 940 }}>{plain(text)}</div>
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: [{ name: "Inter", data: w4, weight: 400 }, { name: "Inter", data: w5, weight: 500 }] }
  );
}
