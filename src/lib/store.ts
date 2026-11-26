import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { VideoItem, VideoCategory } from "../types";

const DATA_DIR = path.join(process.cwd(), "data");
const DOCUMENTS_FILE = path.join(DATA_DIR, "documents.json");
const ADMIN_FILE = path.join(DATA_DIR, "admin.json");

interface AdminRecord {
  username: string;
  passwordHash: string;
  updatedAt: string;
}

// Simple in-process write mutex to avoid concurrent JSON corruption
let writeQueue: Promise<unknown> = Promise.resolve();
function serialized<T>(task: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(task, task);
  writeQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

export async function getDocuments(): Promise<VideoItem[]> {
  try {
    const raw = await fs.readFile(DOCUMENTS_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as VideoItem[]) : [];
  } catch {
    await ensureDataDir();
    await fs.writeFile(DOCUMENTS_FILE, "[]", "utf-8");
    return [];
  }
}

async function saveDocuments(items: VideoItem[]): Promise<void> {
  await ensureDataDir();
  const tmpFile = `${DOCUMENTS_FILE}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(tmpFile, JSON.stringify(items, null, 2), "utf-8");
  await fs.rename(tmpFile, DOCUMENTS_FILE);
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

async function getOrCreateAdminRecord(): Promise<AdminRecord> {
  try {
    const raw = await fs.readFile(ADMIN_FILE, "utf-8");
    const parsed = JSON.parse(raw) as AdminRecord;
    if (parsed.username && parsed.passwordHash) return parsed;
  } catch {
    // Initialize default admin account on first access
  }

  await ensureDataDir();
  const initialUsername = process.env.ADMIN_USERNAME?.trim() || "admin";
  const initialPassword = process.env.ADMIN_PASSWORD?.trim() || "Admin@2026!";
  const passwordHash = await bcrypt.hash(initialPassword, 12);
  const record: AdminRecord = {
    username: initialUsername,
    passwordHash,
    updatedAt: new Date().toISOString(),
  };
  await fs.writeFile(ADMIN_FILE, JSON.stringify(record, null, 2), { mode: 0o600 });
  return record;
}

export async function verifyAdminCredentials(
  username: string,
  password: string
): Promise<boolean> {
  const admin = await getOrCreateAdminRecord();
  const validUser = admin.username === username.trim();
  // Always run bcrypt.compare to keep timing consistent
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
    };
    await ensureDataDir();
    await fs.writeFile(ADMIN_FILE, JSON.stringify(updated, null, 2), { mode: 0o600 });
    return { ok: true };
  });
}

