import { NextRequest, NextResponse } from "next/server";
import { setAdminSession } from "../../../../lib/auth";
import { verifyAdminCredentials } from "../../../../lib/store";

// Simple in-memory rate limiter (5 failed attempts per 15 minutes per IP)
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const failedAttempts = new Map<string, { count: number; resetAt: number }>();

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip") || "local";
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const now = Date.now();
  const entry = failedAttempts.get(ip);

  if (entry && now < entry.resetAt && entry.count >= MAX_ATTEMPTS) {
    const retryAfterSec = Math.ceil((entry.resetAt - now) / 1000);
    return NextResponse.json(
      { error: `Too many failed attempts. Try again in ${retryAfterSec}s.` },
      { status: 429, headers: { "Retry-After": String(retryAfterSec) } }
    );
  }

  let body: { username?: unknown; password?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const username = typeof body.username === "string" ? body.username.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!username || !password) {
    return NextResponse.json(
      { error: "Username and password are required." },
      { status: 400 }
    );
  }

  const valid = await verifyAdminCredentials(username, password);
  if (!valid) {
    const current = entry && now < entry.resetAt
      ? { count: entry.count + 1, resetAt: entry.resetAt }
      : { count: 1, resetAt: now + WINDOW_MS };
    failedAttempts.set(ip, current);

    return NextResponse.json(
      { error: "Invalid username or password." },
      { status: 401 }
    );
  }

  failedAttempts.delete(ip);
  await setAdminSession(username);
  return NextResponse.json({ ok: true });
}

