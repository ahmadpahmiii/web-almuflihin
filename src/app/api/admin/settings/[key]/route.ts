import { getAdminSettings } from "@/features/admin/data/adminRepository";
import {
  adminJson,
  formatZodIssues,
  parseJsonBody,
  requireAdminMutationAuth,
  requireAdminReadAuth,
  requireDbOr503,
} from "@/features/admin/data/apiHelpers";
import { revalidateCmsTags } from "@/shared/db/revalidation";
import { type SiteSettingsKey, siteSettingsTable } from "@/shared/db/schema";
import { siteSettingsSchemas } from "@/shared/validation/cmsSchemas";

const SETTINGS_KEYS = new Set<SiteSettingsKey>([
  "psb",
  "pengumuman",
  "profil",
  "pendidikan",
  "kontak",
]);

function isValidSettingsKey(value: string): value is SiteSettingsKey {
  return SETTINGS_KEYS.has(value as SiteSettingsKey);
}

interface RouteContext {
  params: Promise<{ key: string }>;
}

export async function GET(_request: Request, { params }: RouteContext) {
  const auth = await requireAdminReadAuth();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  const { key } = await params;
  if (!isValidSettingsKey(key)) {
    return adminJson(
      { message: "Kunci pengaturan situs tidak dikenal." },
      { status: 404 },
    );
  }

  const result = await getAdminSettings(key);
  return adminJson({ data: result }, { status: 200 });
}

export async function PUT(request: Request, { params }: RouteContext) {
  const auth = await requireAdminMutationAuth(request);
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  const { key } = await params;
  if (!isValidSettingsKey(key)) {
    return adminJson(
      { message: "Kunci pengaturan situs tidak dikenal." },
      { status: 404 },
    );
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

  const schema = siteSettingsSchemas[key];
  const parsed = schema.safeParse(rawBody, { jitless: true });
  if (!parsed.success) {
    return adminJson(formatZodIssues(parsed.error), { status: 400 });
  }

  const nowIso = new Date().toISOString();
  const payloadData = parsed.data as unknown as Record<string, unknown>;

  const [saved] = await dbCheck.db
    .insert(siteSettingsTable)
    .values({
      key,
      data: payloadData,
      updatedAt: nowIso,
    })
    .onConflictDoUpdate({
      target: siteSettingsTable.key,
      set: {
        data: payloadData,
        updatedAt: nowIso,
      },
    })
    .returning();

  revalidateCmsTags(key);

  return adminJson(
    {
      data: {
        key,
        data: parsed.data,
        fromDatabase: true,
        updatedAt: saved?.updatedAt ?? nowIso,
        dbConfigured: true,
      },
      message: "Pengaturan situs berhasil disimpan dan dipublikasikan.",
    },
    { status: 200 },
  );
}
