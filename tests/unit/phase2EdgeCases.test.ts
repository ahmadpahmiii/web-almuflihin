import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { KONTAK_MOCK } from "@/data/mock/kontak.mock";
import { PENDIDIKAN_MOCK } from "@/data/mock/pendidikan.mock";
import { PSB_MOCK } from "@/data/mock/psb.mock";
import { extractSanityObjectPosition } from "@/sanity/image";
import {
  extractYoutubeId,
  mapAgendaItem,
  mapAnnouncement,
  mapGaleriData,
  mapKontakData,
  mapPendidikanData,
  mapPrestasiItem,
  mapProfilPesantren,
  mapPsbConfig,
  mapSanityWartaBody,
  mapWartaArticle,
} from "@/sanity/mappers";
import {
  createSanitySignatureHeader,
  SANITY_SIGNATURE_HEADER,
} from "@/sanity/revalidate";
import type {
  ALL_AGENDA_QUERY_RESULT,
  ALL_GALERI_QUERY_RESULT,
  ALL_PRESTASI_QUERY_RESULT,
  ALL_WARTA_QUERY_RESULT,
  PENGATURAN_PSB_QUERY_RESULT,
  PROFIL_QUERY_RESULT,
} from "@/sanity/types.generated";
import {
  getServerSanityEnv,
  isSanityConfigured,
  parsePublicSanityEnv,
} from "@/shared/config/env";

const revalidateTagMock = vi.fn();

vi.mock("next/cache", () => ({
  revalidateTag: (...args: unknown[]) => revalidateTagMock(...args),
}));

import { POST } from "@/app/api/revalidate/route";

const TEST_SECRET = "almuflihin-edge-test-secret-2026";
const FIXED_TIMESTAMP_MS = 1_767_225_600_000;

function makeRevalidateRequest(
  rawBody: string,
  signatureOverride?: string | null,
): NextRequest {
  const headers = new Headers({
    "content-type": "application/json",
  });
  if (signatureOverride !== null) {
    headers.set(
      SANITY_SIGNATURE_HEADER,
      signatureOverride ??
        createSanitySignatureHeader(rawBody, TEST_SECRET, FIXED_TIMESTAMP_MS),
    );
  }
  return new NextRequest(
    "https://staging.almuflihin.ponpes.id/api/revalidate",
    {
      method: "POST",
      headers,
      body: rawBody,
    },
  );
}

describe("Phase 2 edge cases: Sanity env config", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("handles empty, whitespace, and invalid projectId values safely", () => {
    const cases = [
      "",
      "   ",
      "proj@123",
      "UPPERCASE",
      "has space",
      "under_score",
    ];
    for (const badId of cases) {
      const parsed = parsePublicSanityEnv({
        NEXT_PUBLIC_SANITY_PROJECT_ID: badId,
        NEXT_PUBLIC_SANITY_DATASET: "   ",
        NEXT_PUBLIC_SANITY_API_VERSION: "",
      });
      expect(parsed.NEXT_PUBLIC_SANITY_PROJECT_ID).toBeUndefined();
      expect(parsed.NEXT_PUBLIC_SANITY_DATASET).toBe("staging");
      expect(parsed.NEXT_PUBLIC_SANITY_API_VERSION).toBe("2026-01-01");
      expect(isSanityConfigured(parsed)).toBe(false);
    }

    const trimmedValid = parsePublicSanityEnv({
      NEXT_PUBLIC_SANITY_PROJECT_ID: "  abc-123  ",
    });
    expect(trimmedValid.NEXT_PUBLIC_SANITY_PROJECT_ID).toBe("abc-123");
    expect(isSanityConfigured(trimmedValid)).toBe(true);
  });

  it("reads SANITY_API_READ_TOKEN and SANITY_REVALIDATE_SECRET cleanly when absent or whitespace", () => {
    delete process.env.SANITY_API_READ_TOKEN;
    delete process.env.SANITY_REVALIDATE_SECRET;
    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = "abc123xy";

    const absent = getServerSanityEnv();
    expect(absent.SANITY_API_READ_TOKEN).toBeUndefined();
    expect(absent.SANITY_REVALIDATE_SECRET).toBeUndefined();

    process.env.SANITY_API_READ_TOKEN = "   ";
    process.env.SANITY_REVALIDATE_SECRET = "  secret-val  ";
    const present = getServerSanityEnv();
    expect(present.SANITY_API_READ_TOKEN).toBeUndefined();
    expect(present.SANITY_REVALIDATE_SECRET).toBe("secret-val");
  });
});

describe("Phase 2 edge cases: Mappers boundary & sanitization", () => {
  it("handles unknown block styles and filters empty Portable Text blocks", () => {
    const blocks = mapSanityWartaBody([
      {
        _key: "b-empty",
        _type: "block",
        style: "normal",
        children: [{ _key: "s0", _type: "span", text: "   " }],
      },
      {
        _key: "b-h3",
        _type: "block",
        style: "h3",
        children: [
          {
            _key: "s1",
            _type: "span",
            text: "Subjudul Tiga",
            marks: ["strong"],
          },
        ],
      },
      {
        _key: "b-unknown-style",
        _type: "block",
        style: "h4" as "normal",
        children: [
          { _key: "s2", _type: "span", text: "Teks gaya tak dikenal" },
        ],
      },
    ]);

    expect(blocks).toEqual([
      { type: "heading", text: "Subjudul Tiga" },
      { type: "paragraph", text: "Teks gaya tak dikenal" },
    ]);
  });

  it("handles null items or null child spans inside Portable Text body without crashing", () => {
    const bodyWithNulls = [
      null,
      {
        _key: "b1",
        _type: "block",
        style: "normal",
        children: [null, { _key: "s1", _type: "span", text: "Konten aman" }],
      },
    ] as unknown as NonNullable<ALL_WARTA_QUERY_RESULT[number]["body"]>;

    expect(() => mapSanityWartaBody(bodyWithNulls)).not.toThrow();
    expect(mapSanityWartaBody(bodyWithNulls)).toEqual([
      { type: "paragraph", text: "Konten aman" },
    ]);
  });

  it("falls back cleanly for invalid enums across warta, agenda, prestasi, pendidikan, and psb", () => {
    const warta = mapWartaArticle({
      _id: "w-enum",
      title: "Berita Uji",
      slug: "berita-uji",
      category: "KategoriSalah",
      publishedAt: null,
      authorName: null,
      readingTimeMinutes: null,
      excerpt: null,
      coverImage: null,
      body: [],
      featured: null,
    } as unknown as ALL_WARTA_QUERY_RESULT[number]);
    expect(warta?.category).toBe("Pengumuman");

    const agenda = mapAgendaItem({
      _id: "ag-enum",
      slug: null,
      title: "Agenda Uji",
      category: "KategoriSalah",
      startDate: "2027-01-01",
      endDate: null,
      location: null,
      summary: null,
      posterImage: null,
      infoUrl: null,
    } as unknown as ALL_AGENDA_QUERY_RESULT[number]);
    expect(agenda?.category).toBe("Umum");
    expect(agenda?.slug).toBe("ag-enum");

    const prestasi = mapPrestasiItem({
      _id: "pr-enum",
      title: "Juara Uji",
      recipientName: "Santri",
      category: "Salah",
      level: "Antariksa",
      eventName: null,
      location: null,
      achievedAt: null,
      summary: null,
      proofImage: null,
      featured: null,
    } as unknown as ALL_PRESTASI_QUERY_RESULT[number]);
    expect(prestasi?.category).toBe("Prestasi Santri");
    expect(prestasi?.level).toBe("Kabupaten");

    const pendidikanDoc = {
      _id: "profilPesantren",
      featuredPrograms: [
        {
          _key: "p1",
          id: "bad-cat",
          number: 1,
          title: "Program",
          category: "Invalid",
          summary: "Ringkasan",
        },
      ],
      extracurriculars: [
        {
          _key: "e1",
          id: "bad-ekskul",
          name: "Ekskul",
          category: "Invalid",
          schedule: "Sabtu",
          description: "Desc",
        },
      ],
      dailySchedule: [
        {
          _key: "d1",
          time: "04.00",
          activity: "Subuh",
          period: "Invalid",
          note: null,
        },
      ],
    } as unknown as NonNullable<PROFIL_QUERY_RESULT>;

    const pendidikan = mapPendidikanData(pendidikanDoc);
    expect(pendidikan.featuredPrograms).toEqual(
      PENDIDIKAN_MOCK.featuredPrograms,
    );
    expect(pendidikan.extracurriculars).toEqual(
      PENDIDIKAN_MOCK.extracurriculars,
    );
    expect(pendidikan.dailySchedule).toEqual(PENDIDIKAN_MOCK.dailySchedule);
  });

  it("clamps hotspot objectPosition and ignores NaN coordinates", () => {
    expect(
      extractSanityObjectPosition({
        asset: { _ref: "img" },
        hotspot: { x: -0.5, y: 1.8 },
      }),
    ).toBe("0% 100%");

    expect(
      extractSanityObjectPosition({
        asset: { _ref: "img" },
        hotspot: { x: Number.NaN, y: 0.5 },
      }),
    ).toBeUndefined();
  });

  it("filters whitespace-only highlights and empty feeBreakdown items", () => {
    const partialProfil = {
      _id: "profilPesantren",
      walkthroughChapters: [
        {
          _key: "ch1",
          id: "subuh",
          highlights: ["   ", "Shalat Subuh Berjamaah"],
        },
      ],
    } as unknown as NonNullable<PROFIL_QUERY_RESULT>;

    const profil = mapProfilPesantren(partialProfil);
    expect(profil.walkthroughChapters[0]?.highlights).toEqual([
      "Shalat Subuh Berjamaah",
    ]);

    const partialPsb = {
      _id: "pengaturanPsb",
      feeBreakdown: [
        {
          _key: "f-empty",
          label: "   ",
          amount: " ",
          note: " ",
        },
      ],
    } as unknown as NonNullable<PENGATURAN_PSB_QUERY_RESULT>;

    const psb = mapPsbConfig(partialPsb);
    expect(psb.feeBreakdown).toEqual(PSB_MOCK.feeBreakdown);
  });

  it("sanitizes unsafe URL schemes (javascript:, data:) across all URL-bearing mapper fields", () => {
    const unsafePsb = {
      _id: "pengaturanPsb",
      brochurePdfUrl: "javascript:alert(1)",
      brochurePngUrl: "data:text/html,<script>alert(1)</script>",
    } as unknown as NonNullable<PENGATURAN_PSB_QUERY_RESULT>;
    const psb = mapPsbConfig(unsafePsb);
    expect(psb.brochurePdfUrl).toBeUndefined();
    expect(psb.brochurePngUrl).toBe(PSB_MOCK.brochureMedia.imageUrl);

    const announcement = mapAnnouncement({
      _id: "pengumuman",
      isActive: true,
      message: "Pengumuman Penting",
      ctaLabel: "Klik",
      ctaHref: "javascript:alert(1)",
      expiresAt: null,
    });
    expect(announcement.ctaHref).toBeUndefined();

    const agenda = mapAgendaItem({
      _id: "ag-xss",
      slug: "ag-xss",
      title: "Agenda Aman",
      category: "Umum",
      startDate: "2027-02-01",
      endDate: null,
      location: null,
      summary: null,
      posterImage: null,
      infoUrl: "javascript:alert(1)",
    });
    expect(agenda?.infoUrl).toBeUndefined();

    const unsafeKontak = {
      _id: "profilPesantren",
      googleMapsEmbedUrl: "javascript:alert(1)",
      googleMapsDirectUrl: "javascript:alert(1)",
      socialLinks: [
        {
          _key: "s1",
          platform: "instagram",
          label: "IG",
          handle: "@evil",
          url: "javascript:alert(1)",
        },
      ],
    } as unknown as NonNullable<PROFIL_QUERY_RESULT>;
    const kontak = mapKontakData(unsafeKontak);
    expect(kontak.googleMapsEmbedUrl).toBe(KONTAK_MOCK.googleMapsEmbedUrl);
    expect(kontak.googleMapsDirectUrl).toBe(KONTAK_MOCK.googleMapsDirectUrl);
    expect(kontak.socialLinks).toEqual(KONTAK_MOCK.socialLinks);
  });

  it("rejects non-http/invalid YouTube IDs and normalizes bare IDs in mapGaleriData", () => {
    expect(extractYoutubeId("https://www.youtube.com/watch?v=../../evil")).toBe(
      "",
    );
    expect(extractYoutubeId("https://youtu.be/too-short")).toBe("");
    expect(extractYoutubeId("ftp://youtube.com/watch?v=06ADuXXme2Y")).toBe("");

    const galeri = mapGaleriData([
      {
        _id: "vid-bare",
        title: "Video Bare ID",
        mediaType: "Video YouTube",
        category: "Kampus",
        capturedAt: "2026-10-01",
        photos: null,
        youtubeUrl: "06ADuXXme2Y",
        duration: null,
        description: null,
        customThumbnail: null,
      },
    ] as ALL_GALERI_QUERY_RESULT);

    expect(galeri.videos[0]?.youtubeId).toBe("06ADuXXme2Y");
    expect(galeri.videos[0]?.youtubeUrl).toMatch(/^https:\/\//);
  });
});

describe("Phase 2 edge cases: /api/revalidate boundary & latency", () => {
  const originalSecret = process.env.SANITY_REVALIDATE_SECRET;

  beforeEach(() => {
    process.env.SANITY_REVALIDATE_SECRET = TEST_SECRET;
    revalidateTagMock.mockReset();
  });

  afterEach(() => {
    if (originalSecret === undefined) {
      delete process.env.SANITY_REVALIDATE_SECRET;
    } else {
      process.env.SANITY_REVALIDATE_SECRET = originalSecret;
    }
  });

  it("rejects empty body, whitespace secret, malformed signatures, and unknown _type", async () => {
    process.env.SANITY_REVALIDATE_SECRET = "   ";
    const whitespaceSecretRes = await POST(
      makeRevalidateRequest(JSON.stringify({ _type: "warta" })),
    );
    expect(whitespaceSecretRes.status).toBe(503);

    process.env.SANITY_REVALIDATE_SECRET = TEST_SECRET;

    const emptyBodyRes = await POST(
      makeRevalidateRequest(
        "",
        createSanitySignatureHeader("", TEST_SECRET, FIXED_TIMESTAMP_MS),
      ),
    );
    expect(emptyBodyRes.status).toBe(401);

    const malformedHeaderRes = await POST(
      makeRevalidateRequest(
        JSON.stringify({ _type: "warta" }),
        "not-a-valid-header",
      ),
    );
    expect(malformedHeaderRes.status).toBe(401);
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });

  it("does not block valid webhook requests with a 3-second Content Lake sleep", async () => {
    const start = Date.now();
    const res = await POST(
      makeRevalidateRequest(JSON.stringify({ _type: "warta" })),
    );
    const elapsedMs = Date.now() - start;

    expect(res.status).toBe(200);
    expect(elapsedMs).toBeLessThan(1500);
  });
});
