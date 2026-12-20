import { eq } from "drizzle-orm";
import { getAdminGaleriById } from "@/features/admin/data/adminRepository";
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

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: RouteContext) {
  const auth = await requireAdminReadAuth();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  const dbCheck = requireDbOr503();
  if (dbCheck.errorResponse) {
    return dbCheck.errorResponse;
  }

  const { id } = await params;
  const item = await getAdminGaleriById(id);
  if (!item) {
    return adminJson(
      { message: "Item galeri tidak ditemukan." },
      { status: 404 },
    );
  }

  return adminJson({ data: item }, { status: 200 });
}

export async function PUT(request: Request, { params }: RouteContext) {
  const auth = await requireAdminMutationAuth(request);
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  const dbCheck = requireDbOr503();
  if (dbCheck.errorResponse) {
    return dbCheck.errorResponse;
  }

  const { id } = await params;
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

  const data = parsed.data;
  const isVideo = data.mediaType === "Video YouTube";
  const youtubeId = isVideo ? extractYoutubeId(data.youtubeUrl) : null;
  const youtubeUrl = isVideo ? normalizeYoutubeWatchUrl(data.youtubeUrl) : null;

  const [updated] = await dbCheck.db
    .update(galeriTable)
    .set({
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
      updatedAt: new Date().toISOString(),
    })
    .where(eq(galeriTable.id, id))
    .returning();

  if (!updated) {
    return adminJson(
      { message: "Item galeri tidak ditemukan." },
      { status: 404 },
    );
  }

  revalidateCmsTags("galeri");
  return adminJson(
    { data: updated, message: "Item galeri berhasil diperbarui." },
    { status: 200 },
  );
}

export async function DELETE(request: Request, { params }: RouteContext) {
  const auth = await requireAdminMutationAuth(request);
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  const dbCheck = requireDbOr503();
  if (dbCheck.errorResponse) {
    return dbCheck.errorResponse;
  }

  const { id } = await params;
  const [deleted] = await dbCheck.db
    .delete(galeriTable)
    .where(eq(galeriTable.id, id))
    .returning({ id: galeriTable.id });

  if (!deleted) {
    return adminJson(
      { message: "Item galeri tidak ditemukan." },
      { status: 404 },
    );
  }

  revalidateCmsTags("galeri");
  return adminJson(
    { data: deleted, message: "Item galeri berhasil dihapus." },
    { status: 200 },
  );
}
