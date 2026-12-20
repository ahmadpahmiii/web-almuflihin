import { z } from "zod";
import {
  adminJson,
  formatZodIssues,
  parseJsonBody,
} from "@/features/admin/data/apiHelpers";
import {
  checkLoginRateLimit,
  clearLoginFailures,
  createAdminSessionToken,
  getAdminCookieOptions,
  getLoginRateLimitKey,
  recordLoginFailure,
  verifyAdminCredentials,
} from "@/shared/auth/adminAuth";
import { isAdminConfigured } from "@/shared/config/env";

z.config({ jitless: true });

const loginInputSchema = z.object({
  email: z.email("Masukkan alamat email admin yang valid."),
  password: z
    .string()
    .min(1, "Kata sandi wajib diisi.")
    .max(200, "Kata sandi terlalu panjang."),
});

export async function POST(request: Request) {
  if (!isAdminConfigured()) {
    return adminJson(
      {
        message:
          "Autentikasi admin belum dikonfigurasi pada server (ADMIN_EMAIL, ADMIN_PASSWORD, atau ADMIN_SESSION_SECRET).",
      },
      { status: 503 },
    );
  }

  const rateLimitKey = getLoginRateLimitKey(request.headers);
  const rateCheck = checkLoginRateLimit(rateLimitKey);
  if (!rateCheck.allowed) {
    const response = adminJson(
      {
        message: `Terlalu banyak percobaan masuk. Coba lagi dalam ${rateCheck.retryAfterSeconds} detik.`,
      },
      { status: 429 },
    );
    response.headers.set("Retry-After", String(rateCheck.retryAfterSeconds));
    return response;
  }

  const rawBody = await parseJsonBody(request);
  if (!rawBody || typeof rawBody !== "object") {
    return adminJson(
      { message: "Format permintaan JSON tidak valid." },
      { status: 400 },
    );
  }

  const parsed = loginInputSchema.safeParse(rawBody, { jitless: true });
  if (!parsed.success) {
    return adminJson(formatZodIssues(parsed.error), { status: 400 });
  }

  const email = parsed.data.email.trim().toLowerCase();
  const password = parsed.data.password;

  if (!verifyAdminCredentials(email, password)) {
    recordLoginFailure(rateLimitKey);
    return adminJson(
      { message: "Email atau kata sandi admin tidak sesuai." },
      { status: 401 },
    );
  }

  clearLoginFailures(rateLimitKey);
  const token = createAdminSessionToken(email);
  const response = adminJson(
    {
      data: { email },
      message: "Berhasil masuk ke panel CMS admin.",
    },
    { status: 200 },
  );

  response.cookies.set({
    ...getAdminCookieOptions(),
    value: token,
  });

  return response;
}
