/**
 * Unified data store.
 *
 * Storage backends (selected automatically):
 *  1. Upstash Redis / Vercel KV REST API (recommended for Vercel production)
 *  2. Local JSON files in `<project>/data/` when running locally
 *  3. Ephemeral `/tmp/americanadz-data` fallback on Vercel without Redis/KV
 */

import { promises as fs } from "fs";
import os from "os";
import path from "path";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { kvGet, kvSet, isRedisConfigured } from "./kv";
import { SPEECHES_DATA } from "../data/mockData";
import { VideoItem, VideoCategory, SpeechItem, ContactMessage } from "../types";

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

const KEYS = {
  documents: { kv: "americanadz:documents", file: "documents.json" },
  speeches: { kv: "americanadz:speeches", file: "speeches.json" },
  messages: { kv: "americanadz:messages", file: "messages.json" },
  admin: { kv: "americanadz:admin", file: "admin.json" },
} as const;

type StoreKey = keyof typeof KEYS;

function localFilePath(file: string): string {
  return path.join(getLocalDataDir(), file);
}

async function fsGet<T>(file: string): Promise<T | null> {
  try {
    const raw = await fs.readFile(localFilePath(file), "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

async function fsSet(file: string, value: unknown, mode?: number): Promise<void> {
  const target = localFilePath(file);
  await fs.mkdir(path.dirname(target), { recursive: true });
  const tmpFile = `${target}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(
    tmpFile,
    JSON.stringify(value, null, 2),
    mode ? { encoding: "utf-8", mode } : "utf-8"
  );
  await fs.rename(tmpFile, target);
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

async function readStore<T>(key: StoreKey): Promise<T | null> {
  const target = KEYS[key];
  if (isRedisConfigured()) {
    try {
      return await kvGet<T>(target.kv);
    } catch (err) {
      console.error(`Failed to read ${key} from Redis/KV:`, err);
      return null;
    }
  }
  return fsGet<T>(target.file);
}

async function writeStore(key: StoreKey, value: unknown, mode?: number): Promise<void> {
  const target = KEYS[key];
  if (isRedisConfigured()) {
    await kvSet(target.kv, value);
    return;
  }
  await fsSet(target.file, value, mode);
}

async function readCollection<T>(key: StoreKey, fallback: T[] = []): Promise<T[]> {
  const data = await readStore<T[]>(key);
  if (data === null) return fallback;
  return Array.isArray(data) ? data : fallback;
}

// ═════════════════════════════════════════════════════════════════════════════
// Documents
// ═════════════════════════════════════════════════════════════════════════════

export async function getDocuments(): Promise<VideoItem[]> {
  return readCollection<VideoItem>("documents", []);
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
    await writeStore("documents", docs);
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
    await writeStore("documents", docs);
    return updated;
  });
}

export async function deleteDocument(id: string): Promise<boolean> {
  return serialized(async () => {
    const docs = await getDocuments();
    const filtered = docs.filter((d) => d.id !== id);
    if (filtered.length === docs.length) return false;
    await writeStore("documents", filtered);
    return true;
  });
}

// ═════════════════════════════════════════════════════════════════════════════
// Speeches
// ═════════════════════════════════════════════════════════════════════════════

export interface SpeechInput {
  title: string;
  event: string;
  date: string;
  location: string;
  thumbnailUrl: string;
  videoUrl: string;
  platform: "YouTube" | "Vimeo" | "Facebook" | "HTML5";
  description: string;
}

export async function getSpeeches(): Promise<SpeechItem[]> {
  return readCollection<SpeechItem>("speeches", SPEECHES_DATA);
}

export async function createSpeech(input: SpeechInput): Promise<SpeechItem> {
  return serialized(async () => {
    const speeches = await getSpeeches();
    const newSpeech: SpeechItem = {
      id: `sp-${crypto.randomUUID()}`,
      ...input,
    };
    const next = [newSpeech, ...speeches];
    await writeStore("speeches", next);
    return newSpeech;
  });
}

export async function updateSpeech(
  id: string,
  input: SpeechInput
): Promise<SpeechItem | null> {
  return serialized(async () => {
    const speeches = await getSpeeches();
    const idx = speeches.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    const updated: SpeechItem = { ...speeches[idx], ...input };
    const next = [...speeches];
    next[idx] = updated;
    await writeStore("speeches", next);
    return updated;
  });
}

export async function deleteSpeech(id: string): Promise<boolean> {
  return serialized(async () => {
    const speeches = await getSpeeches();
    const filtered = speeches.filter((s) => s.id !== id);
    if (filtered.length === speeches.length) return false;
    await writeStore("speeches", filtered);
    return true;
  });
}

// ═════════════════════════════════════════════════════════════════════════════
// Contact Messages
// ═════════════════════════════════════════════════════════════════════════════

export interface MessageInput {
  name: string;
  email: string;
  company: string;
  subject: string;
  message: string;
}

export async function getMessages(): Promise<ContactMessage[]> {
  return readCollection<ContactMessage>("messages", []);
}

export async function createMessage(input: MessageInput): Promise<ContactMessage> {
  return serialized(async () => {
    const messages = await getMessages();
    const newMsg: ContactMessage = {
      id: `msg-${crypto.randomUUID()}`,
      name: input.name,
      email: input.email,
      company: input.company,
      subject: input.subject,
      message: input.message,
      createdAt: new Date().toISOString(),
      read: false,
    };
    messages.unshift(newMsg);
    // Keep up to 500 recent messages to prevent unbounded Redis/file growth
    const trimmed = messages.slice(0, 500);
    await writeStore("messages", trimmed);
    return newMsg;
  });
}

export async function setMessageReadStatus(
  id: string,
  read: boolean
): Promise<ContactMessage | null> {
  return serialized(async () => {
    const messages = await getMessages();
    const idx = messages.findIndex((m) => m.id === id);
    if (idx === -1) return null;
    messages[idx] = { ...messages[idx], read };
    await writeStore("messages", messages);
    return messages[idx];
  });
}

export async function deleteMessage(id: string): Promise<boolean> {
  return serialized(async () => {
    const messages = await getMessages();
    const filtered = messages.filter((m) => m.id !== id);
    if (filtered.length === messages.length) return false;
    await writeStore("messages", filtered);
    return true;
  });
}

// ═════════════════════════════════════════════════════════════════════════════
// Admin credentials
// ═════════════════════════════════════════════════════════════════════════════

interface AdminRecord {
  username: string;
  passwordHash: string;
  updatedAt: string;
  source?: "default" | "env" | "custom";
  envFingerprint?: string;
}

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

  const record = await readStore<AdminRecord>("admin");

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
    await writeStore("admin", newRecord, 0o600);
  } catch (err) {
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

    await writeStore("admin", updated, 0o600);
    return { ok: true };
  });
}
