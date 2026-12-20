import { randomUUID } from "node:crypto";
import { listAdminWarta } from "@/features/admin/data/adminRepository";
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

export async function GET() {
  const auth = await requireAdminReadAuth();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  const result = await listAdminWarta();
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

  const nowIso = new Date().toISOString();
  const id = `warta-${randomUUID()}`;

  try {
    const [inserted] = await dbCheck.db
      .insert(wartaTable)
      .values({
        id,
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
        createdAt: nowIso,
        updatedAt: nowIso,
      })
      .returning();

    revalidateCmsTags("warta");
    return adminJson(
      { data: inserted, message: "Artikel warta berhasil ditambahkan." },
      { status: 201 },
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
