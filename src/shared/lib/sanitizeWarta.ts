import sanitizeHtml from "sanitize-html";

const BLOB_HOST_SUFFIX = ".public.blob.vercel-storage.com";
const POSITIVE_INT_REGEX = /^\d+$/;

function hasAsciiControlChars(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) {
      return true;
    }
  }
  return false;
}

export function sanitizeHttpUrl(
  raw: string | null | undefined,
): string | undefined {
  if (typeof raw !== "string" || hasAsciiControlChars(raw)) {
    return undefined;
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return undefined;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function sanitizeHref(
  raw: string | null | undefined,
): string | undefined {
  if (typeof raw !== "string" || hasAsciiControlChars(raw)) {
    return undefined;
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return undefined;
  }
  if (
    trimmed.startsWith("/") &&
    !trimmed.startsWith("//") &&
    !trimmed.startsWith("/\\")
  ) {
    return trimmed;
  }
  return sanitizeHttpUrl(trimmed);
}

export function sanitizeMediaUrl(
  raw: string | null | undefined,
): string | undefined {
  if (typeof raw !== "string" || hasAsciiControlChars(raw)) {
    return undefined;
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return undefined;
  }
  if (
    trimmed.startsWith("/") &&
    !trimmed.startsWith("//") &&
    !trimmed.startsWith("/\\")
  ) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    const hostname = parsed.hostname.toLowerCase();
    if (
      parsed.protocol === "https:" &&
      hostname.endsWith(BLOB_HOST_SUFFIX) &&
      hostname.length > BLOB_HOST_SUFFIX.length
    ) {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

const ALLOWED_WARTA_TAGS = [
  "p",
  "h2",
  "h3",
  "strong",
  "b",
  "em",
  "i",
  "ul",
  "ol",
  "li",
  "blockquote",
  "a",
  "img",
  "br",
  "hr",
];

export function sanitizeWartaHtml(dirtyHtml: string): string {
  if (!dirtyHtml || typeof dirtyHtml !== "string") {
    return "";
  }

  return sanitizeHtml(dirtyHtml, {
    allowedTags: ALLOWED_WARTA_TAGS,
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "width", "height"],
    },
    allowedSchemes: ["http", "https"],
    allowedSchemesByTag: {
      img: ["https"],
    },
    allowProtocolRelative: false,
    disallowedTagsMode: "discard",
    exclusiveFilter: (frame) => {
      if (frame.tag === "img") {
        return !sanitizeMediaUrl(frame.attribs.src);
      }
      if (frame.tag === "a" && !frame.text.trim() && !frame.attribs.href) {
        return true;
      }
      return false;
    },
    transformTags: {
      a: (tagName, attribs) => {
        const safeHref = sanitizeHref(attribs.href);
        if (!safeHref) {
          return {
            tagName: "span",
            attribs: {},
          };
        }
        const isExternal =
          safeHref.startsWith("http://") || safeHref.startsWith("https://");
        const nextAttribs: Record<string, string> = {
          href: safeHref,
        };
        if (isExternal) {
          nextAttribs.target = "_blank";
          nextAttribs.rel = "noopener noreferrer";
        }
        return {
          tagName,
          attribs: nextAttribs,
        };
      },
      img: (tagName, attribs) => {
        const safeSrc = sanitizeMediaUrl(attribs.src);
        if (!safeSrc) {
          return {
            tagName: "span",
            attribs: {},
          };
        }
        const nextAttribs: Record<string, string> = {
          src: safeSrc,
          alt: (attribs.alt ?? "").trim(),
        };
        if (attribs.width && POSITIVE_INT_REGEX.test(attribs.width.trim())) {
          nextAttribs.width = attribs.width.trim();
        }
        if (attribs.height && POSITIVE_INT_REGEX.test(attribs.height.trim())) {
          nextAttribs.height = attribs.height.trim();
        }
        return {
          tagName,
          attribs: nextAttribs,
        };
      },
    },
  }).trim();
}

export function stripHtmlToText(html: string): string {
  if (!html || typeof html !== "string") {
    return "";
  }
  return sanitizeHtml(html, {
    allowedTags: [],
    allowedAttributes: {},
  })
    .replace(/\s+/g, " ")
    .trim();
}

export function hasRenderableWartaContent(html: string): boolean {
  const sanitized = sanitizeWartaHtml(html);
  if (!sanitized) {
    return false;
  }
  if (stripHtmlToText(sanitized).length > 0) {
    return true;
  }
  return /<img\s+[^>]*src=/i.test(sanitized);
}
