import { z } from "zod";
import { sanitizeWhatsappNumber } from "@/shared/lib/formatters";
import {
  hasRenderableWartaContent,
  sanitizeHref,
  sanitizeHttpUrl,
  sanitizeMediaUrl,
  sanitizeWartaHtml,
} from "@/shared/lib/sanitizeWarta";
import {
  isValidIsoDatetime,
  normalizeWibDatetimeInput,
} from "@/shared/lib/wibDatetime";
import { extractYoutubeId } from "@/shared/lib/youtube";

z.config({ jitless: true });

export { sanitizeHref, sanitizeHttpUrl, sanitizeMediaUrl };

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidDateOnly(value: string): boolean {
  if (!DATE_ONLY_REGEX.test(value)) {
    return false;
  }
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return false;
  }
  return parsed.toISOString().startsWith(value);
}

const optionalTrimmed = z
  .string()
  .optional()
  .nullable()
  .transform((value) => {
    const trimmed = value?.trim();
    return trimmed && trimmed.length > 0 ? trimmed : undefined;
  });

const dateOnlySchema = z
  .string()
  .trim()
  .refine(isValidDateOnly, "Format tanggal harus YYYY-MM-DD yang valid.");

const slugSchema = z
  .string()
  .trim()
  .min(3, "Slug minimal 3 karakter.")
  .max(120, "Slug maksimal 120 karakter.")
  .regex(
    SLUG_REGEX,
    "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung (-).",
  );

const wibDatetimeSchema = z
  .string()
  .trim()
  .transform((value) => normalizeWibDatetimeInput(value))
  .refine(
    isValidIsoDatetime,
    "Format tanggal dan waktu harus berupa waktu ISO WIB yang valid.",
  );

const optionalWibDatetimeSchema = z
  .string()
  .optional()
  .nullable()
  .transform((value) => {
    const trimmed = value?.trim();
    if (!trimmed) {
      return undefined;
    }
    return normalizeWibDatetimeInput(trimmed);
  })
  .refine(
    (value) => value === undefined || isValidIsoDatetime(value),
    "Format tanggal dan waktu selesai tidak valid.",
  );

export const safeMediaUrlSchema = z
  .string()
  .optional()
  .nullable()
  .transform((value) => {
    const trimmed = value?.trim();
    return trimmed && trimmed.length > 0 ? trimmed : undefined;
  })
  .refine(
    (value) => value === undefined || sanitizeMediaUrl(value) !== undefined,
    "URL gambar harus berupa path relatif (/...) atau URL Vercel Blob (https://*.public.blob.vercel-storage.com/...).",
  )
  .transform((value) => (value ? sanitizeMediaUrl(value) : undefined));

export const safeHrefSchema = z
  .string()
  .optional()
  .nullable()
  .transform((value) => {
    const trimmed = value?.trim();
    return trimmed && trimmed.length > 0 ? trimmed : undefined;
  })
  .refine(
    (value) => value === undefined || sanitizeHref(value) !== undefined,
    "Tautan harus berupa path internal (/...) atau URL http(s) yang valid.",
  )
  .transform((value) => (value ? sanitizeHref(value) : undefined));

export const safeHttpUrlSchema = z
  .string()
  .trim()
  .refine(
    (value) => sanitizeHttpUrl(value) !== undefined,
    "URL harus menggunakan protokol http:// atau https:// yang valid.",
  )
  .transform((value) => sanitizeHttpUrl(value) ?? value);

export const optionalSafeHttpUrlSchema = z
  .string()
  .optional()
  .nullable()
  .transform((value) => {
    const trimmed = value?.trim();
    return trimmed && trimmed.length > 0 ? trimmed : undefined;
  })
  .refine(
    (value) => value === undefined || sanitizeHttpUrl(value) !== undefined,
    "URL harus menggunakan protokol http:// atau https:// yang valid.",
  )
  .transform((value) => (value ? sanitizeHttpUrl(value) : undefined));

export const mediaSlotSchema = z.object({
  shotId: z.string().trim().min(1, "Shot ID wajib diisi.").max(64),
  aspectRatio: z.string().trim().min(1, "Rasio aspek wajib diisi.").max(24),
  subject: z
    .string()
    .trim()
    .min(2, "Deskripsi subjek media wajib diisi.")
    .max(400),
  alt: z.string().trim().min(2, "Teks alternatif (alt) wajib diisi.").max(300),
  imageUrl: safeMediaUrlSchema,
  objectPosition: optionalTrimmed,
});

export type MediaSlotInput = z.infer<typeof mediaSlotSchema>;

// TipTap JSON schema (strict allowlist)
const tiptapBoldMarkSchema = z.object({
  type: z.literal("bold"),
});

const tiptapItalicMarkSchema = z.object({
  type: z.literal("italic"),
});

const tiptapLinkMarkSchema = z.object({
  type: z.literal("link"),
  attrs: z.object({
    href: z
      .string()
      .trim()
      .refine(
        (value) => sanitizeHref(value) !== undefined,
        "Href tautan pada editor tidak diizinkan.",
      )
      .transform((value) => sanitizeHref(value) ?? "/"),
    target: z.string().trim().max(24).nullish(),
    rel: z.string().trim().max(80).nullish(),
  }),
});

export const tiptapMarkSchema = z.discriminatedUnion("type", [
  tiptapBoldMarkSchema,
  tiptapItalicMarkSchema,
  tiptapLinkMarkSchema,
]);

const tiptapTextNodeSchema = z.object({
  type: z.literal("text"),
  text: z.string(),
  marks: z.array(tiptapMarkSchema).optional(),
});

const tiptapHardBreakNodeSchema = z.object({
  type: z.literal("hardBreak"),
});

const tiptapHorizontalRuleNodeSchema = z.object({
  type: z.literal("horizontalRule"),
});

const WHATSAPP_INPUT_REGEX = /^[+\d\s()-]+$/;

const whatsappNumberSchema = z
  .string()
  .trim()
  .refine(
    (value) => WHATSAPP_INPUT_REGEX.test(value),
    "Nomor WhatsApp hanya boleh berisi angka, spasi, +, tanda hubung, atau tanda kurung.",
  )
  .transform((value) => sanitizeWhatsappNumber(value))
  .refine(
    (value) => /^\d{8,20}$/.test(value),
    "Nomor WhatsApp harus berisi 8 hingga 20 digit angka (format 62...).",
  );

const tiptapImageDimensionSchema = z
  .union([z.number(), z.string()])
  .nullish()
  .transform((value) => {
    if (typeof value === "number") {
      return Number.isInteger(value) && value >= 1 && value <= 20000
        ? value
        : undefined;
    }
    if (typeof value === "string") {
      const trimmed = value.trim();
      if (/^\d+$/.test(trimmed)) {
        const parsed = Number.parseInt(trimmed, 10);
        return parsed >= 1 && parsed <= 20000 ? parsed : undefined;
      }
    }
    return undefined;
  });

const tiptapImageNodeSchema = z.object({
  type: z.literal("image"),
  attrs: z.object({
    src: z
      .string()
      .trim()
      .refine(
        (value) => sanitizeMediaUrl(value) !== undefined,
        "Sumber gambar pada editor harus berasal dari Vercel Blob atau path relatif.",
      )
      .transform((value) => sanitizeMediaUrl(value) ?? ""),
    alt: z.string().trim().max(300).nullish(),
    title: z.string().trim().max(200).nullish(),
    width: tiptapImageDimensionSchema,
    height: tiptapImageDimensionSchema,
  }),
});

const tiptapInlineNodeSchema = z.discriminatedUnion("type", [
  tiptapTextNodeSchema,
  tiptapHardBreakNodeSchema,
  tiptapImageNodeSchema,
]);

const tiptapParagraphNodeSchema = z.object({
  type: z.literal("paragraph"),
  content: z.array(tiptapInlineNodeSchema).optional(),
});

const tiptapHeadingNodeSchema = z.object({
  type: z.literal("heading"),
  attrs: z.object({
    level: z.union([z.literal(2), z.literal(3)]),
  }),
  content: z.array(tiptapInlineNodeSchema).optional(),
});

export interface TiptapBlockNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: unknown[];
}

const tiptapListItemNodeSchema: z.ZodType<TiptapBlockNode> = z.lazy(() =>
  z.object({
    type: z.literal("listItem"),
    content: z.array(tiptapBlockNodeSchema).min(1),
  }),
);

const tiptapBulletListNodeSchema: z.ZodType<TiptapBlockNode> = z.lazy(() =>
  z.object({
    type: z.literal("bulletList"),
    content: z.array(tiptapListItemNodeSchema).min(1),
  }),
);

const tiptapOrderedListNodeSchema: z.ZodType<TiptapBlockNode> = z.lazy(() =>
  z.object({
    type: z.literal("orderedList"),
    attrs: z
      .object({
        start: z.number().int().min(1).optional(),
      })
      .optional(),
    content: z.array(tiptapListItemNodeSchema).min(1),
  }),
);

const tiptapBlockquoteNodeSchema: z.ZodType<TiptapBlockNode> = z.lazy(() =>
  z.object({
    type: z.literal("blockquote"),
    content: z.array(tiptapBlockNodeSchema).min(1),
  }),
);

export const tiptapBlockNodeSchema: z.ZodType<TiptapBlockNode> = z.lazy(() =>
  z.union([
    tiptapParagraphNodeSchema,
    tiptapHeadingNodeSchema,
    tiptapBulletListNodeSchema,
    tiptapOrderedListNodeSchema,
    tiptapBlockquoteNodeSchema,
    tiptapImageNodeSchema,
    tiptapHorizontalRuleNodeSchema,
  ]),
);

export const tiptapDocSchema = z.object({
  type: z.literal("doc"),
  content: z.array(tiptapBlockNodeSchema).default([]),
});

export type TiptapDoc = z.infer<typeof tiptapDocSchema>;

// Collection schemas
export const WARTA_CATEGORIES = [
  "Pendaftaran PSB",
  "Prestasi",
  "Akademik TMI",
  "Kegiatan Santri",
  "Pengumuman",
] as const;

export const wartaInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Judul warta minimal 3 karakter.")
    .max(160, "Judul warta maksimal 160 karakter."),
  slug: slugSchema,
  category: z.enum(WARTA_CATEGORIES, {
    error: "Kategori warta tidak valid.",
  }),
  publishedAt: wibDatetimeSchema,
  authorName: z
    .string()
    .trim()
    .min(2, "Nama penulis minimal 2 karakter.")
    .max(100, "Nama penulis maksimal 100 karakter.")
    .default("Humas Pondok Pesantren Al-Muflihin"),
  readingTimeMinutes: z.coerce
    .number()
    .int()
    .min(1, "Estimasi waktu baca minimal 1 menit.")
    .max(60, "Estimasi waktu baca maksimal 60 menit."),
  excerpt: z
    .string()
    .trim()
    .min(10, "Ringkasan warta minimal 10 karakter.")
    .max(200, "Ringkasan warta maksimal 200 karakter."),
  coverMedia: mediaSlotSchema,
  bodyHtml: z
    .string()
    .transform((value) => sanitizeWartaHtml(value))
    .refine(hasRenderableWartaContent, "Isi artikel warta tidak boleh kosong."),
  bodyJson: tiptapDocSchema.nullish(),
  featured: z.boolean().default(false),
});

export type WartaInput = z.infer<typeof wartaInputSchema>;

export const AGENDA_CATEGORIES = [
  "Akademik",
  "PSB",
  "OSAM",
  "Hari Besar Islam",
  "Umum",
] as const;

export const agendaInputSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Judul agenda minimal 3 karakter.")
      .max(160, "Judul agenda maksimal 160 karakter."),
    slug: slugSchema,
    category: z.enum(AGENDA_CATEGORIES, {
      error: "Kategori agenda tidak valid.",
    }),
    startDate: wibDatetimeSchema,
    endDate: optionalWibDatetimeSchema,
    location: z
      .string()
      .trim()
      .min(2, "Lokasi kegiatan wajib diisi.")
      .max(160, "Lokasi kegiatan maksimal 160 karakter."),
    summary: z
      .string()
      .trim()
      .min(5, "Ringkasan agenda minimal 5 karakter.")
      .max(400, "Ringkasan agenda maksimal 400 karakter."),
    posterMedia: mediaSlotSchema.nullish(),
    infoUrl: safeHrefSchema,
  })
  .refine(
    (data) => {
      if (!data.endDate) {
        return true;
      }
      return Date.parse(data.endDate) >= Date.parse(data.startDate);
    },
    {
      path: ["endDate"],
      message: "Waktu selesai agenda tidak boleh lebih awal dari waktu mulai.",
    },
  );

export type AgendaInput = z.infer<typeof agendaInputSchema>;

export const PRESTASI_CATEGORIES = [
  "Prestasi Santri",
  "Prestasi Guru",
] as const;

export const PRESTASI_LEVELS = [
  "Kabupaten",
  "Provinsi",
  "Nasional",
  "Internasional",
] as const;

export const prestasiInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Judul prestasi minimal 3 karakter.")
    .max(160, "Judul prestasi maksimal 160 karakter."),
  recipientName: z
    .string()
    .trim()
    .min(2, "Nama peraih prestasi wajib diisi.")
    .max(120, "Nama peraih maksimal 120 karakter."),
  category: z.enum(PRESTASI_CATEGORIES, {
    error: "Kategori prestasi tidak valid.",
  }),
  level: z.enum(PRESTASI_LEVELS, {
    error: "Tingkat prestasi tidak valid.",
  }),
  eventName: z
    .string()
    .trim()
    .min(2, "Nama ajang atau kompetisi wajib diisi.")
    .max(160, "Nama ajang maksimal 160 karakter."),
  location: z
    .string()
    .trim()
    .min(2, "Lokasi pelaksanaan wajib diisi.")
    .max(120, "Lokasi maksimal 120 karakter."),
  achievedAt: dateOnlySchema,
  summary: z
    .string()
    .trim()
    .min(5, "Ringkasan prestasi minimal 5 karakter.")
    .max(500, "Ringkasan prestasi maksimal 500 karakter."),
  media: mediaSlotSchema,
  featured: z.boolean().default(false),
});

export type PrestasiInput = z.infer<typeof prestasiInputSchema>;

export const GALERI_CATEGORIES = [
  "Kampus",
  "Akademik",
  "Kegiatan Santri",
  "Prestasi",
] as const;

export const galeriAlbumPhotoSchema = z.object({
  id: z.string().trim().min(1).max(64),
  caption: z
    .string()
    .trim()
    .min(2, "Keterangan foto wajib diisi.")
    .max(300, "Keterangan foto maksimal 300 karakter."),
  capturedAt: dateOnlySchema.optional(),
  media: mediaSlotSchema,
});

const galeriAlbumInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Judul album minimal 3 karakter.")
    .max(160, "Judul album maksimal 160 karakter."),
  mediaType: z.literal("Album Foto"),
  category: z.enum(GALERI_CATEGORIES, {
    error: "Kategori galeri tidak valid.",
  }),
  capturedAt: dateOnlySchema,
  photos: z
    .array(galeriAlbumPhotoSchema)
    .min(1, "Album foto minimal berisi 1 foto."),
});

const galeriVideoInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Judul video minimal 3 karakter.")
    .max(160, "Judul video maksimal 160 karakter."),
  mediaType: z.literal("Video YouTube"),
  category: z.enum(GALERI_CATEGORIES, {
    error: "Kategori galeri tidak valid.",
  }),
  capturedAt: dateOnlySchema,
  youtubeUrl: z
    .string()
    .trim()
    .refine(
      (value) => extractYoutubeId(value).length === 11,
      "URL YouTube tidak valid. Gunakan tautan youtube.com atau youtu.be yang valid.",
    ),
  duration: optionalTrimmed,
  description: optionalTrimmed,
  thumbnail: mediaSlotSchema.nullish(),
});

export const galeriInputSchema = z.discriminatedUnion("mediaType", [
  galeriAlbumInputSchema,
  galeriVideoInputSchema,
]);

export type GaleriInput = z.infer<typeof galeriInputSchema>;

// Site settings schemas (5 singletons)
export const WAVE_STATUSES = ["Akan Datang", "Dibuka", "Ditutup"] as const;

export const psbSettingsSchema = z.object({
  academicYear: z.string().trim().min(4, "Tahun ajaran wajib diisi.").max(30),
  isOpen: z.boolean(),
  statusBadgeText: z
    .string()
    .trim()
    .min(2, "Teks status PSB wajib diisi.")
    .max(80),
  summary: z.string().trim().min(10, "Ringkasan PSB wajib diisi.").max(600),
  waves: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(64),
        name: z.string().trim().min(2).max(80),
        dateRangeLabel: z.string().trim().min(2).max(80),
        startDate: dateOnlySchema,
        endDate: dateOnlySchema,
        status: z.enum(WAVE_STATUSES),
        note: z.string().trim().min(2).max(300),
      }),
    )
    .min(1, "Minimal 1 gelombang pendaftaran wajib ada."),
  registrationFeeText: z.string().trim().min(2).max(60),
  feeBreakdown: z
    .array(
      z.object({
        label: z.string().trim().min(2).max(160),
        amount: z.string().trim().min(1).max(80),
        note: z.string().trim().min(2).max(300),
      }),
    )
    .min(1, "Minimal 1 rincian biaya wajib diisi."),
  requirements: z
    .array(z.string().trim().min(2).max(300))
    .min(1, "Minimal 1 persyaratan PSB wajib diisi."),
  brochureHighlights: z
    .array(z.string().trim().min(2).max(300))
    .min(1, "Minimal 1 sorotan brosur wajib diisi."),
  brochurePdfUrl: safeHrefSchema,
  brochurePdfLabel: z.string().trim().min(2).max(100),
  brochurePngUrl: safeHrefSchema,
  brochurePngLabel: z.string().trim().min(2).max(100),
  brochureMedia: mediaSlotSchema,
  panitiaWhatsapp: whatsappNumberSchema,
  panitiaDisplayPhone: z.string().trim().min(8).max(30),
  panitiaLabel: z.string().trim().min(2).max(100),
});

export const pengumumanSettingsSchema = z.object({
  isActive: z.boolean(),
  message: z
    .string()
    .trim()
    .min(3, "Pesan pengumuman minimal 3 karakter.")
    .max(110, "Pesan pengumuman maksimal 110 karakter."),
  ctaLabel: optionalTrimmed,
  ctaHref: safeHrefSchema,
  expiresAt: z
    .string()
    .optional()
    .nullable()
    .transform((value) => {
      const trimmed = value?.trim();
      if (!trimmed) {
        return undefined;
      }
      if (DATE_ONLY_REGEX.test(trimmed)) {
        return isValidDateOnly(trimmed) ? trimmed : "INVALID";
      }
      return normalizeWibDatetimeInput(trimmed);
    })
    .refine(
      (value) =>
        value === undefined ||
        (value !== "INVALID" &&
          (DATE_ONLY_REGEX.test(value) || isValidIsoDatetime(value))),
      "Tanggal kedaluwarsa pengumuman tidak valid.",
    ),
});

const walkthroughHotspotSchema = z.object({
  label: z.string().trim().min(1).max(60),
  u: z.number().min(0).max(1),
  v: z.number().min(0).max(1),
  inTime: z.number().min(0),
  outTime: z.number().min(0),
});

export const profilSettingsSchema = z.object({
  institutionName: z.string().trim().min(3).max(120),
  arabicName: z.string().trim().min(3).max(200),
  arabicGreeting: z.string().trim().min(3).max(250),
  tagline: z.string().trim().min(5).max(240),
  shortSummary: z.string().trim().min(10).max(500),
  foundedYear: z.coerce.number().int().min(1900).max(2100),
  heroMedia: mediaSlotSchema,
  courtyardHotspots: z.array(walkthroughHotspotSchema).optional(),
  stats: z
    .array(
      z.object({
        label: z.string().trim().min(2).max(80),
        value: z.string().trim().min(1).max(40),
        unit: optionalTrimmed,
      }),
    )
    .min(1),
  walkthroughTitle: z.string().trim().min(3).max(120),
  walkthroughSubtitle: z.string().trim().min(10).max(500),
  walkthroughChapters: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(64),
        sceneNumber: z.string().trim().min(1).max(10),
        timeLabel: z.string().trim().min(2).max(40),
        title: z.string().trim().min(3).max(120),
        description: z.string().trim().min(10).max(600),
        highlights: z.array(z.string().trim().min(2).max(200)).min(1),
        media: mediaSlotSchema,
        hotspots: z.array(walkthroughHotspotSchema).optional(),
        transitionClipUrl: safeHrefSchema,
      }),
    )
    .min(1),
  historyTitle: z.string().trim().min(3).max(120),
  historyParagraphs: z.array(z.string().trim().min(10).max(1500)).min(1),
  historyMedia: mediaSlotSchema,
  vision: z.string().trim().min(5).max(400),
  missions: z.array(z.string().trim().min(5).max(400)).min(1),
  pancaJiwa: z
    .array(
      z.object({
        title: z.string().trim().min(2).max(80),
        description: z.string().trim().min(5).max(400),
      }),
    )
    .min(1),
  mottos: z
    .array(
      z.object({
        idTitle: z.string().trim().min(2).max(80),
        enSubtitle: z.string().trim().min(2).max(80),
        description: z.string().trim().min(5).max(400),
      }),
    )
    .min(1),
  leadership: z
    .array(
      z.object({
        name: z.string().trim().min(2).max(120),
        role: z.string().trim().min(2).max(120),
        bio: z.string().trim().min(5).max(600),
        media: mediaSlotSchema,
      }),
    )
    .min(1),
  facilities: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(64),
        name: z.string().trim().min(2).max(120),
        description: z.string().trim().min(5).max(500),
        media: mediaSlotSchema,
      }),
    )
    .min(1),
});

export const PROGRAM_CATEGORIES = [
  "Al-Qur'an & Ibadah",
  "Bahasa & Akademik TMI",
  "Kepemimpinan & Karakter",
  "Keterampilan & Pengembangan",
] as const;

export const EKSTRACURRICULAR_CATEGORIES = [
  "Kepramukaan & Beladiri",
  "Seni & Bahasa",
  "Olahraga",
  "Keilmuan & Sosial",
] as const;

export const SCHEDULE_PERIODS = [
  "Pagi & Ibadah",
  "Akademik & Siang",
  "Sore & Malam",
] as const;

export const pendidikanSettingsSchema = z.object({
  overviewTitle: z.string().trim().min(3).max(160),
  overviewSummary: z.string().trim().min(10).max(600),
  headerMedia: mediaSlotSchema,
  stages: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(64),
        level: z.string().trim().min(2).max(120),
        duration: z.string().trim().min(2).max(40),
        equivalent: z.string().trim().min(2).max(80),
        entryRequirement: z.string().trim().min(2).max(200),
        focus: z.string().trim().min(10).max(600),
        highlights: z.array(z.string().trim().min(2).max(200)).min(1),
      }),
    )
    .min(1),
  bentoPillars: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(64),
        tabLabel: optionalTrimmed,
        metaLabel: optionalTrimmed,
        watermark: optionalTrimmed,
        surfaceTint: optionalTrimmed,
        title: z.string().trim().min(2).max(120),
        description: z.string().trim().min(10).max(500),
        highlight: z.string().trim().min(2).max(160),
        highlights: z.array(z.string().trim().min(2).max(200)).optional(),
        media: mediaSlotSchema.optional(),
      }),
    )
    .min(1),
  featuredPrograms: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(64),
        number: z.coerce.number().int().min(1).max(100),
        title: z.string().trim().min(2).max(160),
        category: z.enum(PROGRAM_CATEGORIES),
        summary: z.string().trim().min(5).max(400),
      }),
    )
    .min(1),
  extracurriculars: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(64),
        name: z.string().trim().min(2).max(120),
        category: z.enum(EKSTRACURRICULAR_CATEGORIES),
        schedule: z.string().trim().min(2).max(120),
        description: z.string().trim().min(5).max(400),
      }),
    )
    .min(1),
  dailySchedule: z
    .array(
      z.object({
        time: z.string().trim().min(2).max(40),
        activity: z.string().trim().min(2).max(240),
        period: z.enum(SCHEDULE_PERIODS),
        note: optionalTrimmed,
      }),
    )
    .min(1),
});

export const SOCIAL_PLATFORMS = [
  "instagram",
  "youtube",
  "tiktok",
  "facebook",
  "whatsapp",
] as const;

function isValidGoogleMapsEmbedUrl(value: string): boolean {
  const safe = sanitizeHttpUrl(value);
  if (!safe) {
    return false;
  }
  try {
    const parsed = new URL(safe);
    const hostname = parsed.hostname.toLowerCase();
    return (
      parsed.protocol === "https:" &&
      (hostname === "maps.google.com" || hostname === "www.google.com") &&
      parsed.pathname.startsWith("/maps")
    );
  } catch {
    return false;
  }
}

export const kontakSettingsSchema = z.object({
  institutionName: z.string().trim().min(3).max(120),
  address: z.string().trim().min(5).max(300),
  postalCode: z.string().trim().min(4).max(12),
  officeHours: z.string().trim().min(3).max(160),
  phoneDisplay: z.string().trim().min(6).max(40),
  whatsappNumber: whatsappNumberSchema,
  email: z.email("Format alamat email tidak valid."),
  googleMapsEmbedUrl: z
    .string()
    .trim()
    .refine(
      isValidGoogleMapsEmbedUrl,
      "URL sematan Google Maps harus menggunakan https://maps.google.com/maps... atau https://www.google.com/maps...",
    ),
  googleMapsDirectUrl: safeHttpUrlSchema,
  socialLinks: z
    .array(
      z.object({
        platform: z.enum(SOCIAL_PLATFORMS),
        label: z.string().trim().min(2).max(60),
        handle: z.string().trim().min(1).max(100),
        url: safeHttpUrlSchema,
      }),
    )
    .min(1),
  faqs: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(64),
        question: z.string().trim().min(5).max(300),
        answer: z.string().trim().min(5).max(1000),
      }),
    )
    .min(1),
});

export const siteSettingsSchemas = {
  psb: psbSettingsSchema,
  pengumuman: pengumumanSettingsSchema,
  profil: profilSettingsSchema,
  pendidikan: pendidikanSettingsSchema,
  kontak: kontakSettingsSchema,
} as const;

export type PsbSettingsInput = z.infer<typeof psbSettingsSchema>;
export type PengumumanSettingsInput = z.infer<typeof pengumumanSettingsSchema>;
export type ProfilSettingsInput = z.infer<typeof profilSettingsSchema>;
export type PendidikanSettingsInput = z.infer<typeof pendidikanSettingsSchema>;
export type KontakSettingsInput = z.infer<typeof kontakSettingsSchema>;
