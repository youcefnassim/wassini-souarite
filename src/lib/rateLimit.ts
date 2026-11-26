import type { NextRequest } from "next/server";

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip") || "local";
}

interface Bucket {
  count: number;
  resetAt: number;
}

export function createRateLimiter(maxRequests: number, windowMs: number) {
  const store = new Map<string, Bucket>();

  return {
    check(key: string): { allowed: boolean; retryAfterSec: number } {
      const now = Date.now();
      const entry = store.get(key);
      if (entry && now < entry.resetAt && entry.count >= maxRequests) {
        return {
          allowed: false,
          retryAfterSec: Math.ceil((entry.resetAt - now) / 1000),
        };
      }
      return { allowed: true, retryAfterSec: 0 };
    },
    hit(key: string): void {
      const now = Date.now();
      const entry = store.get(key);
      if (entry && now < entry.resetAt) {
        store.set(key, { count: entry.count + 1, resetAt: entry.resetAt });
      } else {
        store.set(key, { count: 1, resetAt: now + windowMs });
      }
    },
    reset(key: string): void {
      store.delete(key);
    },
  };
}

