import { eq } from "drizzle-orm";
import { getAdminAgendaById } from "@/features/admin/data/adminRepository";
import {
  adminJson,
  formatZodIssues,
  isPostgresUniqueViolation,
  parseJsonBody,
  requireAdminMutationAuth,
  requireAdminReadAuth,
  requireDbOr503,
} from "@/features/admin/data/apiHelpers";
import { revalidateCmsTags } from "@/shared/db/revalidation";
import { agendaTable } from "@/shared/db/schema";
import { agendaInputSchema } from "@/shared/validation/cmsSchemas";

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
  const item = await getAdminAgendaById(id);
  if (!item) {
    return adminJson(
      { message: "Agenda pesantren tidak ditemukan." },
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

  const parsed = agendaInputSchema.safeParse(rawBody, { jitless: true });
  if (!parsed.success) {
    return adminJson(formatZodIssues(parsed.error), { status: 400 });
  }

  try {
    const [updated] = await dbCheck.db
      .update(agendaTable)
      .set({
        slug: parsed.data.slug,
        title: parsed.data.title,
        category: parsed.data.category,
        startDate: parsed.data.startDate,
        endDate: parsed.data.endDate ?? null,
        location: parsed.data.location,
        summary: parsed.data.summary,
        posterMedia: parsed.data.posterMedia ?? null,
        infoUrl: parsed.data.infoUrl ?? null,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(agendaTable.id, id))
      .returning();

    if (!updated) {
      return adminJson(
        { message: "Agenda pesantren tidak ditemukan." },
        { status: 404 },
      );
    }

    revalidateCmsTags("agenda");
    return adminJson(
      { data: updated, message: "Agenda pesantren berhasil diperbarui." },
      { status: 200 },
    );
  } catch (error) {
    if (isPostgresUniqueViolation(error)) {
      return adminJson(
        {
          message: "Slug agenda sudah digunakan. Gunakan slug yang berbeda.",
          fieldErrors: { slug: ["Slug agenda sudah digunakan."] },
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
    .delete(agendaTable)
    .where(eq(agendaTable.id, id))
    .returning({ id: agendaTable.id });

  if (!deleted) {
    return adminJson(
      { message: "Agenda pesantren tidak ditemukan." },
      { status: 404 },
    );
  }

  revalidateCmsTags("agenda");
  return adminJson(
    { data: deleted, message: "Agenda pesantren berhasil dihapus." },
    { status: 200 },
  );
}
