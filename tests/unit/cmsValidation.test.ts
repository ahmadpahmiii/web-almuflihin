import { describe, expect, it } from "vitest";
import { KONTAK_MOCK } from "@/data/mock/kontak.mock";
import { PENDIDIKAN_MOCK } from "@/data/mock/pendidikan.mock";
import { ANNOUNCEMENT_MOCK, PROFIL_MOCK } from "@/data/mock/profil.mock";
import { PSB_MOCK } from "@/data/mock/psb.mock";
import {
  normalizeWibDatetimeInput,
  toWibDatetimeLocalValue,
} from "@/shared/lib/wibDatetime";
import { extractYoutubeId } from "@/shared/lib/youtube";
import {
  agendaInputSchema,
  galeriInputSchema,
  mediaSlotSchema,
  prestasiInputSchema,
  safeHrefSchema,
  siteSettingsSchemas,
  wartaInputSchema,
} from "@/shared/validation/cmsSchemas";

const validMediaSlot = {
  shotId: "WARTA-TEST-01",
  aspectRatio: "16:10",
  subject: "Dokumentasi kegiatan santri di aula utama Al-Muflihin.",
  alt: "Kegiatan santri di aula utama Al-Muflihin",
  imageUrl:
    "https://abc123.public.blob.vercel-storage.com/almuflihin/images/foto.jpg",
};

describe("cmsValidation", () => {
  describe("siteSettingsSchemas with mock singletons", () => {
    it("validates all 5 mock singletons cleanly", () => {
      expect(siteSettingsSchemas.profil.safeParse(PROFIL_MOCK).success).toBe(
        true,
      );
      expect(
        siteSettingsSchemas.pengumuman.safeParse(ANNOUNCEMENT_MOCK).success,
      ).toBe(true);
      expect(
        siteSettingsSchemas.pendidikan.safeParse(PENDIDIKAN_MOCK).success,
      ).toBe(true);
      expect(siteSettingsSchemas.psb.safeParse(PSB_MOCK).success).toBe(true);
      expect(siteSettingsSchemas.kontak.safeParse(KONTAK_MOCK).success).toBe(
        true,
      );
    });

    it("rejects dangerous URLs, non-Google Maps embed URLs, long pengumuman, and non-Blob mediaSlot imageUrl", () => {
      for (const badUrl of [
        "javascript:alert(1)",
        "data:text/html,<script>alert(1)</script>",
        "//evil.com/phish",
        "/\\evil.com/phish",
      ]) {
        expect(safeHrefSchema.safeParse(badUrl).success).toBe(false);
        expect(
          siteSettingsSchemas.pengumuman.safeParse({
            ...ANNOUNCEMENT_MOCK,
            ctaHref: badUrl,
          }).success,
        ).toBe(false);
      }

      expect(
        siteSettingsSchemas.kontak.safeParse({
          ...KONTAK_MOCK,
          googleMapsEmbedUrl: "https://evil.com/maps/embed",
        }).success,
      ).toBe(false);

      expect(
        siteSettingsSchemas.kontak.safeParse({
          ...KONTAK_MOCK,
          googleMapsEmbedUrl: "https://www.google.com/search?q=maps",
        }).success,
      ).toBe(false);

      expect(
        siteSettingsSchemas.pengumuman.safeParse({
          ...ANNOUNCEMENT_MOCK,
          message: "A".repeat(111),
        }).success,
      ).toBe(false);

      expect(
        mediaSlotSchema.safeParse({
          ...validMediaSlot,
          imageUrl: "https://evil.com/x.jpg",
        }).success,
      ).toBe(false);

      expect(
        mediaSlotSchema.safeParse({
          ...validMediaSlot,
          imageUrl: "/images/lokal.jpg",
        }).success,
      ).toBe(true);
    });
  });

  describe("WIB datetime normalization", () => {
    it("normalizes datetime-local and date-only strings to +07:00 ISO and formats back to Asia/Jakarta", () => {
      expect(normalizeWibDatetimeInput("2027-03-14T08:00")).toBe(
        "2027-03-14T08:00:00+07:00",
      );
      expect(normalizeWibDatetimeInput("2027-03-14T08:00:15")).toBe(
        "2027-03-14T08:00:15+07:00",
      );
      expect(
        normalizeWibDatetimeInput("2027-03-14", { endOfDayIfDateOnly: true }),
      ).toBe("2027-03-14T23:59:59+07:00");
      expect(normalizeWibDatetimeInput("bukan-tanggal")).toBe("");

      // 2027-03-14T01:00:00Z === 2027-03-14T08:00 WIB
      expect(toWibDatetimeLocalValue("2027-03-14T01:00:00Z")).toBe(
        "2027-03-14T08:00",
      );
    });
  });

  describe("collection input schemas", () => {
    it("validates wartaInputSchema and rejects empty TipTap HTML body", () => {
      const valid = wartaInputSchema.safeParse({
        title: "Penerimaan Santri Baru Gelombang Pertama",
        slug: "penerimaan-santri-baru-gelombang-1",
        category: "Pendaftaran PSB",
        publishedAt: "2027-03-14T08:00",
        authorName: "Humas Al-Muflihin",
        readingTimeMinutes: 3,
        excerpt:
          "Informasi jadwal pembukaan pendaftaran santri baru tahun ajaran 2027/2028.",
        coverMedia: validMediaSlot,
        bodyHtml: "<p>Pendaftaran resmi dibuka mulai pekan ini.</p>",
        bodyJson: {
          type: "doc",
          content: [
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Pendaftaran resmi dibuka mulai pekan ini.",
                },
              ],
            },
          ],
        },
        featured: true,
      });

      expect(valid.success).toBe(true);
      if (valid.success) {
        expect(valid.data.publishedAt).toBe("2027-03-14T08:00:00+07:00");
      }

      const emptyBody = wartaInputSchema.safeParse({
        title: "Artikel Kosong",
        slug: "artikel-kosong",
        category: "Pengumuman",
        publishedAt: "2027-03-14T08:00",
        readingTimeMinutes: 1,
        excerpt: "Ringkasan artikel kosong yang minimal sepuluh karakter.",
        coverMedia: validMediaSlot,
        bodyHtml: "<p>   </p><script>alert(1)</script>",
      });
      expect(emptyBody.success).toBe(false);
    });

    it("validates agendaInputSchema and rejects endDate earlier than startDate", () => {
      const valid = agendaInputSchema.safeParse({
        title: "Ujian Masuk Gelombang 1",
        slug: "ujian-masuk-gelombang-1",
        category: "PSB",
        startDate: "2027-03-14T08:00",
        endDate: "2027-03-14T14:00",
        location: "Aula Utama Al-Muflihin",
        summary: "Ujian seleksi lisan dan tulis calon santri baru.",
        infoUrl: "/psb",
      });
      expect(valid.success).toBe(true);

      const reversedDates = agendaInputSchema.safeParse({
        title: "Ujian Masuk Gelombang 1",
        slug: "ujian-masuk-gelombang-1",
        category: "PSB",
        startDate: "2027-03-14T14:00",
        endDate: "2027-03-14T08:00",
        location: "Aula Utama",
        summary: "Ringkasan agenda tidak valid karena waktu terbalik.",
      });
      expect(reversedDates.success).toBe(false);
    });

    it("validates prestasiInputSchema", () => {
      const valid = prestasiInputSchema.safeParse({
        title: "Juara 1 Musabaqah Qiraatil Kutub",
        recipientName: "Ahmad Fauzan",
        category: "Prestasi Santri",
        level: "Provinsi",
        eventName: "MQK Jawa Barat",
        location: "Bandung",
        achievedAt: "2026-10-12",
        summary: "Meraih peringkat pertama cabang fiqih tingkat ulya.",
        media: validMediaSlot,
        featured: true,
      });
      expect(valid.success).toBe(true);

      const invalidDate = prestasiInputSchema.safeParse({
        title: "Juara 1 Musabaqah Qiraatil Kutub",
        recipientName: "Ahmad Fauzan",
        category: "Prestasi Santri",
        level: "Provinsi",
        eventName: "MQK Jawa Barat",
        location: "Bandung",
        achievedAt: "2026-02-30",
        summary: "Tanggal tidak valid.",
        media: validMediaSlot,
      });
      expect(invalidDate.success).toBe(false);
    });

    it("validates galeriInputSchema discriminated union and extractYoutubeId", () => {
      expect(
        extractYoutubeId("https://www.youtube.com/watch?v=06ADuXXme2Y"),
      ).toBe("06ADuXXme2Y");
      expect(extractYoutubeId("https://youtu.be/2BFPcGPp76U?si=test")).toBe(
        "2BFPcGPp76U",
      );
      expect(
        extractYoutubeId("https://www.youtube-nocookie.com/embed/06ADuXXme2Y"),
      ).toBe("06ADuXXme2Y");
      expect(extractYoutubeId("https://evil.com/watch?v=06ADuXXme2Y")).toBe("");

      const albumOk = galeriInputSchema.safeParse({
        title: "Album Pagi di Kampus",
        mediaType: "Album Foto",
        category: "Kampus",
        capturedAt: "2026-08-14",
        photos: [
          {
            id: "foto-1",
            caption: "Santri menuju masjid pondok.",
            media: validMediaSlot,
          },
        ],
      });
      expect(albumOk.success).toBe(true);

      const emptyAlbum = galeriInputSchema.safeParse({
        title: "Album Kosong",
        mediaType: "Album Foto",
        category: "Kampus",
        capturedAt: "2026-08-14",
        photos: [],
      });
      expect(emptyAlbum.success).toBe(false);

      const videoOk = galeriInputSchema.safeParse({
        title: "Profil Pondok Modern Al-Muflihin",
        mediaType: "Video YouTube",
        category: "Kampus",
        capturedAt: "2026-08-01",
        youtubeUrl: "https://youtu.be/06ADuXXme2Y",
        duration: "04:12",
      });
      expect(videoOk.success).toBe(true);

      const videoBadUrl = galeriInputSchema.safeParse({
        title: "Video Tidak Valid",
        mediaType: "Video YouTube",
        category: "Kampus",
        capturedAt: "2026-08-01",
        youtubeUrl: "https://vimeo.com/123456789",
      });
      expect(videoBadUrl.success).toBe(false);
    });
  });
});
