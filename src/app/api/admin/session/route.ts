import { getAdminSystemStatus } from "@/features/admin/data/adminRepository";
import {
  adminJson,
  requireAdminReadAuth,
} from "@/features/admin/data/apiHelpers";

export async function GET() {
  const auth = await requireAdminReadAuth();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  return adminJson(
    {
      data: {
        email: auth.session.email,
        exp: auth.session.exp,
        system: getAdminSystemStatus(),
      },
    },
    { status: 200 },
  );
}
