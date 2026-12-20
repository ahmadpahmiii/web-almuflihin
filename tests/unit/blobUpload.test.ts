import type { HandleUploadBody } from "@vercel/blob/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_PDF_MIME_TYPES,
  isAllowedImageMime,
  isAllowedPdfMime,
  isValidBlobPathnameForKind,
  MAX_BLOB_UPLOAD_BYTES,
} from "@/features/admin/domain/blobConstants";
import {
  ADMIN_SESSION_COOKIE_NAME,
  createAdminSessionToken,
} from "@/shared/auth/adminAuth";

const cookieGetMock = vi.fn();
const handleUploadMock = vi.fn();

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    get: (name: string) => cookieGetMock(name),
  })),
}));

vi.mock("@vercel/blob/client", () => ({
  handleUpload: (options: unknown) => handleUploadMock(options),
}));

import { POST as uploadPost } from "@/app/api/admin/upload/route";

const ENV_KEYS = [
  "BLOB_READ_WRITE_TOKEN",
  "ADMIN_EMAIL",
  "ADMIN_PASSWORD",
  "ADMIN_SESSION_SECRET",
] as const;

const TEST_ENV = {
  BLOB_READ_WRITE_TOKEN: "vercel_blob_rw_test_token_123",
  ADMIN_EMAIL: "admin@almuflihin.or.id",
  ADMIN_PASSWORD: "SandiRahasiaPondok2026!",
  ADMIN_SESSION_SECRET: "almuflihin-session-secret-minimum-32-chars-2026",
};

let savedEnv: Record<string, string | undefined> = {};

function makeGenerateTokenBody(
  pathname = "almuflihin/images/sampul.webp",
  clientPayload: string | null = JSON.stringify({ kind: "image" }),
): HandleUploadBody {
  return {
    type: "blob.generate-client-token",
    payload: {
      pathname,
      clientPayload,
      multipart: false,
    },
  };
}

describe("blobUpload", () => {
  beforeEach(() => {
    savedEnv = {};
    for (const key of ENV_KEYS) {
      savedEnv[key] = process.env[key];
      process.env[key] = TEST_ENV[key];
    }
    cookieGetMock.mockReset();
    handleUploadMock.mockReset();
  });

  afterEach(() => {
    for (const key of ENV_KEYS) {
      if (savedEnv[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = savedEnv[key];
      }
    }
  });

  it("enforces 8 MB limit, MIME allowlists, and path prefixes in blobConstants", () => {
    expect(MAX_BLOB_UPLOAD_BYTES).toBe(8 * 1024 * 1024);
    expect(isAllowedImageMime("image/webp")).toBe(true);
    expect(isAllowedImageMime("image/svg+xml")).toBe(false);
    expect(isAllowedPdfMime("application/pdf")).toBe(true);
    expect(isAllowedPdfMime("application/zip")).toBe(false);

    expect(
      isValidBlobPathnameForKind("almuflihin/images/foto.jpg", "image"),
    ).toBe(true);
    expect(
      isValidBlobPathnameForKind("almuflihin/images/../foto.jpg", "image"),
    ).toBe(false);
    expect(
      isValidBlobPathnameForKind("almuflihin/brochures/brosur.pdf", "pdf"),
    ).toBe(true);
    expect(
      isValidBlobPathnameForKind("almuflihin/images/brosur.pdf", "pdf"),
    ).toBe(false);
  });

  it("returns 503 when BLOB_READ_WRITE_TOKEN is unset", async () => {
    delete process.env.BLOB_READ_WRITE_TOKEN;

    const res = await uploadPost(
      new Request("https://almuflihin.or.id/api/admin/upload", {
        method: "POST",
        headers: {
          host: "almuflihin.or.id",
          origin: "https://almuflihin.or.id",
          "content-type": "application/json",
        },
        body: JSON.stringify(makeGenerateTokenBody()),
      }),
    );

    expect(res.status).toBe(503);
    expect(handleUploadMock).not.toHaveBeenCalled();
  });

  it("returns 403 for cross-origin token requests and 401 when unauthenticated", async () => {
    const crossOriginRes = await uploadPost(
      new Request("https://almuflihin.or.id/api/admin/upload", {
        method: "POST",
        headers: {
          host: "almuflihin.or.id",
          origin: "https://evil.example",
          "content-type": "application/json",
        },
        body: JSON.stringify(makeGenerateTokenBody()),
      }),
    );
    expect(crossOriginRes.status).toBe(403);
    expect(handleUploadMock).not.toHaveBeenCalled();

    cookieGetMock.mockReturnValue(undefined);
    const unauthRes = await uploadPost(
      new Request("https://almuflihin.or.id/api/admin/upload", {
        method: "POST",
        headers: {
          host: "almuflihin.or.id",
          origin: "https://almuflihin.or.id",
          "content-type": "application/json",
        },
        body: JSON.stringify(makeGenerateTokenBody()),
      }),
    );
    expect(unauthRes.status).toBe(401);
    expect(handleUploadMock).not.toHaveBeenCalled();
  });

  it("generates constrained client tokens for valid images and PDF brochures when authenticated", async () => {
    const token = createAdminSessionToken("admin@almuflihin.or.id", TEST_ENV);
    cookieGetMock.mockImplementation((name: string) =>
      name === ADMIN_SESSION_COOKIE_NAME ? { value: token } : undefined,
    );

    handleUploadMock.mockImplementation(
      async (opts: {
        body: HandleUploadBody;
        onBeforeGenerateToken: (
          pathname: string,
          clientPayload: string | null,
        ) => Promise<unknown>;
      }) => {
        if (opts.body.type === "blob.generate-client-token") {
          const tokenConfig = await opts.onBeforeGenerateToken(
            opts.body.payload.pathname,
            opts.body.payload.clientPayload ?? null,
          );
          return {
            type: "blob.generate-client-token",
            clientToken: "vercel_blob_client_token_mock",
            tokenConfig,
          };
        }
        return { type: "blob.upload-completed", response: "ok" };
      },
    );

    const imageRes = await uploadPost(
      new Request("https://almuflihin.or.id/api/admin/upload", {
        method: "POST",
        headers: {
          host: "almuflihin.or.id",
          origin: "https://almuflihin.or.id",
          "content-type": "application/json",
        },
        body: JSON.stringify(
          makeGenerateTokenBody(
            "almuflihin/images/sampul.webp",
            JSON.stringify({ kind: "image" }),
          ),
        ),
      }),
    );

    expect(imageRes.status).toBe(200);
    const imageJson = (await imageRes.json()) as {
      tokenConfig: {
        allowedContentTypes: string[];
        maximumSizeInBytes: number;
        addRandomSuffix: boolean;
      };
    };
    expect(imageJson.tokenConfig.allowedContentTypes).toEqual([
      ...ALLOWED_IMAGE_MIME_TYPES,
    ]);
    expect(imageJson.tokenConfig.maximumSizeInBytes).toBe(
      MAX_BLOB_UPLOAD_BYTES,
    );
    expect(imageJson.tokenConfig.addRandomSuffix).toBe(true);

    const pdfRes = await uploadPost(
      new Request("https://almuflihin.or.id/api/admin/upload", {
        method: "POST",
        headers: {
          host: "almuflihin.or.id",
          origin: "https://almuflihin.or.id",
          "content-type": "application/json",
        },
        body: JSON.stringify(
          makeGenerateTokenBody(
            "almuflihin/brochures/brosur-psb.pdf",
            JSON.stringify({ kind: "pdf" }),
          ),
        ),
      }),
    );

    expect(pdfRes.status).toBe(200);
    const pdfJson = (await pdfRes.json()) as {
      tokenConfig: {
        allowedContentTypes: string[];
        maximumSizeInBytes: number;
      };
    };
    expect(pdfJson.tokenConfig.allowedContentTypes).toEqual([
      ...ALLOWED_PDF_MIME_TYPES,
    ]);
    expect(pdfJson.tokenConfig.maximumSizeInBytes).toBe(MAX_BLOB_UPLOAD_BYTES);

    const badPrefixRes = await uploadPost(
      new Request("https://almuflihin.or.id/api/admin/upload", {
        method: "POST",
        headers: {
          host: "almuflihin.or.id",
          origin: "https://almuflihin.or.id",
          "content-type": "application/json",
        },
        body: JSON.stringify(
          makeGenerateTokenBody("sembarang/path/foto.jpg", null),
        ),
      }),
    );
    expect(badPrefixRes.status).toBe(400);
  });

  it("passes blob.upload-completed with x-vercel-signature through to handleUpload", async () => {
    cookieGetMock.mockReturnValue(undefined);
    handleUploadMock.mockResolvedValue({
      type: "blob.upload-completed",
      response: "ok",
    });

    const completedBody: HandleUploadBody = {
      type: "blob.upload-completed",
      payload: {
        blob: {
          url: "https://xyz.public.blob.vercel-storage.com/almuflihin/images/sampul.webp",
          downloadUrl:
            "https://xyz.public.blob.vercel-storage.com/almuflihin/images/sampul.webp?download=1",
          pathname: "almuflihin/images/sampul.webp",
          contentType: "image/webp",
          contentDisposition: 'inline; filename="sampul.webp"',
          etag: "etag-123",
        },
        tokenPayload: JSON.stringify({
          email: "admin@almuflihin.or.id",
          kind: "image",
        }),
      },
    };

    const res = await uploadPost(
      new Request("https://almuflihin.or.id/api/admin/upload", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-vercel-signature": "valid-vercel-signature",
        },
        body: JSON.stringify(completedBody),
      }),
    );

    expect(res.status).toBe(200);
    expect(handleUploadMock).toHaveBeenCalledTimes(1);

    handleUploadMock.mockRejectedValueOnce(new Error("Invalid signature"));
    const invalidSigRes = await uploadPost(
      new Request("https://almuflihin.or.id/api/admin/upload", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-vercel-signature": "bad-sig",
        },
        body: JSON.stringify(completedBody),
      }),
    );
    expect(invalidSigRes.status).toBe(401);
  });
});
