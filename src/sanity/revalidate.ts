import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";

export const SANITY_SIGNATURE_HEADER = "sanity-webhook-signature";

export const SANITY_DOCUMENT_TYPES = [
  "warta",
  "agenda",
  "prestasi",
  "galeri",
  "pengaturanPsb",
  "pengumuman",
  "profilPesantren",
] as const;

export type SanityDocumentType = (typeof SANITY_DOCUMENT_TYPES)[number];

export const SANITY_REVALIDATE_TAG_MAP: Record<
  SanityDocumentType,
  readonly string[]
> = {
  warta: ["warta", "sitemap"],
  agenda: ["agenda", "warta"],
  prestasi: ["prestasi"],
  galeri: ["galeri"],
  pengaturanPsb: ["psb"],
  pengumuman: ["pengumuman"],
  profilPesantren: ["profil", "pendidikan", "kontak"],
};

export const revalidatePayloadSchema = z.object({
  _type: z.enum(SANITY_DOCUMENT_TYPES, {
    error: "Tipe dokumen Sanity (_type) tidak dikenali atau kosong.",
  }),
  _id: z.string().trim().min(1).optional(),
  slug: z
    .object({
      current: z.string().trim().min(1).optional(),
    })
    .nullish(),
});

export type RevalidatePayload = z.infer<typeof revalidatePayloadSchema>;

export function parseRevalidatePayload(raw: unknown) {
  return revalidatePayloadSchema.safeParse(raw, { jitless: true });
}

export function getRevalidationTags(payload: RevalidatePayload): string[] {
  const baseTags = SANITY_REVALIDATE_TAG_MAP[payload._type];
  return [...baseTags];
}

const MINIMUM_TIMESTAMP_MS = 1_609_459_200_000;
const SIGNATURE_HEADER_REGEX = /^t=(\d+)[, ]+v1=([^, ]+)$/;

function toBase64Url(buffer: Buffer): string {
  return buffer
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function createSanitySignatureHeader(
  rawBody: string,
  secret: string,
  timestamp: number = Date.now(),
): string {
  const trimmedSecret = secret.trim();
  const digest = createHmac("sha256", trimmedSecret)
    .update(`${timestamp}.${rawBody}`)
    .digest();
  return `t=${timestamp},v1=${toBase64Url(digest)}`;
}

export function verifySanitySignature(
  rawBody: string,
  signatureHeader: string | null | undefined,
  secret: string | null | undefined,
): boolean {
  if (!rawBody || !signatureHeader || !secret?.trim()) {
    return false;
  }

  const match = signatureHeader.trim().match(SIGNATURE_HEADER_REGEX);
  if (!match) {
    return false;
  }

  const timestamp = Number.parseInt(match[1], 10);
  if (Number.isNaN(timestamp) || timestamp < MINIMUM_TIMESTAMP_MS) {
    return false;
  }

  const expectedHeader = createSanitySignatureHeader(
    rawBody,
    secret,
    timestamp,
  );
  const actualBuf = Buffer.from(signatureHeader.trim(), "utf8");
  const expectedBuf = Buffer.from(expectedHeader, "utf8");

  if (actualBuf.length !== expectedBuf.length) {
    return false;
  }

  return timingSafeEqual(actualBuf, expectedBuf);
}
