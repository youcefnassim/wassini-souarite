/**
 * Unified data store.
 *
 * Storage backends (selected automatically):
 *  1. Upstash Redis / Vercel KV REST API (recommended for Vercel production)
 *     Requires UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN
 *     or KV_REST_API_URL + KV_REST_API_TOKEN.
 *  2. Local JSON files in `<project>/data/` when running locally.
 *  3. Ephemeral `/tmp/americanadz-data` fallback if deployed on Vercel
 *     before Redis/KV is connected (prevents read-only `/var/task` crashes).
 */

import { promises as fs } from "fs";
import os from "os";
import path from "path";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { kvGet, kvSet, isRedisConfigured } from "./kv";
import { VideoItem, VideoCategory } from "../types";

export type StorageMode = "redis" | "local-fs" | "ephemeral-tmp";

export function getStorageMode(): StorageMode {
  if (isRedisConfigured()) return "redis";
  if (process.env.VERCEL) return "ephemeral-tmp";
  return "local-fs";
}

function getLocalDataDir(): string {
  if (process.env.VERCEL) {
    return path.join(os.tmpdir(), "americanadz-data");
  }
  return path.join(process.cwd(), "data");
}

const KV_DOCS = "americanadz:documents";
const KV_ADMIN = "americanadz:admin";

function docsFilePath() {
  return path.join(getLocalDataDir(), "documents.json");
}

function adminFilePath() {
  return path.join(getLocalDataDir(), "admin.json");
}

async function fsGet<T>(file: string): Promise<T | null> {
  try {
    const raw = await fs.readFile(file, "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

async function fsSet(file: string, value: unknown, mode?: number): Promise<void> {
  const dir = path.dirname(file);
  await fs.mkdir(dir, { recursive: true });
  const tmpFile = `${file}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(
    tmpFile,
    JSON.stringify(value, null, 2),
    mode ? { encoding: "utf-8", mode } : "utf-8"
  );
  await fs.rename(tmpFile, file);
}

// In-process write mutex for local JSON files (Redis SET is atomic per request)
let writeQueue: Promise<unknown> = Promise.resolve();
function serialized<T>(task: () => Promise<T>): Promise<T> {
  if (isRedisConfigured()) return task();
  const next = writeQueue.then(task, task);
  writeQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

interface AdminRecord {
  username: string;
  passwordHash: string;
  updatedAt: string;
  source?: "default" | "env" | "custom";
  envFingerprint?: string;
}

// ═════════════════════════════════════════════════════════════════════════════
// Documents
// ═════════════════════════════════════════════════════════════════════════════

export async function getDocuments(): Promise<VideoItem[]> {
  if (isRedisConfigured()) {
    try {
      const data = await kvGet<VideoItem[]>(KV_DOCS);
      return Array.isArray(data) ? data : [];
    } catch (err) {
      console.error("Failed to read documents from Redis/KV:", err);
      return [];
    }
  }

  const data = await fsGet<VideoItem[]>(docsFilePath());
  return Array.isArray(data) ? data : [];
}

async function saveDocuments(items: VideoItem[]): Promise<void> {
  if (isRedisConfigured()) {
    await kvSet(KV_DOCS, items);
    return;
  }
  await fsSet(docsFilePath(), items);
}

export interface DocumentInput {
  title: string;
  duration: string;
  category: VideoCategory;
  thumbnailUrl: string;
  videoUrl: string;
  platform: "YouTube" | "Vimeo" | "Facebook" | "HTML5";
  views: string;
  date: string;
  description: string;
  isFeatured?: boolean;
  badge?: "Most Watched" | "Trending" | "Editor's Pick";
}

export async function createDocument(input: DocumentInput): Promise<VideoItem> {
  return serialized(async () => {
    const docs = await getDocuments();
    const newDoc: VideoItem = {
      id: `doc-${crypto.randomUUID()}`,
      title: input.title,
      duration: input.duration,
      category: input.category,
      thumbnailUrl: input.thumbnailUrl,
      videoUrl: input.videoUrl,
      platform: input.platform,
      views: input.views,
      date: input.date,
      description: input.description,
      isFeatured: Boolean(input.isFeatured),
      badge: input.badge,
    };
    docs.unshift(newDoc);
    await saveDocuments(docs);
    return newDoc;
  });
}

export async function updateDocument(
  id: string,
  input: DocumentInput
): Promise<VideoItem | null> {
  return serialized(async () => {
    const docs = await getDocuments();
    const idx = docs.findIndex((d) => d.id === id);
    if (idx === -1) return null;

    const updated: VideoItem = {
      ...docs[idx],
      title: input.title,
      duration: input.duration,
      category: input.category,
      thumbnailUrl: input.thumbnailUrl,
      videoUrl: input.videoUrl,
      platform: input.platform,
      views: input.views,
      date: input.date,
      description: input.description,
      isFeatured: Boolean(input.isFeatured),
      badge: input.badge,
    };
    docs[idx] = updated;
    await saveDocuments(docs);
    return updated;
  });
}

export async function deleteDocument(id: string): Promise<boolean> {
  return serialized(async () => {
    const docs = await getDocuments();
    const filtered = docs.filter((d) => d.id !== id);
    if (filtered.length === docs.length) return false;
    await saveDocuments(filtered);
    return true;
  });
}

// ═════════════════════════════════════════════════════════════════════════════
// Admin credentials
// ═════════════════════════════════════════════════════════════════════════════

function computeEnvFingerprint(username: string, password: string): string {
  return crypto
    .createHash("sha256")
    .update(`${username}\0${password}`)
    .digest("hex");
}

async function getOrCreateAdminRecord(): Promise<AdminRecord> {
  const hasEnvOverrides = Boolean(
    process.env.ADMIN_USERNAME?.trim() || process.env.ADMIN_PASSWORD?.trim()
  );
  const envUsername = process.env.ADMIN_USERNAME?.trim() || "admin";
  const envPassword = process.env.ADMIN_PASSWORD?.trim() || "Admin@2026!";
  const envFingerprint = computeEnvFingerprint(envUsername, envPassword);

  let record: AdminRecord | null = null;
  if (isRedisConfigured()) {
    record = await kvGet<AdminRecord>(KV_ADMIN);
  } else {
    record = await fsGet<AdminRecord>(adminFilePath());
  }

  // Respect user-changed passwords unless env wasn't set and never customized.
  // If admin was initialized from defaults/env and env vars changed later, sync automatically.
  if (
    record?.username &&
    record?.passwordHash &&
    (record.source === "custom" || record.envFingerprint === envFingerprint)
  ) {
    return record;
  }

  const passwordHash = await bcrypt.hash(envPassword, 12);
  const newRecord: AdminRecord = {
    username: envUsername,
    passwordHash,
    updatedAt: new Date().toISOString(),
    source: hasEnvOverrides ? "env" : "default",
    envFingerprint,
  };

  try {
    if (isRedisConfigured()) {
      await kvSet(KV_ADMIN, newRecord);
    } else {
      await fsSet(adminFilePath(), newRecord, 0o600);
    }
  } catch (err) {
    // Non-fatal fallback: keep login functional even if disk is unexpectedly read-only
    console.warn("Could not persist initial admin record:", err);
  }

  return newRecord;
}

export async function verifyAdminCredentials(
  username: string,
  password: string
): Promise<boolean> {
  const admin = await getOrCreateAdminRecord();
  const validUser = admin.username === username.trim();
  const validPass = await bcrypt.compare(password, admin.passwordHash);
  return validUser && validPass;
}

export async function changeAdminPassword(
  username: string,
  currentPassword: string,
  newPassword: string
): Promise<{ ok: boolean; error?: string }> {
  return serialized(async () => {
    const admin = await getOrCreateAdminRecord();
    if (admin.username !== username) {
      return { ok: false, error: "Invalid admin account." };
    }
    const matches = await bcrypt.compare(currentPassword, admin.passwordHash);
    if (!matches) {
      return { ok: false, error: "Current password is incorrect." };
    }
    if (newPassword.length < 8) {
      return { ok: false, error: "New password must be at least 8 characters." };
    }

    const updated: AdminRecord = {
      username: admin.username,
      passwordHash: await bcrypt.hash(newPassword, 12),
      updatedAt: new Date().toISOString(),
      source: "custom",
    };

    if (isRedisConfigured()) {
      await kvSet(KV_ADMIN, updated);
    } else {
      await fsSet(adminFilePath(), updated, 0o600);
    }
    return { ok: true };
  });
}
