import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSession } from "../../../lib/auth";
import { createDocument, getDocuments, DocumentInput } from "../../../lib/store";
import { CATEGORIES } from "../../../data/mockData";
import { VideoCategory } from "../../../types";
import { isSafeHttpOrRelativeUrl, normalizeVideoInput } from "../../../lib/youtube";

const VALID_PLATFORMS = ["YouTube", "Vimeo", "Facebook", "HTML5"] as const;
const VALID_BADGES = ["Most Watched", "Trending", "Editor's Pick"] as const;

export function parseDocumentPayload(raw: unknown): {
  data?: DocumentInput;
  error?: string;
} {
  if (!raw || typeof raw !== "object") {
    return { error: "Invalid request body." };
  }
  const body = raw as Record<string, unknown>;

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const duration = typeof body.duration === "string" ? body.duration.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim() : "";
  const rawVideoUrl = typeof body.videoUrl === "string" ? body.videoUrl.trim() : "";
  const rawThumbnailUrl =
    typeof body.thumbnailUrl === "string" ? body.thumbnailUrl.trim() : "";
  const platform =
    typeof body.platform === "string" &&
    (VALID_PLATFORMS as readonly string[]).includes(body.platform)
      ? (body.platform as DocumentInput["platform"])
      : "YouTube";
  const views = typeof body.views === "string" ? body.views.trim() : "";
  const date = typeof body.date === "string" ? body.date.trim() : "";
  const description =
    typeof body.description === "string" ? body.description.trim() : "";
  const isFeatured = Boolean(body.isFeatured);
  const badge =
    typeof body.badge === "string" &&
    (VALID_BADGES as readonly string[]).includes(body.badge)
      ? (body.badge as DocumentInput["badge"])
      : undefined;

  if (!title || title.length > 160) {
    return { error: "Title is required (max 160 characters)." };
  }
  if (!(CATEGORIES as readonly string[]).includes(category)) {
    return { error: "Invalid category." };
  }
  if (!isSafeHttpOrRelativeUrl(rawVideoUrl)) {
    return { error: "Please enter a valid http(s) Video URL." };
  }
  if (rawThumbnailUrl && !isSafeHttpOrRelativeUrl(rawThumbnailUrl)) {
    return { error: "Thumbnail URL must be a valid http(s) or relative path." };
  }

  const normalized = normalizeVideoInput(rawVideoUrl, rawThumbnailUrl, platform);

  return {
    data: {
      title,
      duration: duration || "00:00",
      category: category as VideoCategory,
      thumbnailUrl: normalized.thumbnailUrl,
      videoUrl: normalized.videoUrl,
      platform,
      views: views || "New",
      date: date || new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }),
      description,
      isFeatured,
      badge,
    },
  };
}

export async function GET() {
  const docs = await getDocuments();
  return NextResponse.json(docs);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = parseDocumentPayload(raw);
  if (parsed.error || !parsed.data) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const created = await createDocument(parsed.data);
  revalidatePath("/");
  return NextResponse.json(created, { status: 201 });
}

