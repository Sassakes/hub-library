import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

// L'image de partage, dessinée à la demande dans la même encre que le site.
export const OG_SIZE = { width: 1200, height: 630 };
const asset = (p) => readFile(path.join(process.cwd(), p));

export async function ogImage({ kicker, title, text }) {
  const [w4, w5, mark] = await Promise.all([asset("app/fonts/og-400.woff"), asset("app/fonts/og-500.woff"), asset("public/gd-mark.png")]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 72px", background: "#07070a", backgroundImage: "radial-gradient(circle at 92% -12%, rgba(110,120,236,0.42), rgba(72,82,196,0.12) 34%, rgba(7,7,10,0) 58%)", color: "#f4f4f5", fontFamily: "Inter" }}>
        <div style={{ display: "flex", alignItems: "center", fontSize: 30, fontWeight: 500 }}>
          <img src={`data:image/png;base64,${mark.toString("base64")}`} width={54} height={38} style={{ marginRight: 18 }} />
          <span>GexDash</span>
          <span style={{ marginLeft: 12, color: "#9a9aa5" }}>The Hub</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 28, color: "#9a9aa5", marginBottom: 18 }}>{kicker}</div>
          <div style={{ display: "flex", fontSize: title.length > 40 ? 68 : 82, fontWeight: 500, letterSpacing: "-0.04em", lineHeight: 1.05 }}>{title}</div>
          <div style={{ display: "flex", fontSize: 30, color: "#b9b9c2", lineHeight: 1.4, marginTop: 26, maxWidth: 940 }}>{text}</div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: [{ name: "Inter", data: w4, weight: 400 }, { name: "Inter", data: w5, weight: 500 }] }
  );
}
