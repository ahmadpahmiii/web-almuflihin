import { afterEach, describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { getSiteUrl, isProductionIndexingEnabled } from "@/shared/config/site";

const originalEnv = {
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  VERCEL_ENV: process.env.VERCEL_ENV,
  VERCEL_PROJECT_PRODUCTION_URL: process.env.VERCEL_PROJECT_PRODUCTION_URL,
  VERCEL_URL: process.env.VERCEL_URL,
  DATABASE_URL: process.env.DATABASE_URL,
};

afterEach(() => {
  for (const [key, value] of Object.entries(originalEnv)) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
});

describe("site SEO configuration", () => {
  it("resolves site URL with explicit override, Vercel production URL, preview URL, and default", () => {
    expect(
      getSiteUrl({ NEXT_PUBLIC_SITE_URL: "https://almuflihin.ponpes.id/" }),
    ).toBe("https://almuflihin.ponpes.id");

    expect(
      getSiteUrl({
        VERCEL_ENV: "production",
        VERCEL_PROJECT_PRODUCTION_URL: "web-almuflihin.vercel.app",
        VERCEL_URL: "web-almuflihin-abc.vercel.app",
      }),
    ).toBe("https://web-almuflihin.vercel.app");

    expect(
      getSiteUrl({
        VERCEL_ENV: "preview",
        VERCEL_URL: "web-almuflihin-git-develop.vercel.app",
      }),
    ).toBe("https://web-almuflihin-git-develop.vercel.app");

    expect(getSiteUrl({})).toBe("https://web-almuflihin.vercel.app");
  });

  it("enables indexing only on Vercel production", () => {
    expect(isProductionIndexingEnabled({ VERCEL_ENV: "production" })).toBe(
      true,
    );
    expect(isProductionIndexingEnabled({ VERCEL_ENV: "preview" })).toBe(false);
    expect(isProductionIndexingEnabled({ VERCEL_ENV: "development" })).toBe(
      false,
    );
    expect(isProductionIndexingEnabled({})).toBe(false);
  });

  it("blocks crawlers on staging/preview and allows public routes on production", () => {
    process.env.VERCEL_ENV = "preview";
    expect(robots()).toEqual({
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    });

    process.env.VERCEL_ENV = "production";
    process.env.VERCEL_PROJECT_PRODUCTION_URL = "web-almuflihin.vercel.app";
    delete process.env.NEXT_PUBLIC_SITE_URL;
    expect(robots()).toEqual({
      rules: {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api/"],
      },
      sitemap: "https://web-almuflihin.vercel.app/sitemap.xml",
    });
  });

  it("generates sitemap with all 8 public routes and warta detail slugs, excluding /admin", async () => {
    delete process.env.DATABASE_URL;
    process.env.VERCEL_ENV = "production";
    process.env.VERCEL_PROJECT_PRODUCTION_URL = "web-almuflihin.vercel.app";
    delete process.env.NEXT_PUBLIC_SITE_URL;

    const entries = await sitemap();
    const urls = entries.map((entry) => entry.url);

    expect(urls).toContain("https://web-almuflihin.vercel.app");
    expect(urls).toContain("https://web-almuflihin.vercel.app/profil");
    expect(urls).toContain("https://web-almuflihin.vercel.app/pendidikan");
    expect(urls).toContain("https://web-almuflihin.vercel.app/prestasi");
    expect(urls).toContain("https://web-almuflihin.vercel.app/warta");
    expect(urls).toContain("https://web-almuflihin.vercel.app/galeri");
    expect(urls).toContain("https://web-almuflihin.vercel.app/psb");
    expect(urls).toContain("https://web-almuflihin.vercel.app/kontak");
    expect(urls.some((url) => url.includes("/warta/"))).toBe(true);
    expect(urls.some((url) => url.includes("/admin"))).toBe(false);
  });
});
