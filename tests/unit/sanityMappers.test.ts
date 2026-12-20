import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { GALERI_MOCK } from "@/data/mock/galeri.mock";
import { KONTAK_MOCK } from "@/data/mock/kontak.mock";
import { PENDIDIKAN_MOCK } from "@/data/mock/pendidikan.mock";
import { ANNOUNCEMENT_MOCK, PROFIL_MOCK } from "@/data/mock/profil.mock";
import { PSB_MOCK } from "@/data/mock/psb.mock";
import { getGaleriData } from "@/features/galeri/data/galeriRepository";
import { getKontakData } from "@/features/kontak/data/kontakRepository";
import { getPendidikanData } from "@/features/pendidikan/data/pendidikanRepository";
import { getAllPrestasi } from "@/features/prestasi/data/prestasiRepository";
import {
  getAnnouncement,
  getProfilPesantren,
} from "@/features/profil/data/profilRepository";
import { getPsbConfig } from "@/features/psb/data/psbRepository";
import {
  getAllAgenda,
  getAllWarta,
} from "@/features/warta/data/wartaRepository";
import {
  extractYoutubeId,
  mapAgendaItem,
  mapAgendaList,
  mapAnnouncement,
  mapGaleriData,
  mapKontakData,
  mapMediaSlot,
  mapPendidikanData,
  mapPrestasiItem,
  mapPrestasiList,
  mapProfilPesantren,
  mapPsbConfig,
  mapSanityWartaBody,
  mapWartaArticle,
  mapWartaList,
} from "@/sanity/mappers";
import type {
  ALL_AGENDA_QUERY_RESULT,
  ALL_GALERI_QUERY_RESULT,
  ALL_PRESTASI_QUERY_RESULT,
  ALL_WARTA_QUERY_RESULT,
  PENGATURAN_PSB_QUERY_RESULT,
  PROFIL_QUERY_RESULT,
} from "@/sanity/types.generated";
import { isSanityConfigured, parsePublicSanityEnv } from "@/shared/config/env";

const mockImageResolver = () =>
  "https://cdn.sanity.io/images/proj/staging/img.jpg";

describe("Sanity environment configuration & fallback guard", () => {
  it("validates public Sanity env with defaults and rejects invalid projectId", () => {
    const emptyEnv = parsePublicSanityEnv({});
    expect(emptyEnv).toEqual({
      NEXT_PUBLIC_SANITY_PROJECT_ID: undefined,
      NEXT_PUBLIC_SANITY_DATASET: "staging",
      NEXT_PUBLIC_SANITY_API_VERSION: "2026-01-01",
    });
    expect(isSanityConfigured(emptyEnv)).toBe(false);

    const invalidEnv = parsePublicSanityEnv({
      NEXT_PUBLIC_SANITY_PROJECT_ID: "INVALID_UPPERCASE!",
    });
    expect(invalidEnv.NEXT_PUBLIC_SANITY_PROJECT_ID).toBeUndefined();
    expect(isSanityConfigured(invalidEnv)).toBe(false);

    const validEnv = parsePublicSanityEnv({
      NEXT_PUBLIC_SANITY_PROJECT_ID: "abc123xy",
      NEXT_PUBLIC_SANITY_DATASET: "production",
      NEXT_PUBLIC_SANITY_API_VERSION: "2026-05-01",
    });
    expect(validEnv).toEqual({
      NEXT_PUBLIC_SANITY_PROJECT_ID: "abc123xy",
      NEXT_PUBLIC_SANITY_DATASET: "production",
      NEXT_PUBLIC_SANITY_API_VERSION: "2026-05-01",
    });
    expect(isSanityConfigured(validEnv)).toBe(true);
  });
});

describe("Sanity-to-domain mappers (all 7 schemas)", () => {
  it("maps media slot with custom URL resolver, hotspot objectPosition, and fallback fields", () => {
    const mapped = mapMediaSlot(
      {
        asset: { _ref: "image-abc-1200x900-jpg" },
        hotspot: { x: 0.25, y: 0.8 },
        alt: "Foto Kampus Baru",
      },
      PROFIL_MOCK.heroMedia,
      { resolveImageUrl: mockImageResolver },
    );

    expect(mapped.imageUrl).toBe(
      "https://cdn.sanity.io/images/proj/staging/img.jpg",
    );
    expect(mapped.objectPosition).toBe("25% 80%");
    expect(mapped.alt).toBe("Foto Kampus Baru");
    expect(mapped.shotId).toBe(PROFIL_MOCK.heroMedia.shotId);
    expect(mapped.aspectRatio).toBe(PROFIL_MOCK.heroMedia.aspectRatio);

    const directUrlSlot = mapMediaSlot(
      {
        asset: { url: "https://cdn.sanity.io/images/proj/staging/direct.jpg" },
      },
      PROFIL_MOCK.heroMedia,
    );
    expect(directUrlSlot.imageUrl).toBe(
      "https://cdn.sanity.io/images/proj/staging/direct.jpg",
    );

    expect(mapMediaSlot(null, PROFIL_MOCK.heroMedia)).toEqual(
      PROFIL_MOCK.heroMedia,
    );
  });

  it("maps pengumuman singleton and falls back to ANNOUNCEMENT_MOCK when null or empty", () => {
    expect(mapAnnouncement(null)).toEqual(ANNOUNCEMENT_MOCK);
    expect(
      mapAnnouncement({
        _id: "pengumuman",
        isActive: true,
        message: "   ",
        ctaLabel: null,
        ctaHref: null,
        expiresAt: null,
      }),
    ).toEqual(ANNOUNCEMENT_MOCK);

    expect(
      mapAnnouncement({
        _id: "pengumuman",
        isActive: false,
        message: "  Libur Awal Ramadhan dimulai besok. ",
        ctaLabel: "  Info Jadwal ",
        ctaHref: "/warta",
        expiresAt: "2027-03-01",
      }),
    ).toEqual({
      isActive: false,
      message: "Libur Awal Ramadhan dimulai besok.",
      ctaLabel: "Info Jadwal",
      ctaHref: "/warta",
      expiresAt: "2027-03-01",
    });
  });

  it("maps profilPesantren, pendidikanData, and kontakData with per-field defaults", () => {
    expect(mapProfilPesantren(null)).toEqual(PROFIL_MOCK);
    expect(mapPendidikanData(null)).toEqual(PENDIDIKAN_MOCK);
    expect(mapKontakData(null)).toEqual(KONTAK_MOCK);

    const partialProfilDoc: NonNullable<PROFIL_QUERY_RESULT> = {
      _id: "profilPesantren",
      institutionName: "Pondok Pesantren Al-Muflihin Cirebon",
      arabicName: null,
      arabicGreeting: null,
      tagline: "Mencetak Generasi Berilmu dan Beradab",
      shortSummary: null,
      foundedYear: 2003,
      heroMedia: {
        _type: "mediaSlot",
        asset: { _ref: "image-hero-1200x900-jpg", _type: "reference" },
        alt: "Gerbang Utama",
      },
      courtyardHotspots: null,
      stats: [
        { _key: "s1", label: "Santri Aktif", value: "710", unit: "Santri" },
      ],
      walkthroughTitle: null,
      walkthroughSubtitle: null,
      walkthroughChapters: null,
      historyTitle: null,
      historyParagraphs: null,
      historyMedia: null,
      vision: null,
      missions: null,
      pancaJiwa: null,
      mottos: null,
      leadership: null,
      facilities: null,
      overviewTitle: "Sistem Pendidikan TMI Terpadu",
      overviewSummary: null,
      pendidikanHeaderMedia: null,
      stages: null,
      bentoPillars: null,
      featuredPrograms: [
        {
          _key: "p1",
          id: "tahfidz-1",
          number: 1,
          title: "Tahfidzul Qur'an",
          category: "Al-Qur'an & Ibadah",
          summary: "Program hafalan Al-Qur'an harian bersanad.",
        },
        {
          _key: "p-invalid",
          id: "bad",
          number: 2,
          title: "",
          category: "Al-Qur'an & Ibadah",
          summary: "Should be filtered out",
        },
      ],
      extracurriculars: null,
      dailySchedule: null,
      address: "Jl. Raya Gebang Ilir No. 1",
      postalCode: null,
      officeHours: null,
      phoneDisplay: null,
      whatsappNumber: "6282100001111",
      email: null,
      googleMapsEmbedUrl: null,
      googleMapsDirectUrl: null,
      socialLinks: [
        {
          _key: "soc-1",
          platform: "instagram",
          label: "Instagram Resmi",
          handle: "@almuflihin",
          url: "https://instagram.com/almuflihin",
        },
      ],
      faqs: [
        {
          _key: "f1",
          id: "faq-cms-1",
          question: "Apakah ada asrama putri?",
          answer: "Ya, terpisah penuh dari asrama putra.",
        },
      ],
    };

    const profil = mapProfilPesantren(partialProfilDoc, {
      resolveImageUrl: mockImageResolver,
    });
    expect(profil.institutionName).toBe("Pondok Pesantren Al-Muflihin Cirebon");
    expect(profil.arabicName).toBe(PROFIL_MOCK.arabicName);
    expect(profil.heroMedia.imageUrl).toBe(
      "https://cdn.sanity.io/images/proj/staging/img.jpg",
    );
    expect(profil.stats).toEqual([
      { label: "Santri Aktif", value: "710", unit: "Santri" },
    ]);
    expect(profil.walkthroughChapters).toEqual(PROFIL_MOCK.walkthroughChapters);

    const pendidikan = mapPendidikanData(partialProfilDoc);
    expect(pendidikan.overviewTitle).toBe("Sistem Pendidikan TMI Terpadu");
    expect(pendidikan.overviewSummary).toBe(PENDIDIKAN_MOCK.overviewSummary);
    expect(pendidikan.featuredPrograms).toHaveLength(1);
    expect(pendidikan.featuredPrograms[0]?.title).toBe("Tahfidzul Qur'an");

    const kontak = mapKontakData(partialProfilDoc);
    expect(kontak.address).toBe("Jl. Raya Gebang Ilir No. 1");
    expect(kontak.whatsappNumber).toBe("6282100001111");
    expect(kontak.email).toBe(KONTAK_MOCK.email);
    expect(kontak.faqs).toHaveLength(1);
  });

  it("maps pengaturanPsb including brochure asset URLs and wave status fallback", () => {
    expect(mapPsbConfig(null)).toEqual(PSB_MOCK);

    const doc: NonNullable<PENGATURAN_PSB_QUERY_RESULT> = {
      _id: "pengaturanPsb",
      academicYear: "2028/2029",
      isOpen: true,
      statusBadgeText: "Gelombang 1 Dibuka",
      summary: "Pendaftaran dibuka.",
      waves: [
        {
          _key: "w1",
          id: "gel-1",
          name: "Gelombang 1",
          dateRangeLabel: "1 Sep · 30 Nov",
          startDate: "2028-09-01",
          endDate: "2028-11-30",
          status: "Dibuka",
          note: "Pendaftaran awal",
        },
      ],
      registrationFeeText: "Rp 300.000",
      feeBreakdown: null,
      requirements: ["Fotokopi KK", "  "],
      brochureHighlights: null,
      brochurePdfUrl: "https://cdn.sanity.io/files/proj/staging/brosur.pdf",
      brochurePdfLabel: "Unduh PDF 2028",
      brochurePng: {
        _type: "mediaSlot",
        asset: { _ref: "image-brosur-900x1200-png", _type: "reference" },
      },
      brochurePngUrl: "https://cdn.sanity.io/images/proj/staging/brosur.png",
      brochurePngLabel: null,
      panitiaWhatsapp: "6282120275420",
      panitiaDisplayPhone: null,
      panitiaLabel: null,
    };

    const psb = mapPsbConfig(doc, { resolveImageUrl: mockImageResolver });
    expect(psb.academicYear).toBe("2028/2029");
    expect(psb.waves).toHaveLength(1);
    expect(psb.requirements).toEqual(["Fotokopi KK"]);
    expect(psb.brochurePdfUrl).toBe(
      "https://cdn.sanity.io/files/proj/staging/brosur.pdf",
    );
    expect(psb.brochurePngUrl).toBe(
      "https://cdn.sanity.io/images/proj/staging/brosur.png",
    );
    expect(psb.brochureMedia.imageUrl).toBe(
      "https://cdn.sanity.io/images/proj/staging/img.jpg",
    );
    expect(psb.panitiaDisplayPhone).toBe(PSB_MOCK.panitiaDisplayPhone);
  });

  it("maps warta Portable Text blocks, handles missing fields, and skips invalid articles", () => {
    const blocks = mapSanityWartaBody([
      {
        _key: "b1",
        _type: "block",
        style: "normal",
        children: [
          { _key: "s1", _type: "span", text: "Paragraf " },
          { _key: "s2", _type: "span", text: "pembuka." },
        ],
      },
      {
        _key: "b2",
        _type: "block",
        style: "h2",
        children: [{ _key: "s3", _type: "span", text: "Subjudul Bagian" }],
      },
      {
        _key: "b3",
        _type: "block",
        style: "blockquote",
        children: [{ _key: "s4", _type: "span", text: "Kutipan pendek" }],
      },
      {
        _key: "b4",
        _type: "quoteBlock",
        text: "Kutipan tokoh pondok",
        attribution: "Pengasuh Pondok",
      },
    ]);

    expect(blocks).toEqual([
      { type: "paragraph", text: "Paragraf pembuka." },
      { type: "heading", text: "Subjudul Bagian" },
      { type: "quote", text: "Kutipan pendek" },
      {
        type: "quote",
        text: "Kutipan tokoh pondok",
        attribution: "Pengasuh Pondok",
      },
    ]);

    const rawWarta: ALL_WARTA_QUERY_RESULT = [
      {
        _id: "w1",
        title: "  Kunjungan Studi Banding  ",
        slug: "kunjungan-studi-banding",
        category: null,
        publishedAt: "2026-11-10T08:00:00+07:00",
        authorName: null,
        readingTimeMinutes: null,
        excerpt: null,
        coverImage: null,
        body: null,
        featured: true,
      },
      {
        _id: "w-invalid",
        title: " ",
        slug: "invalid-article",
        category: "Pengumuman",
        publishedAt: null,
        authorName: null,
        readingTimeMinutes: null,
        excerpt: null,
        coverImage: null,
        body: null,
        featured: false,
      },
    ];

    expect(mapWartaArticle(null)).toBeNull();
    const list = mapWartaList(rawWarta);
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({
      id: "w1",
      slug: "kunjungan-studi-banding",
      title: "Kunjungan Studi Banding",
      category: "Pengumuman",
      excerpt: "Kunjungan Studi Banding",
      readingTimeMinutes: 3,
      featured: true,
      body: [{ type: "paragraph", text: "Kunjungan Studi Banding" }],
    });
  });

  it("maps agenda and prestasi collections and skips incomplete documents", () => {
    const rawAgenda: ALL_AGENDA_QUERY_RESULT = [
      {
        _id: "ag-1",
        slug: "ujian-tmi",
        title: "Ujian Akhir TMI",
        category: "Akademik",
        startDate: "2027-05-10T07:30:00+07:00",
        endDate: null,
        location: null,
        summary: null,
        posterImage: null,
        infoUrl: "/pendidikan",
      },
      {
        _id: "ag-bad",
        slug: "missing-date",
        title: "Tanpa Tanggal",
        category: "Umum",
        startDate: null,
        endDate: null,
        location: null,
        summary: null,
        posterImage: null,
        infoUrl: null,
      },
    ];

    expect(mapAgendaItem(null)).toBeNull();
    const agendas = mapAgendaList(rawAgenda);
    expect(agendas).toHaveLength(1);
    expect(agendas[0]).toMatchObject({
      id: "ag-1",
      category: "Akademik",
      location: "Pondok Pesantren Al-Muflihin Cirebon",
      summary: "Ujian Akhir TMI",
      infoUrl: "/pendidikan",
    });

    const rawPrestasi: ALL_PRESTASI_QUERY_RESULT = [
      {
        _id: "pr-1",
        title: "Juara 1 Pidato Bahasa Arab",
        recipientName: "Ahmad Zaki",
        category: "Prestasi Santri",
        level: "Provinsi",
        eventName: null,
        location: null,
        achievedAt: "2026-09-12",
        summary: null,
        proofImage: null,
        featured: true,
      },
      {
        _id: "pr-bad",
        title: "Tanpa Penerima",
        recipientName: "   ",
        category: "Prestasi Guru",
        level: "Nasional",
        eventName: null,
        location: null,
        achievedAt: null,
        summary: null,
        proofImage: null,
        featured: false,
      },
    ];

    expect(mapPrestasiItem(null)).toBeNull();
    const prestasi = mapPrestasiList(rawPrestasi);
    expect(prestasi).toHaveLength(1);
    expect(prestasi[0]).toMatchObject({
      id: "pr-1",
      category: "Prestasi Santri",
      level: "Provinsi",
      location: "Cirebon",
      eventName: "Juara 1 Pidato Bahasa Arab",
      featured: true,
    });
  });

  it("extracts YouTube IDs across URL formats and maps galeri albums & videos", () => {
    expect(
      extractYoutubeId("https://www.youtube.com/watch?v=06ADuXXme2Y"),
    ).toBe("06ADuXXme2Y");
    expect(extractYoutubeId("https://youtu.be/2BFPcGPp76U?si=abc")).toBe(
      "2BFPcGPp76U",
    );
    expect(extractYoutubeId("https://www.youtube.com/shorts/abcdefghijk")).toBe(
      "abcdefghijk",
    );
    expect(extractYoutubeId("https://www.youtube.com/embed/12345678901")).toBe(
      "12345678901",
    );
    expect(extractYoutubeId("06ADuXXme2Y")).toBe("06ADuXXme2Y");
    expect(extractYoutubeId("https://example.com/not-youtube")).toBe("");

    expect(mapGaleriData(null)).toEqual(GALERI_MOCK);

    const rawGaleri: ALL_GALERI_QUERY_RESULT = [
      {
        _id: "gal-album-1",
        title: "Kegiatan Pagi",
        mediaType: "Album Foto",
        category: "Kampus",
        capturedAt: "2026-10-01",
        photos: [
          {
            _key: "ph-1",
            caption: "Upacara bendera",
            alt: "Santri upacara",
            shotId: "GALERI-10",
            aspectRatio: "4:3",
            subject: "Lapangan utama",
            image: {
              _type: "image",
              asset: { _ref: "image-gal-1200x900-jpg", _type: "reference" },
            },
          },
        ],
        youtubeUrl: null,
        duration: null,
        description: null,
        customThumbnail: null,
      },
      {
        _id: "gal-video-1",
        title: "Profil Kampus",
        mediaType: "Video YouTube",
        category: "Kampus",
        capturedAt: "2026-10-02",
        photos: null,
        youtubeUrl: "https://youtu.be/06ADuXXme2Y",
        duration: "04:12",
        description: "Video profil pesantren",
        customThumbnail: null,
      },
      {
        _id: "gal-video-invalid",
        title: "Video Tanpa Link Valid",
        mediaType: "Video YouTube",
        category: "Kampus",
        capturedAt: "2026-10-03",
        photos: null,
        youtubeUrl: "https://not-a-youtube-url.test",
        duration: null,
        description: null,
        customThumbnail: null,
      },
    ];

    const galeri = mapGaleriData(rawGaleri, {
      resolveImageUrl: mockImageResolver,
    });
    expect(galeri.photos).toHaveLength(1);
    expect(galeri.photos[0]).toMatchObject({
      id: "gal-album-1-ph-1",
      caption: "Upacara bendera",
      category: "Kampus",
      media: {
        shotId: "GALERI-10",
        imageUrl: "https://cdn.sanity.io/images/proj/staging/img.jpg",
      },
    });
    expect(galeri.videos).toHaveLength(1);
    expect(galeri.videos[0]).toMatchObject({
      id: "gal-video-1",
      youtubeId: "06ADuXXme2Y",
      duration: "04:12",
    });
  });
});

describe("Repositories fallback cleanly to mock data when Sanity env is unset", () => {
  const originalProjectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;

  beforeEach(() => {
    delete process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  });

  afterEach(() => {
    if (originalProjectId === undefined) {
      delete process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
    } else {
      process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = originalProjectId;
    }
  });

  it("returns mock datasets across all 7 repository modules without network calls", async () => {
    const [
      profil,
      announcement,
      pendidikan,
      kontak,
      psb,
      prestasi,
      warta,
      agenda,
      galeri,
    ] = await Promise.all([
      getProfilPesantren(),
      getAnnouncement(),
      getPendidikanData(),
      getKontakData(),
      getPsbConfig(),
      getAllPrestasi(),
      getAllWarta(),
      getAllAgenda(),
      getGaleriData(),
    ]);

    expect(profil).toEqual(PROFIL_MOCK);
    expect(announcement).toEqual(ANNOUNCEMENT_MOCK);
    expect(pendidikan).toEqual(PENDIDIKAN_MOCK);
    expect(kontak).toEqual(KONTAK_MOCK);
    expect(psb).toEqual(PSB_MOCK);
    expect(prestasi).toHaveLength(3);
    expect(warta).toHaveLength(4);
    expect(agenda).toHaveLength(6);
    expect(galeri).toEqual(GALERI_MOCK);
  });
});
