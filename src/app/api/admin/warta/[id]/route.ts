import { eq } from "drizzle-orm";
import { getAdminWartaById } from "@/features/admin/data/adminRepository";
import {
  adminJson,
  estimateReadingTimeMinutes,
  formatZodIssues,
  isPostgresUniqueViolation,
  parseJsonBody,
  requireAdminMutationAuth,
  requireAdminReadAuth,
  requireDbOr503,
} from "@/features/admin/data/apiHelpers";
import { revalidateCmsTags } from "@/shared/db/revalidation";
import { wartaTable } from "@/shared/db/schema";
import { wartaInputSchema } from "@/shared/validation/cmsSchemas";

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
  const item = await getAdminWartaById(id);
  if (!item) {
    return adminJson(
      { message: "Artikel warta tidak ditemukan." },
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

  const bodyObj = rawBody as Record<string, unknown>;
  const candidate = {
    ...bodyObj,
    readingTimeMinutes:
      bodyObj.readingTimeMinutes ??
      estimateReadingTimeMinutes(
        typeof bodyObj.bodyHtml === "string" ? bodyObj.bodyHtml : "",
      ),
  };

  const parsed = wartaInputSchema.safeParse(candidate, { jitless: true });
  if (!parsed.success) {
    return adminJson(formatZodIssues(parsed.error), { status: 400 });
  }

  try {
    const [updated] = await dbCheck.db
      .update(wartaTable)
      .set({
        slug: parsed.data.slug,
        title: parsed.data.title,
        category: parsed.data.category,
        publishedAt: parsed.data.publishedAt,
        authorName: parsed.data.authorName,
        readingTimeMinutes: parsed.data.readingTimeMinutes,
        excerpt: parsed.data.excerpt,
        coverMedia: parsed.data.coverMedia,
        bodyHtml: parsed.data.bodyHtml,
        bodyJson:
          (parsed.data.bodyJson as Record<string, unknown> | undefined) ?? null,
        featured: parsed.data.featured,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(wartaTable.id, id))
      .returning();

    if (!updated) {
      return adminJson(
        { message: "Artikel warta tidak ditemukan." },
        { status: 404 },
      );
    }

    revalidateCmsTags("warta");
    return adminJson(
      { data: updated, message: "Artikel warta berhasil diperbarui." },
      { status: 200 },
    );
  } catch (error) {
    if (isPostgresUniqueViolation(error)) {
      return adminJson(
        {
          message: "Slug warta sudah digunakan. Gunakan slug yang berbeda.",
          fieldErrors: { slug: ["Slug warta sudah digunakan."] },
        },
        { status: 409 },
      );
    }
    throw error;
  }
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
    .delete(wartaTable)
    .where(eq(wartaTable.id, id))
    .returning({ id: wartaTable.id });

  if (!deleted) {
    return adminJson(
      { message: "Artikel warta tidak ditemukan." },
      { status: 404 },
    );
  }

  revalidateCmsTags("warta");
  return adminJson(
    { data: deleted, message: "Artikel warta berhasil dihapus." },
    { status: 200 },
  );
}
