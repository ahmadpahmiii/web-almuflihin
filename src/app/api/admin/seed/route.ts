import {
  adminJson,
  requireAdminMutationAuth,
  requireDbOr503,
} from "@/features/admin/data/apiHelpers";
import { revalidateCmsTags } from "@/shared/db/revalidation";
import { seedAllCmsData } from "@/shared/db/seed";

export async function POST(request: Request) {
  const auth = await requireAdminMutationAuth(request);
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  const dbCheck = requireDbOr503();
  if (dbCheck.errorResponse) {
    return dbCheck.errorResponse;
  }

  const result = await seedAllCmsData();
  const revalidatedTags = revalidateCmsTags("seed");

  return adminJson(
    {
      data: {
        ...result,
        revalidatedTags,
      },
      message:
        "Data awal berhasil disemai ke database tanpa menimpa suntingan.",
    },
    { status: 200 },
  );
}
