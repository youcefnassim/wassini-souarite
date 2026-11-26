import { CATEGORIES } from "../data/mockData";
import type { DocumentInput, SpeechInput } from "./store";
import { isSafeHttpOrRelativeUrl, normalizeVideoInput } from "./youtube";
import type { VideoCategory } from "../types";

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
      date:
        date ||
        new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }),
      description,
      isFeatured,
      badge,
    },
  };
}

export function parseSpeechPayload(raw: unknown): {
  data?: SpeechInput;
  error?: string;
} {
  if (!raw || typeof raw !== "object") {
    return { error: "Invalid request body." };
  }
  const body = raw as Record<string, unknown>;

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const event = typeof body.event === "string" ? body.event.trim() : "";
  const date = typeof body.date === "string" ? body.date.trim() : "";
  const location = typeof body.location === "string" ? body.location.trim() : "";
  const rawVideoUrl = typeof body.videoUrl === "string" ? body.videoUrl.trim() : "";
  const rawThumbnailUrl =
    typeof body.thumbnailUrl === "string" ? body.thumbnailUrl.trim() : "";
  const platform =
    typeof body.platform === "string" &&
    (VALID_PLATFORMS as readonly string[]).includes(body.platform)
      ? (body.platform as SpeechInput["platform"])
      : "YouTube";
  const description =
    typeof body.description === "string" ? body.description.trim() : "";

  if (!title || title.length > 180) {
    return { error: "Title is required (max 180 characters)." };
  }
  if (!event || event.length > 140) {
    return { error: "Event name is required (max 140 characters)." };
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
      event,
      date:
        date ||
        new Date().toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        }),
      location: location || "United States",
      thumbnailUrl: normalized.thumbnailUrl,
      videoUrl: normalized.videoUrl,
      platform,
      description,
    },
  };
}

