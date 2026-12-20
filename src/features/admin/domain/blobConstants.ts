export const MAX_BLOB_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB

export const BLOB_IMAGE_PREFIX = "almuflihin/images/";
export const BLOB_BROCHURE_PREFIX = "almuflihin/brochures/";

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

export const ALLOWED_PDF_MIME_TYPES = ["application/pdf"] as const;

export type BlobUploadKind = "image" | "pdf";

export function isAllowedImageMime(mime: string): boolean {
  return (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(
    mime.toLowerCase(),
  );
}

export function isAllowedPdfMime(mime: string): boolean {
  return (ALLOWED_PDF_MIME_TYPES as readonly string[]).includes(
    mime.toLowerCase(),
  );
}

export function sanitizeBlobFilename(
  filename: string,
  kind: BlobUploadKind,
): string {
  const trimmed = filename.trim().toLowerCase();
  const dotIndex = trimmed.lastIndexOf(".");
  const rawBase = dotIndex > 0 ? trimmed.slice(0, dotIndex) : trimmed;
  const rawExt = dotIndex > 0 ? trimmed.slice(dotIndex + 1) : "";

  const safeBase =
    rawBase
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 64) || "berkas";

  if (kind === "pdf") {
    return `${safeBase}.pdf`;
  }

  const allowedExt = new Set(["jpg", "jpeg", "png", "webp", "avif"]);
  const safeExt = allowedExt.has(rawExt) ? rawExt : "jpg";
  return `${safeBase}.${safeExt}`;
}

export function buildBlobPathname(
  filename: string,
  kind: BlobUploadKind,
): string {
  const safeName = sanitizeBlobFilename(filename, kind);
  const prefix = kind === "pdf" ? BLOB_BROCHURE_PREFIX : BLOB_IMAGE_PREFIX;
  return `${prefix}${safeName}`;
}

export function isValidBlobPathnameForKind(
  pathname: string,
  kind: BlobUploadKind,
): boolean {
  if (!pathname || pathname.includes("..") || pathname.includes("\\")) {
    return false;
  }
  const expectedPrefix =
    kind === "pdf" ? BLOB_BROCHURE_PREFIX : BLOB_IMAGE_PREFIX;
  return (
    pathname.startsWith(expectedPrefix) &&
    pathname.length > expectedPrefix.length
  );
}
