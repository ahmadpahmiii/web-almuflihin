import { type NextRequest, NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE_NAME,
  verifyAdminSessionToken,
} from "@/shared/auth/adminAuth";

function applyAdminHeaders(response: NextResponse): NextResponse {
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(ADMIN_SESSION_COOKIE_NAME)?.value;
  const session = verifyAdminSessionToken(token);

  if (pathname.startsWith("/api/admin")) {
    if (pathname === "/api/admin/login" || pathname === "/api/admin/logout") {
      return applyAdminHeaders(NextResponse.next());
    }

    if (
      pathname === "/api/admin/upload" &&
      request.method === "POST" &&
      request.headers.has("x-vercel-signature")
    ) {
      return applyAdminHeaders(NextResponse.next());
    }

    if (!session) {
      return applyAdminHeaders(
        NextResponse.json(
          { message: "Autentikasi admin diperlukan." },
          { status: 401 },
        ),
      );
    }

    return applyAdminHeaders(NextResponse.next());
  }

  if (pathname === "/admin/login" || pathname.startsWith("/admin/login/")) {
    if (session) {
      return applyAdminHeaders(
        NextResponse.redirect(new URL("/admin", request.url)),
      );
    }
    return applyAdminHeaders(NextResponse.next());
  }

  if (!session) {
    return applyAdminHeaders(
      NextResponse.redirect(new URL("/admin/login", request.url)),
    );
  }

  return applyAdminHeaders(NextResponse.next());
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin/:path*"],
};
