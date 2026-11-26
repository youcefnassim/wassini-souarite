/**
 * Lightweight zero-dependency REST client for Upstash Redis / Vercel KV.
 *
 * Works automatically with either:
 *   - Vercel Marketplace Upstash Redis: UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN
 *   - Legacy Vercel KV:                 KV_REST_API_URL + KV_REST_API_TOKEN
 */

const REDIS_URL = (
  process.env.KV_REST_API_URL ||
  process.env.UPSTASH_REDIS_REST_URL ||
  ""
)
  .trim()
  .replace(/\/+$/, "");

const REDIS_TOKEN = (
  process.env.KV_REST_API_TOKEN ||
  process.env.UPSTASH_REDIS_REST_TOKEN ||
  ""
).trim();

export function isRedisConfigured(): boolean {
  return Boolean(REDIS_URL && REDIS_TOKEN);
}

async function redisCommand<T>(command: unknown[]): Promise<T> {
  const res = await fetch(REDIS_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${REDIS_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Redis REST error (${res.status}): ${body.slice(0, 200)}`);
  }

  const payload = (await res.json()) as { result?: T; error?: string };
  if (payload.error) {
    throw new Error(`Redis command error: ${payload.error}`);
  }
  return payload.result as T;
}

export async function kvGet<T>(key: string): Promise<T | null> {
  if (!isRedisConfigured()) return null;
  const raw = await redisCommand<unknown>(["GET", key]);
  if (raw === null || raw === undefined) return null;
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw) as T;
    } catch {
      return raw as unknown as T;
    }
  }
  return raw as T;
}

export async function kvSet(key: string, value: unknown): Promise<void> {
  if (!isRedisConfigured()) {
    throw new Error("Redis/KV is not configured.");
  }
  await redisCommand(["SET", key, JSON.stringify(value)]);
}

