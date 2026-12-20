import { eq } from "drizzle-orm";
import { getAdminPrestasiById } from "@/features/admin/data/adminRepository";
import {
  adminJson,
  formatZodIssues,
  parseJsonBody,
  requireAdminMutationAuth,
  requireAdminReadAuth,
  requireDbOr503,
} from "@/features/admin/data/apiHelpers";
import { revalidateCmsTags } from "@/shared/db/revalidation";
import { prestasiTable } from "@/shared/db/schema";
import { prestasiInputSchema } from "@/shared/validation/cmsSchemas";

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
  const item = await getAdminPrestasiById(id);
  if (!item) {
    return adminJson(
      { message: "Catatan prestasi tidak ditemukan." },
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

  const parsed = prestasiInputSchema.safeParse(rawBody, { jitless: true });
  if (!parsed.success) {
    return adminJson(formatZodIssues(parsed.error), { status: 400 });
  }

  const [updated] = await dbCheck.db
    .update(prestasiTable)
    .set({
      title: parsed.data.title,
      recipientName: parsed.data.recipientName,
      category: parsed.data.category,
      level: parsed.data.level,
      eventName: parsed.data.eventName,
      location: parsed.data.location,
      achievedAt: parsed.data.achievedAt,
      summary: parsed.data.summary,
      media: parsed.data.media,
      featured: parsed.data.featured,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(prestasiTable.id, id))
    .returning();

  if (!updated) {
    return adminJson(
      { message: "Catatan prestasi tidak ditemukan." },
      { status: 404 },
    );
  }

  revalidateCmsTags("prestasi");
  return adminJson(
    { data: updated, message: "Catatan prestasi berhasil diperbarui." },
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
    .delete(prestasiTable)
    .where(eq(prestasiTable.id, id))
    .returning({ id: prestasiTable.id });

  if (!deleted) {
    return adminJson(
      { message: "Catatan prestasi tidak ditemukan." },
      { status: 404 },
    );
  }

  revalidateCmsTags("prestasi");
  return adminJson(
    { data: deleted, message: "Catatan prestasi berhasil dihapus." },
    { status: 200 },
  );
}
