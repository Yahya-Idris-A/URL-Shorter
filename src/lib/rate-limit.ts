import { createHmac } from "node:crypto";
import { lt, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { rateLimits } from "@/db/schema";
import { requireEnv } from "./env";

export const RATE_LIMIT = 10;
const WINDOW_MS = 60_000;
const RETENTION_MS = 60 * 60_000;

export type RateLimitResult = {
  allowed: boolean;
  retryAfterSeconds: number;
  isNewWindow: boolean;
};

/** Vercel mengisi header ini sendiri, jadi nilainya tidak bisa dipalsukan klien di sana. */
export function getClientIp(headers: Headers): string {
  return (
    headers.get("x-real-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    "unknown"
  );
}

export async function checkRateLimit(
  ip: string,
  now = Date.now(),
): Promise<RateLimitResult> {
  const key = createHmac("sha256", requireEnv("RATE_LIMIT_SECRET"))
    .update(ip)
    .digest("hex");
  const windowStart = Math.floor(now / WINDOW_MS) * WINDOW_MS;

  const [row] = await getDb()
    .insert(rateLimits)
    .values({ key, windowStart: new Date(windowStart), count: 1 })
    .onConflictDoUpdate({
      target: [rateLimits.key, rateLimits.windowStart],
      set: { count: sql`${rateLimits.count} + 1` },
    })
    .returning({ count: rateLimits.count });

  return {
    allowed: row.count <= RATE_LIMIT,
    retryAfterSeconds: Math.ceil((windowStart + WINDOW_MS - now) / 1000),
    isNewWindow: row.count === 1,
  };
}

export async function deleteOldRateLimits(now = Date.now()): Promise<void> {
  await getDb()
    .delete(rateLimits)
    .where(lt(rateLimits.windowStart, new Date(now - RETENTION_MS)));
}
