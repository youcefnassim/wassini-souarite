import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import { cookies } from "next/headers";
import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

const DATA_DIR = path.join(process.cwd(), "data");
const SECRET_FILE = path.join(DATA_DIR, ".jwt-secret");

let cachedKey: Uint8Array | null = null;

async function getSigningKey(): Promise<Uint8Array> {
  if (cachedKey) return cachedKey;

  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 16) {
    cachedKey = new TextEncoder().encode(process.env.JWT_SECRET);
    return cachedKey;
  }

  // Generate & persist a local cryptographic secret if JWT_SECRET is not configured
  try {
    const existing = await fs.readFile(SECRET_FILE, "utf-8");
    if (existing.trim().length >= 32) {
      cachedKey = new TextEncoder().encode(existing.trim());
      return cachedKey;
    }
  } catch {
    // Secret file doesn't exist yet
  }

  await fs.mkdir(DATA_DIR, { recursive: true });
  const generated = crypto.randomBytes(48).toString("hex");
  await fs.writeFile(SECRET_FILE, generated, { mode: 0o600 });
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

export async function setAdminSession(username: string) {
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h
  const session = await encrypt({ username, expires: expires.toISOString() });

  const cookieStore = await cookies();
  cookieStore.set("session", session, {
    expires,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.set("session", "", {
    expires: new Date(0),
    httpOnly: true,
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
