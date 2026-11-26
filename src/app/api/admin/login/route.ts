import { NextRequest, NextResponse } from "next/server";
import { setAdminSession } from "../../../../lib/auth";
import { verifyAdminCredentials } from "../../../../lib/store";
import { createRateLimiter, getClientIp } from "../../../../lib/rateLimit";

const loginLimiter = createRateLimiter(5, 15 * 60 * 1000);

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = loginLimiter.check(ip);

  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many failed attempts. Try again in ${limit.retryAfterSec}s.` },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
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

  try {
    const valid = await verifyAdminCredentials(username, password);
    if (!valid) {
      loginLimiter.hit(ip);
      return NextResponse.json(
        { error: "Invalid username or password." },
        { status: 401 }
      );
    }

    loginLimiter.reset(ip);
    await setAdminSession(username);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Admin login error:", err);
    return NextResponse.json(
      { error: "Server authentication error. Please try again." },
      { status: 500 }
    );
  }
}
