import { NextResponse } from "next/server";
import { LEARNERS_KEY, redis } from "@/lib/learners";

// « A ouvert au moins une leçon. » Envoyé par la page une fois ouverte pour de bon
// (jamais au survol, jamais pour une page seulement préparée), une fois par appareil.
const BOT = /bot|crawl|spider|slurp|facebookexternalhit|bingpreview|headless|lighthouse|curl|wget|python-requests|axios|node-fetch|monitor|uptime/i;
const YEAR = 60 * 60 * 24 * 400; // ~13 mois (repère CNIL)

export async function POST(req) {
  const res = new NextResponse(null, { status: 204 });
  // `hub_seen` se lit dans la page, qui n'envoie alors plus rien.
  const seen = () => res.cookies.set("hub_seen", "1", { secure: true, sameSite: "lax", path: "/", maxAge: YEAR });
  if (req.cookies.get("hub_seen")) return res;
  // Déjà compté du temps de l'ancien site (cookie illisible par la page).
  if (req.cookies.get("hub_learner")) {
    seen();
    return res;
  }
  const ua = req.headers.get("user-agent") || "";
  const site = req.headers.get("sec-fetch-site");
  if (!redis || !ua || BOT.test(ua) || (site && site !== "same-origin")) return res;
  try {
    await redis.incr(LEARNERS_KEY);
  } catch {
    return res; // pas compté : pas de cookie, il le sera la prochaine fois
  }
  seen();
  return res;
}
