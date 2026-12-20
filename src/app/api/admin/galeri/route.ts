import { randomUUID } from "node:crypto";
import { listAdminGaleri } from "@/features/admin/data/adminRepository";
import {
  adminJson,
  formatZodIssues,
  parseJsonBody,
  requireAdminMutationAuth,
  requireAdminReadAuth,
  requireDbOr503,
} from "@/features/admin/data/apiHelpers";
import { revalidateCmsTags } from "@/shared/db/revalidation";
import { galeriTable } from "@/shared/db/schema";
import {
  extractYoutubeId,
  normalizeYoutubeWatchUrl,
} from "@/shared/lib/youtube";
import { galeriInputSchema } from "@/shared/validation/cmsSchemas";

export async function GET() {
  const auth = await requireAdminReadAuth();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  const result = await listAdminGaleri();
  return adminJson({ data: result }, { status: 200 });
}

export async function POST(request: Request) {
  const auth = await requireAdminMutationAuth(request);
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  const dbCheck = requireDbOr503();
  if (dbCheck.errorResponse) {
    return dbCheck.errorResponse;
  }

  const rawBody = await parseJsonBody(request);
  if (!rawBody || typeof rawBody !== "object") {
    return adminJson(
      { message: "Format permintaan JSON tidak valid." },
      { status: 400 },
    );
  }

  const parsed = galeriInputSchema.safeParse(rawBody, { jitless: true });
  if (!parsed.success) {
    return adminJson(formatZodIssues(parsed.error), { status: 400 });
  }

  const nowIso = new Date().toISOString();
  const id = `galeri-${randomUUID()}`;

  const data = parsed.data;
  const isVideo = data.mediaType === "Video YouTube";
  const youtubeId = isVideo ? extractYoutubeId(data.youtubeUrl) : null;
  const youtubeUrl = isVideo ? normalizeYoutubeWatchUrl(data.youtubeUrl) : null;

  const [inserted] = await dbCheck.db
    .insert(galeriTable)
    .values({
      id,
      title: data.title,
      mediaType: data.mediaType,
      category: data.category,
      capturedAt: data.capturedAt,
      photos: isVideo ? [] : data.photos,
      youtubeUrl,
      youtubeId,
      duration: isVideo ? (data.duration ?? "03:00") : null,
      description: isVideo ? (data.description ?? null) : null,
      thumbnail: isVideo ? (data.thumbnail ?? null) : null,
      createdAt: nowIso,
      updatedAt: nowIso,
    })
    .returning();

  revalidateCmsTags("galeri");
  return adminJson(
    { data: inserted, message: "Item galeri berhasil ditambahkan." },
    { status: 201 },
  );
}
