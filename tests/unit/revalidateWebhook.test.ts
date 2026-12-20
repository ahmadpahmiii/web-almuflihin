import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createSanitySignatureHeader,
  getRevalidationTags,
  parseRevalidatePayload,
  SANITY_DOCUMENT_TYPES,
  SANITY_REVALIDATE_TAG_MAP,
  SANITY_SIGNATURE_HEADER,
  verifySanitySignature,
} from "@/sanity/revalidate";

const revalidateTagMock = vi.fn();

vi.mock("next/cache", () => ({
  revalidateTag: (...args: unknown[]) => revalidateTagMock(...args),
}));

import { POST } from "@/app/api/revalidate/route";

const TEST_SECRET = "almuflihin-test-webhook-secret-2026";
const FIXED_TIMESTAMP_MS = 1_767_225_600_000;

function makeSignedRequest(
  rawBody: string,
  signatureOverride?: string | null,
): NextRequest {
  const headers = new Headers({
    "content-type": "application/json",
  });
  if (signatureOverride !== null) {
    headers.set(
      SANITY_SIGNATURE_HEADER,
      signatureOverride ??
        createSanitySignatureHeader(rawBody, TEST_SECRET, FIXED_TIMESTAMP_MS),
    );
  }
  return new NextRequest(
    "https://staging.almuflihin.ponpes.id/api/revalidate",
    {
      method: "POST",
      headers,
      body: rawBody,
    },
  );
}

describe("Sanity webhook signature & payload helpers", () => {
  it("verifies valid HMAC signatures and rejects tampered or malformed ones", () => {
    const rawBody = JSON.stringify({ _type: "warta", _id: "warta-1" });
    const signature = createSanitySignatureHeader(
      rawBody,
      TEST_SECRET,
      FIXED_TIMESTAMP_MS,
    );

    expect(verifySanitySignature(rawBody, signature, TEST_SECRET)).toBe(true);
    expect(
      verifySanitySignature(
        JSON.stringify({ _type: "agenda", _id: "warta-1" }),
        signature,
        TEST_SECRET,
      ),
    ).toBe(false);
    expect(
      verifySanitySignature(rawBody, "t=1767225600000,v1=invalid", TEST_SECRET),
    ).toBe(false);
    expect(verifySanitySignature(rawBody, undefined, TEST_SECRET)).toBe(false);
    expect(verifySanitySignature(rawBody, signature, "")).toBe(false);
    expect(verifySanitySignature(rawBody, signature, undefined)).toBe(false);
    expect(
      verifySanitySignature(
        rawBody,
        createSanitySignatureHeader(rawBody, TEST_SECRET, 1_500_000_000_000),
        TEST_SECRET,
      ),
    ).toBe(false);
  });

  it.each([
    { _type: "warta", expectedTags: ["warta", "sitemap"] },
    { _type: "agenda", expectedTags: ["agenda", "warta"] },
    { _type: "prestasi", expectedTags: ["prestasi"] },
    { _type: "galeri", expectedTags: ["galeri"] },
    { _type: "pengaturanPsb", expectedTags: ["psb"] },
    { _type: "pengumuman", expectedTags: ["pengumuman"] },
    {
      _type: "profilPesantren",
      expectedTags: ["profil", "pendidikan", "kontak"],
    },
  ] as const)(
    "validates payload and maps cache tags for $_type",
    ({ _type, expectedTags }) => {
      const parsed = parseRevalidatePayload({
        _type,
        _id: `doc-${_type}`,
        slug: { current: `slug-${_type}` },
      });

      expect(parsed.success).toBe(true);
      if (parsed.success) {
        expect(getRevalidationTags(parsed.data)).toEqual([...expectedTags]);
        expect(SANITY_REVALIDATE_TAG_MAP[_type]).toEqual(expectedTags);
      }
    },
  );

  it("covers every Sanity document type and rejects invalid payloads", () => {
    expect(SANITY_DOCUMENT_TYPES).toHaveLength(7);

    expect(parseRevalidatePayload({ _type: "warta", slug: null }).success).toBe(
      true,
    );
    expect(parseRevalidatePayload({ _type: "unknownType" }).success).toBe(
      false,
    );
    expect(parseRevalidatePayload({}).success).toBe(false);
    expect(parseRevalidatePayload(null).success).toBe(false);
  });
});

describe("POST /api/revalidate route handler", () => {
  const originalSecret = process.env.SANITY_REVALIDATE_SECRET;

  beforeEach(() => {
    process.env.SANITY_REVALIDATE_SECRET = TEST_SECRET;
    revalidateTagMock.mockReset();
  });

  afterEach(() => {
    if (originalSecret === undefined) {
      delete process.env.SANITY_REVALIDATE_SECRET;
    } else {
      process.env.SANITY_REVALIDATE_SECRET = originalSecret;
    }
  });

  it("returns 503 when SANITY_REVALIDATE_SECRET is not configured", async () => {
    delete process.env.SANITY_REVALIDATE_SECRET;
    const req = makeSignedRequest(JSON.stringify({ _type: "warta" }));
    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(503);
    expect(json.revalidated).toBe(false);
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });

  it("returns 401 when signature header is missing or invalid", async () => {
    const body = JSON.stringify({ _type: "warta" });

    const missingRes = await POST(makeSignedRequest(body, null));
    expect(missingRes.status).toBe(401);

    const invalidRes = await POST(
      makeSignedRequest(body, `t=${FIXED_TIMESTAMP_MS},v1=tampered`),
    );
    expect(invalidRes.status).toBe(401);
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });

  it("returns 400 when JSON is malformed", async () => {
    const badJson = "{not-valid-json";
    const badJsonRes = await POST(makeSignedRequest(badJson));
    expect(badJsonRes.status).toBe(400);
    expect(revalidateTagMock).not.toHaveBeenCalled();
  }, 10_000);

  it("returns 400 when payload _type is invalid", async () => {
    const badPayload = JSON.stringify({ _type: "invalidSchema" });
    const badPayloadRes = await POST(makeSignedRequest(badPayload));
    expect(badPayloadRes.status).toBe(400);
    expect(revalidateTagMock).not.toHaveBeenCalled();
  }, 10_000);

  it("returns 200 and calls revalidateTag for all mapped tags on valid webhook", async () => {
    const payload = JSON.stringify({
      _type: "profilPesantren",
      _id: "profilPesantren",
    });
    const res = await POST(makeSignedRequest(payload));
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.revalidated).toBe(true);
    expect(json.tags).toEqual(["profil", "pendidikan", "kontak"]);
    expect(typeof json.now).toBe("number");
    expect(revalidateTagMock).toHaveBeenCalledTimes(3);
    expect(revalidateTagMock).toHaveBeenNthCalledWith(1, "profil", "max");
    expect(revalidateTagMock).toHaveBeenNthCalledWith(2, "pendidikan", "max");
    expect(revalidateTagMock).toHaveBeenNthCalledWith(3, "kontak", "max");
  }, 10_000);
});
