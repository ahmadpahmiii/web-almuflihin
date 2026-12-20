import { NextResponse } from "next/server";
import type { ZodError } from "zod";
import {
  type AdminSession,
  requireAdminSession,
  verifySameOrigin,
} from "@/shared/auth/adminAuth";
import { type AppDatabase, getDb } from "@/shared/db";
import { stripHtmlToText } from "@/shared/lib/sanitizeWarta";

export function adminJson<T>(body: T, init?: ResponseInit): NextResponse<T> {
  const response = NextResponse.json(body, init);
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export async function requireAdminReadAuth(): Promise<
  | { session: AdminSession; errorResponse?: never }
  | { session?: never; errorResponse: NextResponse }
> {
  const session = await requireAdminSession();
  if (!session) {
    return {
      errorResponse: adminJson(
        { message: "Autentikasi admin diperlukan." },
        { status: 401 },
      ),
    };
  }
  return { session };
}

export async function requireAdminMutationAuth(
  request: Request,
): Promise<
  | { session: AdminSession; errorResponse?: never }
  | { session?: never; errorResponse: NextResponse }
> {
  if (!verifySameOrigin(request)) {
    return {
      errorResponse: adminJson(
        { message: "Permintaan lintas-origin tidak diizinkan." },
        { status: 403 },
      ),
    };
  }
  const session = await requireAdminSession();
  if (!session) {
    return {
      errorResponse: adminJson(
        { message: "Autentikasi admin diperlukan." },
        { status: 401 },
      ),
    };
  }
  return { session };
}

export function requireDbOr503():
  | { db: AppDatabase; errorResponse?: never }
  | { db?: never; errorResponse: NextResponse } {
  const db = getDb();
  if (!db) {
    return {
      errorResponse: adminJson(
        {
          message:
            "Database belum dikonfigurasi. Tambahkan DATABASE_URL pada environment.",
        },
        { status: 503 },
      ),
    };
  }
  return { db };
}

export async function parseJsonBody(request: Request): Promise<unknown | null> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export function formatZodIssues(error: ZodError): {
  message: string;
  fieldErrors: Record<string, string[]>;
} {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.join(".") : "_form";
    const list = fieldErrors[key] ?? [];
    list.push(issue.message);
    fieldErrors[key] = list;
  }

  const firstIssue = error.issues[0];
  const message = firstIssue?.message || "Data yang dikirimkan belum valid.";
  return { message, fieldErrors };
}

export function isPostgresUniqueViolation(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }
  const record = error as { code?: unknown; cause?: { code?: unknown } };
  return record.code === "23505" || record.cause?.code === "23505";
}

export function estimateReadingTimeMinutes(html: string): number {
  const plainText = stripHtmlToText(html);
  if (!plainText) {
    return 1;
  }
  const words = plainText.split(/\s+/).filter(Boolean).length;
  return Math.min(60, Math.max(1, Math.ceil(words / 200)));
}
