import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import { cookies, headers } from "next/headers";
import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import { kvGet, kvSet, isRedisConfigured } from "./kv";

const KV_JWT_SECRET = "americanadz:jwt_secret";

let cachedKey: Uint8Array | null = null;

export function isJwtSecretConfigured(): boolean {
  return Boolean(process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16);
}

function getLocalSecretFilePath(): string {
  return path.join(process.cwd(), "data", ".jwt-secret");
}

async function getSigningKey(): Promise<Uint8Array> {
  if (cachedKey) return cachedKey;

  const envSecret = process.env.JWT_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    cachedKey = new TextEncoder().encode(envSecret);
    return cachedKey;
  }

  // If Redis/KV is connected on Vercel, persist & share one cryptographic secret across instances
  if (isRedisConfigured()) {
    try {
      const existing = await kvGet<string>(KV_JWT_SECRET);
      if (typeof existing === "string" && existing.trim().length >= 32) {
        cachedKey = new TextEncoder().encode(existing.trim());
        return cachedKey;
      }
      const generated =
        process.env.INTERNAL_BUILD_JWT_SECRET?.trim() ||
        crypto.randomBytes(48).toString("hex");
      await kvSet(KV_JWT_SECRET, generated);
      cachedKey = new TextEncoder().encode(generated);
      return cachedKey;
    } catch (err) {
      console.warn("Failed to read/persist JWT secret in Redis/KV:", err);
    }
  }

  // In Vercel serverless without Redis/KV, every function + proxy.ts MUST share the
  // exact same key — never use per-container random keys in /tmp or login will bounce.
  const buildFallback = process.env.INTERNAL_BUILD_JWT_SECRET?.trim();
  if (process.env.VERCEL && buildFallback && buildFallback.length >= 32) {
    cachedKey = new TextEncoder().encode(buildFallback);
    return cachedKey;
  }

  // Local dev: persist in data/.jwt-secret so sessions survive dev server reloads
  const secretFile = getLocalSecretFilePath();
  try {
    const existing = await fs.readFile(secretFile, "utf-8");
    if (existing.trim().length >= 32) {
      cachedKey = new TextEncoder().encode(existing.trim());
      return cachedKey;
    }
  } catch {
    // Secret file doesn't exist yet
  }

  const generated = buildFallback && buildFallback.length >= 32
    ? buildFallback
    : crypto.randomBytes(48).toString("hex");
  try {
    await fs.mkdir(path.dirname(secretFile), { recursive: true });
    await fs.writeFile(secretFile, generated, { mode: 0o600 });
  } catch (err) {
    console.warn("Could not write local JWT secret file:", err);
  }
  cachedKey = new TextEncoder().encode(generated);
  return cachedKey;
}

export interface AdminSessionPayload extends JWTPayload {
  username: string;
  expires: string;
}

export async function encrypt(payload: AdminSessionPayload): Promise<string> {
  const key = await getSigningKey();
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(key);
}

export async function decrypt(input: string): Promise<AdminSessionPayload> {
  const key = await getSigningKey();
  const { payload } = await jwtVerify<AdminSessionPayload>(input, key, {
    algorithms: ["HS256"],
  });
  return payload;
}

async function isSecureRequest(): Promise<boolean> {
  try {
    const headerStore = await headers();
    const forwardedProto = headerStore.get("x-forwarded-proto");
    if (forwardedProto) {
      return forwardedProto.split(",")[0].trim().toLowerCase() === "https";
    }
  } catch {
    // Fallback below
  }
  return Boolean(process.env.VERCEL);
}

export async function setAdminSession(username: string) {
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h
  const session = await encrypt({ username, expires: expires.toISOString() });
  const secure = await isSecureRequest();

  const cookieStore = await cookies();
  cookieStore.set("session", session, {
    expires,
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
  });
}

export async function logout() {
  const secure = await isSecureRequest();
  const cookieStore = await cookies();
  cookieStore.set("session", "", {
    expires: new Date(0),
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
  });
}

export async function getSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const session = cookieStore.get("session")?.value;
  if (!session) return null;
  try {
    return await decrypt(session);
  } catch {
    return null;
  }
}
