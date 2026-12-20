import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { POST as loginPost } from "@/app/api/admin/login/route";
import { POST as logoutPost } from "@/app/api/admin/logout/route";
import { proxy } from "@/proxy";
import {
  ADMIN_SESSION_COOKIE_NAME,
  ADMIN_SESSION_TTL_SECONDS,
  type AdminEnvOverride,
  checkLoginRateLimit,
  clearLoginFailures,
  createAdminSessionToken,
  getAdminCookieOptions,
  getAdminSessionFromRequest,
  recordLoginFailure,
  verifyAdminCredentials,
  verifyAdminSessionToken,
  verifySameOrigin,
} from "@/shared/auth/adminAuth";

const TEST_ADMIN_ENV: AdminEnvOverride = {
  ADMIN_EMAIL: "admin@almuflihin.or.id",
  ADMIN_PASSWORD: "SandiRahasiaPondok2026!",
  ADMIN_SESSION_SECRET: "almuflihin-session-secret-minimum-32-chars-2026",
};

const ENV_KEYS = [
  "ADMIN_EMAIL",
  "ADMIN_PASSWORD",
  "ADMIN_SESSION_SECRET",
] as const;

let savedEnv: Record<string, string | undefined> = {};

function setTestAdminEnv(
  env: Partial<AdminEnvOverride> = TEST_ADMIN_ENV,
): void {
  for (const key of ENV_KEYS) {
    const value = env[key];
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
}

describe("adminAuth", () => {
  beforeEach(() => {
    savedEnv = {};
    for (const key of ENV_KEYS) {
      savedEnv[key] = process.env[key];
    }
    setTestAdminEnv();
  });

  afterEach(() => {
    for (const key of ENV_KEYS) {
      if (savedEnv[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = savedEnv[key];
      }
    }
    clearLoginFailures("198.51.100.10");
    clearLoginFailures("198.51.100.20");
    clearLoginFailures("198.51.100.30");
  });

  describe("verifyAdminCredentials", () => {
    it("accepts case-insensitive trimmed email and exact password", () => {
      expect(
        verifyAdminCredentials(
          "  ADMIN@AlMuflihin.OR.ID  ",
          "SandiRahasiaPondok2026!",
          TEST_ADMIN_ENV,
        ),
      ).toBe(true);
    });

    it("rejects wrong email, wrong password, and unconfigured env", () => {
      expect(
        verifyAdminCredentials(
          "lain@almuflihin.or.id",
          "SandiRahasiaPondok2026!",
          TEST_ADMIN_ENV,
        ),
      ).toBe(false);
      expect(
        verifyAdminCredentials(
          "admin@almuflihin.or.id",
          "salah-sandi",
          TEST_ADMIN_ENV,
        ),
      ).toBe(false);
      expect(
        verifyAdminCredentials(
          "admin@almuflihin.or.id",
          "SandiRahasiaPondok2026!",
          {
            ADMIN_EMAIL: undefined,
            ADMIN_PASSWORD: TEST_ADMIN_ENV.ADMIN_PASSWORD,
            ADMIN_SESSION_SECRET: TEST_ADMIN_ENV.ADMIN_SESSION_SECRET,
          },
        ),
      ).toBe(false);
    });
  });

  describe("createAdminSessionToken & verifyAdminSessionToken", () => {
    it("creates and verifies a valid session token", () => {
      const nowMs = 1_780_000_000_000;
      const token = createAdminSessionToken(
        "  ADMIN@almuflihin.or.id ",
        TEST_ADMIN_ENV,
        nowMs,
      );

      const verified = verifyAdminSessionToken(
        token,
        TEST_ADMIN_ENV,
        nowMs + 1000,
      );
      expect(verified).toEqual({
        email: "admin@almuflihin.or.id",
        iat: nowMs,
        exp: nowMs + ADMIN_SESSION_TTL_SECONDS * 1000,
      });
    });

    it("rejects tampered payload, tampered signature, expired token, and wrong email", () => {
      const nowMs = 1_780_000_000_000;
      const token = createAdminSessionToken(
        "admin@almuflihin.or.id",
        TEST_ADMIN_ENV,
        nowMs,
      );
      const [payloadB64, sigB64] = token.split(".");

      const forgedPayload = Buffer.from(
        JSON.stringify({
          email: "admin@almuflihin.or.id",
          iat: nowMs,
          exp: nowMs + 999_999_999,
        }),
        "utf8",
      ).toString("base64url");

      expect(
        verifyAdminSessionToken(
          `${forgedPayload}.${sigB64}`,
          TEST_ADMIN_ENV,
          nowMs + 1000,
        ),
      ).toBeNull();

      const tamperedSig = `${sigB64?.slice(0, -1)}${sigB64?.endsWith("a") ? "b" : "a"}`;
      expect(
        verifyAdminSessionToken(
          `${payloadB64}.${tamperedSig}`,
          TEST_ADMIN_ENV,
          nowMs + 1000,
        ),
      ).toBeNull();

      expect(
        verifyAdminSessionToken(
          token,
          TEST_ADMIN_ENV,
          nowMs + ADMIN_SESSION_TTL_SECONDS * 1000,
        ),
      ).toBeNull();

      expect(
        verifyAdminSessionToken(
          token,
          { ...TEST_ADMIN_ENV, ADMIN_EMAIL: "berbeda@almuflihin.or.id" },
          nowMs + 1000,
        ),
      ).toBeNull();
    });

    it("throws on short or missing ADMIN_SESSION_SECRET and rejects verification", () => {
      expect(() =>
        createAdminSessionToken("admin@almuflihin.or.id", {
          ...TEST_ADMIN_ENV,
          ADMIN_SESSION_SECRET: "terlalu-pendek",
        }),
      ).toThrow();

      expect(() =>
        createAdminSessionToken("admin@almuflihin.or.id", {
          ...TEST_ADMIN_ENV,
          ADMIN_SESSION_SECRET: undefined,
        }),
      ).toThrow();

      const validToken = createAdminSessionToken(
        "admin@almuflihin.or.id",
        TEST_ADMIN_ENV,
      );
      expect(
        verifyAdminSessionToken(validToken, {
          ...TEST_ADMIN_ENV,
          ADMIN_SESSION_SECRET: "pendek",
        }),
      ).toBeNull();
    });

    it("extracts session from Cookie header via getAdminSessionFromRequest", () => {
      const token = createAdminSessionToken(
        "admin@almuflihin.or.id",
        TEST_ADMIN_ENV,
      );
      const request = new Request("https://almuflihin.or.id/api/admin/warta", {
        headers: {
          cookie: `other=1; ${ADMIN_SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
        },
      });
      const session = getAdminSessionFromRequest(request, TEST_ADMIN_ENV);
      expect(session?.email).toBe("admin@almuflihin.or.id");
    });
  });

  describe("verifySameOrigin", () => {
    it("allows matching host and x-forwarded-host", () => {
      const sameHostReq = new Request(
        "https://almuflihin.or.id/api/admin/psb",
        {
          method: "POST",
          headers: {
            host: "almuflihin.or.id",
            origin: "https://almuflihin.or.id",
          },
        },
      );
      expect(verifySameOrigin(sameHostReq)).toBe(true);

      const forwardedHostReq = new Request(
        "http://internal:3000/api/admin/psb",
        {
          method: "POST",
          headers: {
            host: "internal:3000",
            "x-forwarded-host": "staging.almuflihin.or.id, proxy.vercel.app",
            origin: "https://staging.almuflihin.or.id",
          },
        },
      );
      expect(verifySameOrigin(forwardedHostReq)).toBe(true);
    });

    it("rejects Origin: null, missing Origin, and cross-origin requests", () => {
      const nullOriginReq = new Request(
        "https://almuflihin.or.id/api/admin/psb",
        {
          method: "POST",
          headers: {
            host: "almuflihin.or.id",
            origin: "null",
          },
        },
      );
      expect(verifySameOrigin(nullOriginReq)).toBe(false);

      const missingOriginReq = new Request(
        "https://almuflihin.or.id/api/admin/psb",
        {
          method: "POST",
          headers: {
            host: "almuflihin.or.id",
          },
        },
      );
      expect(verifySameOrigin(missingOriginReq)).toBe(false);

      const crossOriginReq = new Request(
        "https://almuflihin.or.id/api/admin/psb",
        {
          method: "POST",
          headers: {
            host: "almuflihin.or.id",
            origin: "https://evil.example",
          },
        },
      );
      expect(verifySameOrigin(crossOriginReq)).toBe(false);
    });
  });

  describe("login rate limiter & /api/admin/login + /api/admin/logout", () => {
    it("blocks after 10 failures within window and resets on clearLoginFailures", () => {
      const key = "198.51.100.10";
      const baseMs = 1_780_000_000_000;

      for (let i = 0; i < 10; i += 1) {
        expect(checkLoginRateLimit(key, baseMs + i * 1000).allowed).toBe(true);
        recordLoginFailure(key, baseMs + i * 1000);
      }

      const blocked = checkLoginRateLimit(key, baseMs + 15_000);
      expect(blocked.allowed).toBe(false);
      expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

      clearLoginFailures(key);
      expect(checkLoginRateLimit(key, baseMs + 16_000).allowed).toBe(true);
    });

    it("returns 503 on POST /api/admin/login when admin env is unset", async () => {
      setTestAdminEnv({
        ADMIN_EMAIL: undefined,
        ADMIN_PASSWORD: undefined,
        ADMIN_SESSION_SECRET: undefined,
      });

      const response = await loginPost(
        new Request("https://almuflihin.or.id/api/admin/login", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            email: "admin@almuflihin.or.id",
            password: "SandiRahasiaPondok2026!",
          }),
        }),
      );

      expect(response.status).toBe(503);
      expect(response.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
      expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    });

    it("sets HttpOnly Secure SameSite=Lax session cookie on valid login and enforces 429 rate limit", async () => {
      const ip = "198.51.100.20";

      for (let i = 0; i < 10; i += 1) {
        const failed = await loginPost(
          new Request("https://almuflihin.or.id/api/admin/login", {
            method: "POST",
            headers: {
              "content-type": "application/json",
              "x-forwarded-for": ip,
            },
            body: JSON.stringify({
              email: "admin@almuflihin.or.id",
              password: "salah",
            }),
          }),
        );
        expect(failed.status).toBe(401);
      }

      const throttled = await loginPost(
        new Request("https://almuflihin.or.id/api/admin/login", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-forwarded-for": ip,
          },
          body: JSON.stringify({
            email: "admin@almuflihin.or.id",
            password: "SandiRahasiaPondok2026!",
          }),
        }),
      );
      expect(throttled.status).toBe(429);
      expect(throttled.headers.get("Retry-After")).toBeTruthy();

      const success = await loginPost(
        new Request("https://almuflihin.or.id/api/admin/login", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-forwarded-for": "198.51.100.30",
          },
          body: JSON.stringify({
            email: "ADMIN@almuflihin.or.id",
            password: "SandiRahasiaPondok2026!",
          }),
        }),
      );

      expect(success.status).toBe(200);
      const cookie = success.cookies.get(ADMIN_SESSION_COOKIE_NAME);
      expect(cookie).toBeDefined();
      expect(cookie?.httpOnly).toBe(true);
      expect(cookie?.sameSite).toBe("lax");
      expect(cookie?.path).toBe("/");
      expect(cookie?.maxAge).toBe(ADMIN_SESSION_TTL_SECONDS);
      expect(cookie?.secure).toBe(getAdminCookieOptions().secure);
      expect(verifyAdminSessionToken(cookie?.value)?.email).toBe(
        "admin@almuflihin.or.id",
      );
    });

    it("clears session cookie on same-origin POST /api/admin/logout and rejects cross-origin with 403", async () => {
      const crossOriginRes = await logoutPost(
        new NextRequest("https://almuflihin.or.id/api/admin/logout", {
          method: "POST",
          headers: {
            host: "almuflihin.or.id",
            origin: "https://evil.example",
          },
        }),
      );
      expect(crossOriginRes.status).toBe(403);
      expect(crossOriginRes.headers.get("X-Robots-Tag")).toBe(
        "noindex, nofollow",
      );
      expect(crossOriginRes.headers.get("Cache-Control")).toBe(
        "private, no-store",
      );
      expect(
        crossOriginRes.cookies.get(ADMIN_SESSION_COOKIE_NAME),
      ).toBeUndefined();

      const response = await logoutPost(
        new NextRequest("https://almuflihin.or.id/api/admin/logout", {
          method: "POST",
          headers: {
            host: "almuflihin.or.id",
            origin: "https://almuflihin.or.id",
          },
        }),
      );
      expect(response.status).toBe(200);
      expect(response.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
      expect(response.headers.get("Cache-Control")).toBe("private, no-store");

      const cookie = response.cookies.get(ADMIN_SESSION_COOKIE_NAME);
      expect(cookie).toBeDefined();
      expect(cookie?.value).toBe("");
      expect(cookie?.maxAge).toBe(0);
      expect(cookie?.httpOnly).toBe(true);
      expect(cookie?.sameSite).toBe("lax");
      expect(cookie?.path).toBe("/");
      expect(cookie?.secure).toBe(getAdminCookieOptions(0).secure);
    });
  });

  describe("src/proxy.ts", () => {
    it("sets noindex/no-store headers and redirects unauthenticated /admin to /admin/login", () => {
      const req = new NextRequest("https://almuflihin.or.id/admin");
      const res = proxy(req);

      expect(res.status).toBe(307);
      expect(res.headers.get("location")).toBe(
        "https://almuflihin.or.id/admin/login",
      );
      expect(res.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
      expect(res.headers.get("Cache-Control")).toBe("private, no-store");
    });

    it("allows /admin when valid session cookie is present and redirects /admin/login to /admin", () => {
      const token = createAdminSessionToken("admin@almuflihin.or.id");

      const adminReq = new NextRequest("https://almuflihin.or.id/admin", {
        headers: { cookie: `${ADMIN_SESSION_COOKIE_NAME}=${token}` },
      });
      const adminRes = proxy(adminReq);
      expect(adminRes.status).toBe(200);
      expect(adminRes.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");

      const loginPageReq = new NextRequest(
        "https://almuflihin.or.id/admin/login",
        {
          headers: { cookie: `${ADMIN_SESSION_COOKIE_NAME}=${token}` },
        },
      );
      const loginPageRes = proxy(loginPageReq);
      expect(loginPageRes.status).toBe(307);
      expect(loginPageRes.headers.get("location")).toBe(
        "https://almuflihin.or.id/admin",
      );
    });

    it("returns 401 on unauthenticated /api/admin/warta and allows POST /api/admin/upload with x-vercel-signature", async () => {
      const wartaReq = new NextRequest(
        "https://almuflihin.or.id/api/admin/warta",
      );
      const wartaRes = proxy(wartaReq);
      expect(wartaRes.status).toBe(401);
      expect(wartaRes.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
      expect(wartaRes.headers.get("Cache-Control")).toBe("private, no-store");

      const uploadNoSigReq = new NextRequest(
        "https://almuflihin.or.id/api/admin/upload",
        { method: "POST" },
      );
      expect(proxy(uploadNoSigReq).status).toBe(401);

      const uploadCallbackReq = new NextRequest(
        "https://almuflihin.or.id/api/admin/upload",
        {
          method: "POST",
          headers: { "x-vercel-signature": "sig_test_123" },
        },
      );
      const uploadCallbackRes = proxy(uploadCallbackReq);
      expect(uploadCallbackRes.status).toBe(200);
      expect(uploadCallbackRes.headers.get("X-Robots-Tag")).toBe(
        "noindex, nofollow",
      );
    });
  });
});
