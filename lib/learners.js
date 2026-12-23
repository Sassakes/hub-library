// Le compteur « n traders ont déjà ouvert une leçon ». Un appareil compte une
// fois (cookie posé par /api/learn). Sous le seuil, ou Redis absent, lent ou en
// erreur : rien n'est écrit, et la page n'attend jamais.
import { unstable_cache } from "next/cache";
import { Redis } from "@upstash/redis";
import { isRedisConfigured, redisOptions } from "@/lib/redis-config";

export const redis = isRedisConfigured ? new Redis(redisOptions) : null;
export const LEARNERS_KEY = "hub:learners";
const LEARNERS_MIN = 25;

// En cache : la page est statique, et Redis est payant (une lecture par cinq
// minutes au plus, jamais une par visite).
const count = unstable_cache(async () => Number(await redis.get(LEARNERS_KEY)) || 0, ["hub-learners"], { revalidate: 300 });

export async function getLearners() {
  if (!redis) return null;
  try {
    const n = await count();
    return n >= LEARNERS_MIN ? n : null;
  } catch {
    return null;
  }
}
