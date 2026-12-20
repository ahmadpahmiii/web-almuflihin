import { type HandleUploadBody, handleUpload } from "@vercel/blob/client";
import { adminJson, parseJsonBody } from "@/features/admin/data/apiHelpers";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_PDF_MIME_TYPES,
  BLOB_BROCHURE_PREFIX,
  BLOB_IMAGE_PREFIX,
  type BlobUploadKind,
  isValidBlobPathnameForKind,
  MAX_BLOB_UPLOAD_BYTES,
} from "@/features/admin/domain/blobConstants";
import { requireAdminSession, verifySameOrigin } from "@/shared/auth/adminAuth";
import { isBlobConfigured } from "@/shared/config/env";

class AdminUploadAuthError extends Error {
  constructor(message = "Autentikasi admin diperlukan.") {
    super(message);
    this.name = "AdminUploadAuthError";
  }
}

class AdminUploadValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AdminUploadValidationError";
  }
}

function parseClientUploadKind(
  clientPayload: string | null,
): BlobUploadKind | undefined {
  if (!clientPayload) {
    return undefined;
  }
  try {
    const parsed = JSON.parse(clientPayload) as { kind?: unknown };
    if (parsed.kind === "image" || parsed.kind === "pdf") {
      return parsed.kind;
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export async function POST(request: Request) {
  if (!isBlobConfigured()) {
    return adminJson(
      {
        message:
          "Penyimpanan Vercel Blob belum dikonfigurasi (BLOB_READ_WRITE_TOKEN kosong).",
      },
      { status: 503 },
    );
  }

  const rawBody = await parseJsonBody(request);
  if (!rawBody || typeof rawBody !== "object") {
    return adminJson(
      { message: "Permintaan unggahan tidak valid." },
      { status: 400 },
    );
  }

  const body = rawBody as Partial<HandleUploadBody>;
  if (body.type !== "blob.upload-completed") {
    if (!verifySameOrigin(request)) {
      return adminJson(
        { message: "Permintaan lintas-origin tidak diizinkan." },
        { status: 403 },
      );
    }
    const session = await requireAdminSession();
    if (!session) {
      return adminJson(
        { message: "Autentikasi admin diperlukan." },
        { status: 401 },
      );
    }
  }

  try {
    const jsonResponse = await handleUpload({
      body: rawBody as HandleUploadBody,
      request,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const session = await requireAdminSession();
        if (!session) {
          throw new AdminUploadAuthError();
        }

        const requestedKind = parseClientUploadKind(clientPayload);
        let inferredKind: BlobUploadKind;
        if (pathname.startsWith(BLOB_BROCHURE_PREFIX)) {
          inferredKind = "pdf";
        } else if (pathname.startsWith(BLOB_IMAGE_PREFIX)) {
          inferredKind = "image";
        } else {
          throw new AdminUploadValidationError(
            `Path unggahan harus diawali ${BLOB_IMAGE_PREFIX} atau ${BLOB_BROCHURE_PREFIX}.`,
          );
        }

        if (requestedKind && requestedKind !== inferredKind) {
          throw new AdminUploadValidationError(
            "Jenis berkas tidak sesuai dengan direktori tujuan unggahan.",
          );
        }

        if (!isValidBlobPathnameForKind(pathname, inferredKind)) {
          throw new AdminUploadValidationError("Nama path berkas tidak valid.");
        }

        return {
          allowedContentTypes:
            inferredKind === "pdf"
              ? [...ALLOWED_PDF_MIME_TYPES]
              : [...ALLOWED_IMAGE_MIME_TYPES],
          maximumSizeInBytes: MAX_BLOB_UPLOAD_BYTES,
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({
            email: session.email,
            kind: inferredKind,
          }),
        };
      },
      onUploadCompleted: async () => {
        // URL disimpan langsung oleh form editor saat submit CMS.
      },
    });

    return adminJson(jsonResponse, { status: 200 });
  } catch (error) {
    if (error instanceof AdminUploadAuthError) {
      return adminJson({ message: error.message }, { status: 401 });
    }
    if (error instanceof AdminUploadValidationError) {
      return adminJson({ message: error.message }, { status: 400 });
    }
    const message =
      error instanceof Error ? error.message : "Gagal memproses unggahan.";
    const lower = message.toLowerCase();
    if (
      lower.includes("unauthenticated") ||
      lower.includes("unauthorized") ||
      lower.includes("signature")
    ) {
      return adminJson(
        { message: "Verifikasi unggahan gagal atau tidak terautentikasi." },
        { status: 401 },
      );
    }
    return adminJson({ message }, { status: 400 });
  }
}
