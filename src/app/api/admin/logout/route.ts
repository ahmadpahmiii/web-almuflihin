import type { NextRequest } from "next/server";
import { adminJson } from "@/features/admin/data/apiHelpers";
import {
  getAdminCookieOptions,
  verifySameOrigin,
} from "@/shared/auth/adminAuth";

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return adminJson(
      { message: "Permintaan lintas-origin tidak diizinkan." },
      { status: 403 },
    );
  }

  const response = adminJson(
    {
      data: { loggedOut: true },
      message: "Sesi admin telah diakhiri.",
    },
    { status: 200 },
  );

  response.cookies.set({
    ...getAdminCookieOptions(0),
    value: "",
  });

  return response;
}
