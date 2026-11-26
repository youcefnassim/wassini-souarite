export function isSafeHttpOrRelativeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function extractYouTubeId(url: string): string | null {
  try {
    const parsed = new URL(url.trim());
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{6,20}$/.test(id) ? id : null;
    }

    if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      const v = parsed.searchParams.get("v");
      if (v && /^[a-zA-Z0-9_-]{6,20}$/.test(v)) return v;

      const parts = parsed.pathname.split("/").filter(Boolean);
      if (parts[0] === "embed" || parts[0] === "shorts" || parts[0] === "live") {
        const id = parts[1];
        return id && /^[a-zA-Z0-9_-]{6,20}$/.test(id) ? id : null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function normalizeVideoInput(
  rawVideoUrl: string,
  rawThumbnailUrl: string,
  platform: "YouTube" | "Vimeo" | "Facebook" | "HTML5"
): { videoUrl: string; thumbnailUrl: string } {
  const trimmedVideo = rawVideoUrl.trim();
  const trimmedThumb = rawThumbnailUrl.trim();

  if (platform === "YouTube") {
    const ytId = extractYouTubeId(trimmedVideo);
    if (ytId) {
      return {
        videoUrl: `https://www.youtube.com/embed/${ytId}`,
        thumbnailUrl: trimmedThumb || `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
      };
    }
  }

  return {
    videoUrl: trimmedVideo,
    thumbnailUrl: trimmedThumb || "/background.jpg",
  };
}

export function isOptimizableImageSrc(src: string): boolean {
  if (src.startsWith("/")) return true;
  try {
    const host = new URL(src).hostname.toLowerCase();
    return (
      host === "images.unsplash.com" ||
      host === "i.ytimg.com" ||
      host === "img.youtube.com"
    );
  } catch {
    return false;
  }
}

