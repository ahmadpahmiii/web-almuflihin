const YOUTUBE_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;

const ALLOWED_YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtube-nocookie.com",
]);

export function extractYoutubeId(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) {
    return "";
  }

  if (YOUTUBE_ID_REGEX.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "";
    }

    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    let candidate = "";

    if (host === "youtu.be") {
      candidate = parsed.pathname.split("/").filter(Boolean)[0] ?? "";
    } else if (ALLOWED_YOUTUBE_HOSTS.has(host)) {
      const vParam = parsed.searchParams.get("v");
      if (vParam) {
        candidate = vParam;
      } else {
        const parts = parsed.pathname.split("/").filter(Boolean);
        if (
          parts[0] === "embed" ||
          parts[0] === "shorts" ||
          parts[0] === "live" ||
          parts[0] === "v"
        ) {
          candidate = parts[1] ?? "";
        }
      }
    }

    return YOUTUBE_ID_REGEX.test(candidate) ? candidate : "";
  } catch {
    return "";
  }
}

export function isValidYoutubeId(id: string): boolean {
  return YOUTUBE_ID_REGEX.test(id.trim());
}

export function normalizeYoutubeWatchUrl(input: string): string {
  const id = extractYoutubeId(input);
  return id ? `https://www.youtube.com/watch?v=${id}` : "";
}
