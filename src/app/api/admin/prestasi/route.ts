import { randomUUID } from "node:crypto";
import { listAdminPrestasi } from "@/features/admin/data/adminRepository";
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

export async function GET() {
  const auth = await requireAdminReadAuth();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  const result = await listAdminPrestasi();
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

  const parsed = prestasiInputSchema.safeParse(rawBody, { jitless: true });
  if (!parsed.success) {
    return adminJson(formatZodIssues(parsed.error), { status: 400 });
  }

  const nowIso = new Date().toISOString();
  const id = `prestasi-${randomUUID()}`;

  const [inserted] = await dbCheck.db
    .insert(prestasiTable)
    .values({
      id,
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
      createdAt: nowIso,
      updatedAt: nowIso,
    })
    .returning();

  revalidateCmsTags("prestasi");
  return adminJson(
    { data: inserted, message: "Catatan prestasi berhasil ditambahkan." },
    { status: 201 },
  );
}
