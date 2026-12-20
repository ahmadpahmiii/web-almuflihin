import { randomUUID } from "node:crypto";
import { listAdminAgenda } from "@/features/admin/data/adminRepository";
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

export async function GET() {
  const auth = await requireAdminReadAuth();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  const result = await listAdminAgenda();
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

  const parsed = agendaInputSchema.safeParse(rawBody, { jitless: true });
  if (!parsed.success) {
    return adminJson(formatZodIssues(parsed.error), { status: 400 });
  }

  const nowIso = new Date().toISOString();
  const id = `agenda-${randomUUID()}`;

  try {
    const [inserted] = await dbCheck.db
      .insert(agendaTable)
      .values({
        id,
        slug: parsed.data.slug,
        title: parsed.data.title,
        category: parsed.data.category,
        startDate: parsed.data.startDate,
        endDate: parsed.data.endDate ?? null,
        location: parsed.data.location,
        summary: parsed.data.summary,
        posterMedia: parsed.data.posterMedia ?? null,
        infoUrl: parsed.data.infoUrl ?? null,
        createdAt: nowIso,
        updatedAt: nowIso,
      })
      .returning();

    revalidateCmsTags("agenda");
    return adminJson(
      { data: inserted, message: "Agenda pesantren berhasil ditambahkan." },
      { status: 201 },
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
