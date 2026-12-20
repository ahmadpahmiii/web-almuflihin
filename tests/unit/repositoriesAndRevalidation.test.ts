import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GALERI_MOCK } from "@/data/mock/galeri.mock";
import { KONTAK_MOCK } from "@/data/mock/kontak.mock";
import { PENDIDIKAN_MOCK } from "@/data/mock/pendidikan.mock";
import { PRESTASI_MOCK } from "@/data/mock/prestasi.mock";
import { ANNOUNCEMENT_MOCK, PROFIL_MOCK } from "@/data/mock/profil.mock";
import { PSB_MOCK } from "@/data/mock/psb.mock";
import { AGENDA_MOCK, WARTA_MOCK } from "@/data/mock/warta.mock";
import {
  ADMIN_SESSION_COOKIE_NAME,
  createAdminSessionToken,
} from "@/shared/auth/adminAuth";
import {
  CMS_REVALIDATE_TAG_MAP,
  CMS_REVALIDATION_TARGETS,
  revalidateCmsTags,
} from "@/shared/db/revalidation";

const revalidateTagMock = vi.fn();
const cookieGetMock = vi.fn();
const getDbMock = vi.fn();

vi.mock("next/cache", () => ({
  revalidateTag: (...args: unknown[]) => revalidateTagMock(...args),
  unstable_cache: (fn: () => Promise<unknown>) => fn,
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    get: (name: string) => cookieGetMock(name),
  })),
}));

vi.mock("@/shared/db", () => ({
  getDb: () => getDbMock(),
}));

import { POST as seedPost } from "@/app/api/admin/seed/route";
import { getGaleriData } from "@/features/galeri/data/galeriRepository";
import { getKontakData } from "@/features/kontak/data/kontakRepository";
import {
  getBentoPillars,
  getPendidikanData,
} from "@/features/pendidikan/data/pendidikanRepository";
import {
  getAllPrestasi,
  getFeaturedPrestasi,
} from "@/features/prestasi/data/prestasiRepository";
import {
  getAnnouncement,
  getProfilPesantren,
} from "@/features/profil/data/profilRepository";
import { getPsbConfig } from "@/features/psb/data/psbRepository";
import {
  getAllAgenda,
  getAllWarta,
  getLatestWarta,
  getRelatedWarta,
  getWartaBySlug,
} from "@/features/warta/data/wartaRepository";

const ENV_KEYS = [
  "DATABASE_URL",
  "ADMIN_EMAIL",
  "ADMIN_PASSWORD",
  "ADMIN_SESSION_SECRET",
] as const;

const TEST_ADMIN_ENV = {
  ADMIN_EMAIL: "admin@almuflihin.or.id",
  ADMIN_PASSWORD: "SandiRahasiaPondok2026!",
  ADMIN_SESSION_SECRET: "almuflihin-session-secret-minimum-32-chars-2026",
};

let savedEnv: Record<string, string | undefined> = {};

function createThenableQuery(resolver: () => Promise<unknown[]>) {
  const builder = {
    from: () => builder,
    where: () => builder,
    orderBy: () => builder,
    limit: () => builder,
    // biome-ignore lint/suspicious/noThenProperty: Drizzle query builders are awaitable thenables.
    then: <TResult1 = unknown[], TResult2 = never>(
      onfulfilled?:
        | ((value: unknown[]) => TResult1 | PromiseLike<TResult1>)
        | null,
      onrejected?:
        | ((reason: unknown) => TResult2 | PromiseLike<TResult2>)
        | null,
    ) => resolver().then(onfulfilled, onrejected),
  };
  return builder;
}

function createFakeDb(options: {
  selectQueue?: Array<() => Promise<unknown[]>>;
  onInsert?: (values: unknown[]) => void;
}) {
  let selectIndex = 0;
  return {
    select: () =>
      createThenableQuery(async () => {
        const handler = options.selectQueue?.[selectIndex];
        selectIndex += 1;
        return handler ? handler() : [];
      }),
    insert: () => ({
      values: (values: unknown[]) => ({
        onConflictDoNothing: async () => {
          options.onInsert?.(values);
          return [];
        },
      }),
    }),
  };
}

async function assertAllRepositoriesReturnMockFallback(): Promise<void> {
  expect(await getProfilPesantren()).toEqual(PROFIL_MOCK);
  expect(await getAnnouncement()).toEqual(ANNOUNCEMENT_MOCK);
  expect(await getPendidikanData()).toEqual(PENDIDIKAN_MOCK);
  expect(await getBentoPillars()).toEqual(PENDIDIKAN_MOCK.bentoPillars);
  expect(await getAllPrestasi()).toHaveLength(PRESTASI_MOCK.length);
  expect(await getFeaturedPrestasi(3)).toHaveLength(
    PRESTASI_MOCK.filter((item) => item.featured).slice(0, 3).length,
  );
  expect(await getAllWarta()).toHaveLength(WARTA_MOCK.length);
  expect(await getLatestWarta(2)).toHaveLength(2);
  expect(await getWartaBySlug(WARTA_MOCK[0].slug)).toEqual(WARTA_MOCK[0]);
  expect(await getRelatedWarta(WARTA_MOCK[0].slug, 2)).toHaveLength(2);
  expect(await getAllAgenda()).toHaveLength(AGENDA_MOCK.length);
  expect(await getGaleriData()).toEqual(GALERI_MOCK);
  expect(await getPsbConfig()).toEqual(PSB_MOCK);
  expect(await getKontakData()).toEqual(KONTAK_MOCK);
}

describe("repositoriesAndRevalidation", () => {
  beforeEach(() => {
    savedEnv = {};
    for (const key of ENV_KEYS) {
      savedEnv[key] = process.env[key];
    }
    revalidateTagMock.mockReset();
    cookieGetMock.mockReset();
    getDbMock.mockReset();
    delete process.env.DATABASE_URL;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    for (const key of ENV_KEYS) {
      if (savedEnv[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = savedEnv[key];
      }
    }
  });

  describe("public repository mock fallback", () => {
    it("returns mock fallback across all 7 repositories when DATABASE_URL is unset", async () => {
      await assertAllRepositoriesReturnMockFallback();
      expect(getDbMock).not.toHaveBeenCalled();
    });

    it("returns mock fallback across all 7 repositories when database tables are empty", async () => {
      process.env.DATABASE_URL = "postgresql://user:pass@localhost:5432/test";
      getDbMock.mockImplementation(() => createFakeDb({ selectQueue: [] }));

      await assertAllRepositoriesReturnMockFallback();
    });

    it("returns mock fallback across all 7 repositories when database queries throw", async () => {
      process.env.DATABASE_URL = "postgresql://user:pass@localhost:5432/test";
      vi.spyOn(console, "error").mockImplementation(() => {});
      getDbMock.mockImplementation(() =>
        createFakeDb({
          selectQueue: [
            async () => {
              throw new Error("Neon connection timeout");
            },
          ],
        }),
      );

      await assertAllRepositoriesReturnMockFallback();
    });

    it("returns null (404) from getWartaBySlug when warta table has rows and slug is absent", async () => {
      process.env.DATABASE_URL = "postgresql://user:pass@localhost:5432/test";
      getDbMock.mockReturnValue(
        createFakeDb({
          selectQueue: [
            async () => [], // query by slug -> not found
            async () => [{ id: "warta-custom-1" }], // table has >= 1 row
          ],
        }),
      );

      const missing = await getWartaBySlug(WARTA_MOCK[0].slug);
      expect(missing).toBeNull();
    });

    it("supplies fallback VIDEO-01 MediaSlot in galeriRepository when Video YouTube thumbnail is null", async () => {
      process.env.DATABASE_URL = "postgresql://user:pass@localhost:5432/test";
      getDbMock.mockReturnValue(
        createFakeDb({
          selectQueue: [
            async () => [
              {
                id: "video-db-1",
                title: "Video Profil Pondok Terbaru",
                mediaType: "Video YouTube",
                category: "Kampus",
                capturedAt: "2026-09-01",
                photos: [],
                youtubeUrl: "https://youtu.be/06ADuXXme2Y",
                youtubeId: "06ADuXXme2Y",
                duration: "03:45",
                description: "Tayangan profil resmi.",
                thumbnail: null,
              },
            ],
          ],
        }),
      );

      const galeri = await getGaleriData();
      expect(galeri.videos).toHaveLength(1);
      expect(galeri.videos[0]?.thumbnail).toEqual({
        shotId: "VIDEO-01",
        aspectRatio: "16:9",
        subject: "Video Profil Pondok Terbaru",
        alt: "Video Profil Pondok Terbaru",
      });
    });
  });

  describe("revalidateCmsTags", () => {
    it("invokes revalidateTag(tag, 'max') for every entity type and seed", () => {
      for (const target of CMS_REVALIDATION_TARGETS) {
        revalidateTagMock.mockClear();
        const tags = revalidateCmsTags(target);
        const expected = [...CMS_REVALIDATE_TAG_MAP[target]];

        expect(tags).toEqual(expected);
        expect(revalidateTagMock).toHaveBeenCalledTimes(expected.length);
        for (const tag of expected) {
          expect(revalidateTagMock).toHaveBeenCalledWith(tag, "max");
        }
      }
    });
  });

  describe("POST /api/admin/seed", () => {
    it("rejects unauthenticated requests with 401", async () => {
      process.env.ADMIN_EMAIL = TEST_ADMIN_ENV.ADMIN_EMAIL;
      process.env.ADMIN_PASSWORD = TEST_ADMIN_ENV.ADMIN_PASSWORD;
      process.env.ADMIN_SESSION_SECRET = TEST_ADMIN_ENV.ADMIN_SESSION_SECRET;
      cookieGetMock.mockReturnValue(undefined);

      const res = await seedPost(
        new Request("https://almuflihin.or.id/api/admin/seed", {
          method: "POST",
          headers: {
            host: "almuflihin.or.id",
            origin: "https://almuflihin.or.id",
          },
        }),
      );

      expect(res.status).toBe(401);
      expect(revalidateTagMock).not.toHaveBeenCalled();
    });

    it("seeds all mock collections and singletons and revalidates seed tags when authenticated", async () => {
      process.env.DATABASE_URL = "postgresql://user:pass@localhost:5432/test";
      process.env.ADMIN_EMAIL = TEST_ADMIN_ENV.ADMIN_EMAIL;
      process.env.ADMIN_PASSWORD = TEST_ADMIN_ENV.ADMIN_PASSWORD;
      process.env.ADMIN_SESSION_SECRET = TEST_ADMIN_ENV.ADMIN_SESSION_SECRET;

      const token = createAdminSessionToken(
        TEST_ADMIN_ENV.ADMIN_EMAIL,
        TEST_ADMIN_ENV,
      );
      cookieGetMock.mockImplementation((name: string) =>
        name === ADMIN_SESSION_COOKIE_NAME ? { value: token } : undefined,
      );

      const insertedBatches: number[] = [];
      getDbMock.mockReturnValue(
        createFakeDb({
          onInsert: (values) => {
            insertedBatches.push(values.length);
          },
        }),
      );

      const res = await seedPost(
        new Request("https://almuflihin.or.id/api/admin/seed", {
          method: "POST",
          headers: {
            host: "almuflihin.or.id",
            origin: "https://almuflihin.or.id",
          },
        }),
      );

      expect(res.status).toBe(200);
      const body = (await res.json()) as {
        data: {
          wartaCount: number;
          agendaCount: number;
          prestasiCount: number;
          galeriCount: number;
          settingsCount: number;
          revalidatedTags: string[];
        };
      };

      expect(body.data.wartaCount).toBe(WARTA_MOCK.length);
      expect(body.data.agendaCount).toBe(AGENDA_MOCK.length);
      expect(body.data.prestasiCount).toBe(PRESTASI_MOCK.length);
      expect(body.data.galeriCount).toBe(
        GALERI_MOCK.photos.length + GALERI_MOCK.videos.length,
      );
      expect(body.data.settingsCount).toBe(5);
      expect(insertedBatches).toEqual([
        WARTA_MOCK.length,
        AGENDA_MOCK.length,
        PRESTASI_MOCK.length,
        GALERI_MOCK.photos.length + GALERI_MOCK.videos.length,
        5,
      ]);

      expect(body.data.revalidatedTags).toEqual([
        ...CMS_REVALIDATE_TAG_MAP.seed,
      ]);
      for (const tag of CMS_REVALIDATE_TAG_MAP.seed) {
        expect(revalidateTagMock).toHaveBeenCalledWith(tag, "max");
      }
    });
  });
});
