import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import {
  getServerEnv,
  isAdminConfigured,
  type ServerEnv,
} from "@/shared/config/env";

export const ADMIN_SESSION_COOKIE_NAME = "almuflihin_admin_session";
export const ADMIN_SESSION_TTL_SECONDS = 86_400; // 24 jam

export interface AdminSession {
  email: string;
  iat: number;
  exp: number;
}

export type AdminEnvOverride = Pick<
  ServerEnv,
  "ADMIN_EMAIL" | "ADMIN_PASSWORD" | "ADMIN_SESSION_SECRET"
>;

export function getAdminCookieOptions(
  maxAgeSeconds = ADMIN_SESSION_TTL_SECONDS,
) {
  return {
    name: ADMIN_SESSION_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: maxAgeSeconds,
    secure: process.env.NODE_ENV !== "development",
  };
}

function sha256Digest(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

export function constantTimeEqual(a: string, b: string): boolean {
  return timingSafeEqual(sha256Digest(a), sha256Digest(b));
}

export function verifyAdminCredentials(
  emailInput: string,
  passwordInput: string,
  envOverride?: AdminEnvOverride,
): boolean {
  const env = envOverride ?? getServerEnv();
  if (!isAdminConfigured(env)) {
    return false;
  }

  const expectedEmail = (env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const expectedPassword = env.ADMIN_PASSWORD ?? "";
  const candidateEmail = emailInput.trim().toLowerCase();

  const emailMatches = constantTimeEqual(candidateEmail, expectedEmail);
  const passwordMatches = constantTimeEqual(passwordInput, expectedPassword);

  return emailMatches && passwordMatches;
}

function signPayload(payloadB64Url: string, secret: string): string {
  return createHmac("sha256", secret).update(payloadB64Url).digest("base64url");
}

export function createAdminSessionToken(
  email: string,
  envOverride?: AdminEnvOverride,
  nowMs: number = Date.now(),
): string {
  const env = envOverride ?? getServerEnv();
  const secret = env.ADMIN_SESSION_SECRET?.trim();
  if (!secret || secret.length < 32) {
    throw new Error(
      "ADMIN_SESSION_SECRET belum dikonfigurasi (minimal 32 karakter).",
    );
  }

  const payload: AdminSession = {
    email: email.trim().toLowerCase(),
    iat: nowMs,
    exp: nowMs + ADMIN_SESSION_TTL_SECONDS * 1000,
  };
  const payloadB64Url = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  const signature = signPayload(payloadB64Url, secret);
  return `${payloadB64Url}.${signature}`;
}

export function verifyAdminSessionToken(
  token: string | null | undefined,
  envOverride?: AdminEnvOverride,
  nowMs: number = Date.now(),
): AdminSession | null {
  if (!token || typeof token !== "string") {
    return null;
  }

  const env = envOverride ?? getServerEnv();
  if (!isAdminConfigured(env)) {
    return null;
  }

  const secret = (env.ADMIN_SESSION_SECRET ?? "").trim();
  const expectedEmail = (env.ADMIN_EMAIL ?? "").trim().toLowerCase();

  const parts = token.trim().split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return null;
  }

  const [payloadB64Url, providedSignature] = parts;
  const expectedSignature = signPayload(payloadB64Url, secret);
  if (!constantTimeEqual(providedSignature, expectedSignature)) {
    return null;
  }

  try {
    const decoded = Buffer.from(payloadB64Url, "base64url").toString("utf8");
    const parsed = JSON.parse(decoded) as Partial<AdminSession>;
    if (
      typeof parsed.email !== "string" ||
      typeof parsed.iat !== "number" ||
      typeof parsed.exp !== "number"
    ) {
      return null;
    }
    if (parsed.exp <= nowMs) {
      return null;
    }
    if (!constantTimeEqual(parsed.email.trim().toLowerCase(), expectedEmail)) {
      return null;
    }
    return {
      email: parsed.email.trim().toLowerCase(),
      iat: parsed.iat,
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

function extractCookieValueFromHeader(
  cookieHeader: string | null,
  name: string,
): string | undefined {
  if (!cookieHeader) {
    return undefined;
  }
  const segments = cookieHeader.split(";");
  for (const segment of segments) {
    const eqIndex = segment.indexOf("=");
    if (eqIndex <= 0) {
      continue;
    }
    const key = segment.slice(0, eqIndex).trim();
    if (key === name) {
      const rawValue = segment.slice(eqIndex + 1).trim();
      try {
        return decodeURIComponent(rawValue);
      } catch {
        return rawValue;
      }
    }
  }
  return undefined;
}

export function getAdminSessionFromRequest(
  request: Request,
  envOverride?: AdminEnvOverride,
): AdminSession | null {
  const token = extractCookieValueFromHeader(
    request.headers.get("cookie"),
    ADMIN_SESSION_COOKIE_NAME,
  );
  return verifyAdminSessionToken(token, envOverride);
}

export async function requireAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}

export function verifySameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin || origin === "null") {
    return false;
  }

  let originHost: string;
  try {
    originHost = new URL(origin).host.toLowerCase();
  } catch {
    return false;
  }

  const forwardedHost = request.headers
    .get("x-forwarded-host")
    ?.split(",")[0]
    ?.trim();
  const hostHeader = request.headers.get("host")?.trim();
  const targetHost = (forwardedHost || hostHeader || "").toLowerCase();

  if (targetHost) {
    return originHost === targetHost;
  }

  try {
    return originHost === new URL(request.url).host.toLowerCase();
  } catch {
    return false;
  }
}

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_FAILURES = 10;
const MAX_RATE_LIMIT_KEYS = 1000;

const loginFailureStore = new Map<string, number[]>();

function pruneOldAttempts(timestamps: number[], cutoffMs: number): number[] {
  return timestamps.filter((ts) => ts > cutoffMs);
}

export function getLoginRateLimitKey(headers: Headers): string {
  const forwardedFor = headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) {
      return firstIp;
    }
  }
  const realIp = headers.get("x-real-ip")?.trim();
  return realIp || "unknown";
}

export function checkLoginRateLimit(
  key: string,
  nowMs: number = Date.now(),
): { allowed: boolean; retryAfterSeconds: number } {
  const cutoff = nowMs - LOGIN_WINDOW_MS;
  const recent = pruneOldAttempts(loginFailureStore.get(key) ?? [], cutoff);

  if (recent.length === 0) {
    loginFailureStore.delete(key);
    return { allowed: true, retryAfterSeconds: 0 };
  }

  loginFailureStore.set(key, recent);
  if (recent.length >= LOGIN_MAX_FAILURES) {
    const oldestRelevant = recent[0] ?? nowMs;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldestRelevant + LOGIN_WINDOW_MS - nowMs) / 1000),
    );
    return { allowed: false, retryAfterSeconds };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordLoginFailure(
  key: string,
  nowMs: number = Date.now(),
): void {
  const cutoff = nowMs - LOGIN_WINDOW_MS;
  if (loginFailureStore.size >= MAX_RATE_LIMIT_KEYS) {
    for (const [entryKey, entryTimestamps] of loginFailureStore.entries()) {
      const active = pruneOldAttempts(entryTimestamps, cutoff);
      if (active.length === 0) {
        loginFailureStore.delete(entryKey);
      } else {
        loginFailureStore.set(entryKey, active);
      }
    }
    if (loginFailureStore.size >= MAX_RATE_LIMIT_KEYS) {
      const oldestKey = loginFailureStore.keys().next().value;
      if (oldestKey) {
        loginFailureStore.delete(oldestKey);
      }
    }
  }

  const recent = pruneOldAttempts(loginFailureStore.get(key) ?? [], cutoff);
  recent.push(nowMs);
  loginFailureStore.set(key, recent);
}

export function clearLoginFailures(key: string): void {
  loginFailureStore.delete(key);
}
