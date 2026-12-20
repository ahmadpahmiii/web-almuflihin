import type { SanityImageLike } from "@sanity/image-url";
import { GALERI_MOCK } from "@/data/mock/galeri.mock";
import { KONTAK_MOCK } from "@/data/mock/kontak.mock";
import { PENDIDIKAN_MOCK } from "@/data/mock/pendidikan.mock";
import { ANNOUNCEMENT_MOCK, PROFIL_MOCK } from "@/data/mock/profil.mock";
import { PSB_MOCK } from "@/data/mock/psb.mock";
import type {
  GaleriCategory,
  GaleriData,
  GaleriMediaSlot,
  GaleriPhoto,
  GaleriVideo,
} from "@/features/galeri/domain/types";
import type {
  FaqItem,
  KontakData,
  SocialLink,
  SocialPlatform,
} from "@/features/kontak/domain/types";
import type {
  BentoPillar,
  DailyScheduleItem,
  ExtracurricularCategory,
  ExtracurricularItem,
  FeaturedProgram,
  PendidikanData,
  ProgramCategory,
  SchedulePeriod,
  TmiStage,
} from "@/features/pendidikan/domain/types";
import type {
  PrestasiCategory,
  PrestasiItem,
  PrestasiLevel,
} from "@/features/prestasi/domain/types";
import type {
  AnnouncementConfig,
  FacilityItem,
  LeadershipMember,
  MediaSlot,
  MottoItem,
  PancaJiwaItem,
  ProfilPesantren,
  StatItem,
  WalkthroughChapter,
  WalkthroughHotspot,
} from "@/features/profil/domain/types";
import type {
  PsbConfig,
  PsbWave,
  WaveStatus,
} from "@/features/psb/domain/types";
import type {
  AgendaCategory,
  AgendaItem,
  WartaArticle,
  WartaBodyBlock,
  WartaCategory,
} from "@/features/warta/domain/types";
import { buildSanityImageUrl, extractSanityObjectPosition } from "./image";
import type {
  ALL_AGENDA_QUERY_RESULT,
  ALL_GALERI_QUERY_RESULT,
  ALL_PRESTASI_QUERY_RESULT,
  ALL_WARTA_QUERY_RESULT,
  PENGATURAN_PSB_QUERY_RESULT,
  PENGUMUMAN_QUERY_RESULT,
  PROFIL_QUERY_RESULT,
  WARTA_BY_SLUG_QUERY_RESULT,
} from "./types.generated";

export interface MapperOptions {
  resolveImageUrl?: (source: SanityImageLike) => string | undefined;
}

type RawMediaLike = SanityImageLike & {
  alt?: string | null;
  shotId?: string | null;
  aspectRatio?: string | null;
  subject?: string | null;
};

const YOUTUBE_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;

export function sanitizeHttpUrl(
  raw: string | null | undefined,
): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return trimmed;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function sanitizeHref(
  raw: string | null | undefined,
): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (
    trimmed.startsWith("/") &&
    !trimmed.startsWith("//") &&
    !trimmed.startsWith("/\\")
  ) {
    return trimmed;
  }
  return sanitizeHttpUrl(trimmed);
}

function cleanStringList(
  items: ReadonlyArray<string | null | undefined> | null | undefined,
  fallback: readonly string[],
): string[] {
  if (!items || items.length === 0) return [...fallback];
  const cleaned = items
    .map((entry) => (typeof entry === "string" ? entry.trim() : ""))
    .filter((entry) => entry.length > 0);
  return cleaned.length > 0 ? cleaned : [...fallback];
}

function resolveImageUrlWithFallback(
  raw: RawMediaLike | null | undefined,
  options?: MapperOptions,
): string | undefined {
  if (!raw) return undefined;
  if (options?.resolveImageUrl) {
    const customUrl = sanitizeHttpUrl(options.resolveImageUrl(raw));
    if (customUrl) return customUrl;
  }
  const builtUrl = sanitizeHttpUrl(buildSanityImageUrl(raw, { width: 1600 }));
  if (builtUrl) return builtUrl;
  const asset = raw.asset as { url?: string | null } | null | undefined;
  return sanitizeHttpUrl(asset?.url);
}

export function mapMediaSlot(
  raw: RawMediaLike | null | undefined,
  fallback: MediaSlot,
  options?: MapperOptions,
): MediaSlot {
  if (!raw) return fallback;
  const imageUrl = resolveImageUrlWithFallback(raw, options);
  const objectPosition = extractSanityObjectPosition(raw);
  return {
    shotId: raw.shotId?.trim() || fallback.shotId,
    aspectRatio: raw.aspectRatio?.trim() || fallback.aspectRatio,
    subject: raw.subject?.trim() || fallback.subject,
    alt: raw.alt?.trim() || fallback.alt,
    imageUrl: imageUrl ?? fallback.imageUrl,
    objectPosition: objectPosition ?? fallback.objectPosition,
  };
}

function mapHotspots(
  raw:
    | ReadonlyArray<{
        label?: string | null;
        u?: number | null;
        v?: number | null;
        inTime?: number | null;
        outTime?: number | null;
      }>
    | null
    | undefined,
  fallback?: WalkthroughHotspot[],
): WalkthroughHotspot[] | undefined {
  if (!raw || raw.length === 0) return fallback;
  const mapped: WalkthroughHotspot[] = [];
  for (const pin of raw) {
    if (
      typeof pin.label === "string" &&
      pin.label.trim().length > 0 &&
      typeof pin.u === "number" &&
      typeof pin.v === "number" &&
      typeof pin.inTime === "number" &&
      typeof pin.outTime === "number"
    ) {
      mapped.push({
        label: pin.label.trim(),
        u: pin.u,
        v: pin.v,
        inTime: pin.inTime,
        outTime: pin.outTime,
      });
    }
  }
  return mapped.length > 0 ? mapped : fallback;
}

export function extractYoutubeId(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";

  if (YOUTUBE_ID_REGEX.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "";
    }
    const host = parsed.hostname.replace(/^www\./, "");
    let candidate = "";
    if (host === "youtu.be") {
      candidate = parsed.pathname.split("/").filter(Boolean)[0] ?? "";
    } else if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtube-nocookie.com"
    ) {
      const vParam = parsed.searchParams.get("v");
      if (vParam) {
        candidate = vParam;
      } else {
        const parts = parsed.pathname.split("/").filter(Boolean);
        if (
          parts[0] === "embed" ||
          parts[0] === "shorts" ||
          parts[0] === "live"
        ) {
          candidate = parts[1] ?? "";
        }
      }
    }
    return YOUTUBE_ID_REGEX.test(candidate) ? candidate : "";
  } catch {
    return "";
  }
}

export function mapSanityWartaBody(
  body: NonNullable<ALL_WARTA_QUERY_RESULT[number]["body"]> | null | undefined,
): WartaBodyBlock[] {
  if (!body || body.length === 0) {
    return [];
  }

  const blocks: WartaBodyBlock[] = [];
  for (const item of body) {
    if (!item || typeof item !== "object") {
      continue;
    }

    if (item._type === "quoteBlock") {
      const text = typeof item.text === "string" ? item.text.trim() : "";
      if (text) {
        blocks.push({
          type: "quote",
          text,
          attribution:
            typeof item.attribution === "string"
              ? item.attribution.trim() || undefined
              : undefined,
        });
      }
      continue;
    }

    if (item._type === "block") {
      const children = Array.isArray(item.children) ? item.children : [];
      const text = children
        .map((child) =>
          child && typeof child === "object" && typeof child.text === "string"
            ? child.text
            : "",
        )
        .join("")
        .trim();
      if (!text) continue;

      if (item.style === "h2" || item.style === "h3") {
        blocks.push({ type: "heading", text });
      } else if (item.style === "blockquote") {
        blocks.push({ type: "quote", text });
      } else {
        blocks.push({ type: "paragraph", text });
      }
    }
  }

  return blocks;
}

export function mapAnnouncement(
  doc: PENGUMUMAN_QUERY_RESULT | null | undefined,
): AnnouncementConfig {
  if (!doc?.message?.trim()) {
    return ANNOUNCEMENT_MOCK;
  }

  return {
    isActive: doc.isActive ?? true,
    message: doc.message.trim(),
    ctaLabel: doc.ctaLabel?.trim() || undefined,
    ctaHref: sanitizeHref(doc.ctaHref),
    expiresAt: doc.expiresAt?.trim() || undefined,
  };
}

export function mapProfilPesantren(
  doc: PROFIL_QUERY_RESULT | null | undefined,
  options?: MapperOptions,
): ProfilPesantren {
  if (!doc) {
    return PROFIL_MOCK;
  }

  const stats: StatItem[] =
    doc.stats && doc.stats.length > 0
      ? doc.stats
          .filter((s) => s.label?.trim() && s.value?.trim())
          .map((s) => ({
            label: s.label?.trim() ?? "",
            value: s.value?.trim() ?? "",
            unit: s.unit?.trim() || undefined,
          }))
      : PROFIL_MOCK.stats;

  const chapters: WalkthroughChapter[] =
    doc.walkthroughChapters && doc.walkthroughChapters.length > 0
      ? doc.walkthroughChapters.map((ch, idx) => {
          const fallback =
            PROFIL_MOCK.walkthroughChapters[idx] ??
            PROFIL_MOCK.walkthroughChapters[0];
          return {
            id: ch.id?.trim() || fallback.id,
            sceneNumber: ch.sceneNumber?.trim() || fallback.sceneNumber,
            timeLabel: ch.timeLabel?.trim() || fallback.timeLabel,
            title: ch.title?.trim() || fallback.title,
            description: ch.description?.trim() || fallback.description,
            highlights: cleanStringList(ch.highlights, fallback.highlights),
            media: mapMediaSlot(ch.media, fallback.media, options),
            hotspots: mapHotspots(ch.hotspots, fallback.hotspots),
            transitionClipUrl:
              sanitizeHttpUrl(ch.transitionClipUrl) ??
              fallback.transitionClipUrl,
          };
        })
      : PROFIL_MOCK.walkthroughChapters;

  const pancaJiwa: PancaJiwaItem[] =
    doc.pancaJiwa && doc.pancaJiwa.length > 0
      ? doc.pancaJiwa
          .filter((p) => p.title?.trim() && p.description?.trim())
          .map((p) => ({
            title: p.title?.trim() ?? "",
            description: p.description?.trim() ?? "",
          }))
      : PROFIL_MOCK.pancaJiwa;

  const mottos: MottoItem[] =
    doc.mottos && doc.mottos.length > 0
      ? doc.mottos
          .filter(
            (m) =>
              m.idTitle?.trim() &&
              m.enSubtitle?.trim() &&
              m.description?.trim(),
          )
          .map((m) => ({
            idTitle: m.idTitle?.trim() ?? "",
            enSubtitle: m.enSubtitle?.trim() ?? "",
            description: m.description?.trim() ?? "",
          }))
      : PROFIL_MOCK.mottos;

  const leadership: LeadershipMember[] =
    doc.leadership && doc.leadership.length > 0
      ? doc.leadership.map((member, idx) => {
          const fallback =
            PROFIL_MOCK.leadership[idx] ?? PROFIL_MOCK.leadership[0];
          return {
            name: member.name?.trim() || fallback.name,
            role: member.role?.trim() || fallback.role,
            bio: member.bio?.trim() || fallback.bio,
            media: mapMediaSlot(member.media, fallback.media, options),
          };
        })
      : PROFIL_MOCK.leadership;

  const facilities: FacilityItem[] =
    doc.facilities && doc.facilities.length > 0
      ? doc.facilities.map((facility, idx) => {
          const fallback =
            PROFIL_MOCK.facilities[idx] ?? PROFIL_MOCK.facilities[0];
          return {
            id: facility.id?.trim() || fallback.id,
            name: facility.name?.trim() || fallback.name,
            description: facility.description?.trim() || fallback.description,
            media: mapMediaSlot(facility.media, fallback.media, options),
          };
        })
      : PROFIL_MOCK.facilities;

  return {
    institutionName: doc.institutionName?.trim() || PROFIL_MOCK.institutionName,
    arabicName: doc.arabicName?.trim() || PROFIL_MOCK.arabicName,
    arabicGreeting: doc.arabicGreeting?.trim() || PROFIL_MOCK.arabicGreeting,
    tagline: doc.tagline?.trim() || PROFIL_MOCK.tagline,
    shortSummary: doc.shortSummary?.trim() || PROFIL_MOCK.shortSummary,
    foundedYear: doc.foundedYear ?? PROFIL_MOCK.foundedYear,
    heroMedia: mapMediaSlot(doc.heroMedia, PROFIL_MOCK.heroMedia, options),
    courtyardHotspots: mapHotspots(
      doc.courtyardHotspots,
      PROFIL_MOCK.courtyardHotspots,
    ),
    stats: stats.length > 0 ? stats : PROFIL_MOCK.stats,
    walkthroughTitle:
      doc.walkthroughTitle?.trim() || PROFIL_MOCK.walkthroughTitle,
    walkthroughSubtitle:
      doc.walkthroughSubtitle?.trim() || PROFIL_MOCK.walkthroughSubtitle,
    walkthroughChapters: chapters,
    historyTitle: doc.historyTitle?.trim() || PROFIL_MOCK.historyTitle,
    historyParagraphs: cleanStringList(
      doc.historyParagraphs,
      PROFIL_MOCK.historyParagraphs,
    ),
    historyMedia: mapMediaSlot(
      doc.historyMedia,
      PROFIL_MOCK.historyMedia,
      options,
    ),
    vision: doc.vision?.trim() || PROFIL_MOCK.vision,
    missions: cleanStringList(doc.missions, PROFIL_MOCK.missions),
    pancaJiwa: pancaJiwa.length > 0 ? pancaJiwa : PROFIL_MOCK.pancaJiwa,
    mottos: mottos.length > 0 ? mottos : PROFIL_MOCK.mottos,
    leadership,
    facilities,
  };
}

const VALID_PROGRAM_CATEGORIES = new Set<ProgramCategory>([
  "Al-Qur'an & Ibadah",
  "Bahasa & Akademik TMI",
  "Kepemimpinan & Karakter",
  "Keterampilan & Pengembangan",
]);

const VALID_EKSTRACURRICULAR_CATEGORIES = new Set<ExtracurricularCategory>([
  "Kepramukaan & Beladiri",
  "Seni & Bahasa",
  "Olahraga",
  "Keilmuan & Sosial",
]);

const VALID_SCHEDULE_PERIODS = new Set<SchedulePeriod>([
  "Pagi & Ibadah",
  "Akademik & Siang",
  "Sore & Malam",
]);

export function mapPendidikanData(
  doc: PROFIL_QUERY_RESULT | null | undefined,
  options?: MapperOptions,
): PendidikanData {
  if (!doc) {
    return PENDIDIKAN_MOCK;
  }

  const stages: TmiStage[] =
    doc.stages && doc.stages.length > 0
      ? doc.stages.map((s, idx) => {
          const fallback =
            PENDIDIKAN_MOCK.stages[idx] ?? PENDIDIKAN_MOCK.stages[0];
          return {
            id: s.id?.trim() || fallback.id,
            level: s.level?.trim() || fallback.level,
            duration: s.duration?.trim() || fallback.duration,
            equivalent: s.equivalent?.trim() || fallback.equivalent,
            entryRequirement:
              s.entryRequirement?.trim() || fallback.entryRequirement,
            focus: s.focus?.trim() || fallback.focus,
            highlights: cleanStringList(s.highlights, fallback.highlights),
          };
        })
      : PENDIDIKAN_MOCK.stages;

  const bentoPillars: BentoPillar[] =
    doc.bentoPillars && doc.bentoPillars.length > 0
      ? doc.bentoPillars.map((pillar, idx) => {
          const fallback =
            PENDIDIKAN_MOCK.bentoPillars[idx] ??
            PENDIDIKAN_MOCK.bentoPillars[0];
          return {
            id: pillar.id?.trim() || fallback.id,
            tabLabel: pillar.tabLabel?.trim() || fallback.tabLabel,
            metaLabel: pillar.metaLabel?.trim() || fallback.metaLabel,
            watermark: pillar.watermark?.trim() || fallback.watermark,
            surfaceTint: pillar.surfaceTint?.trim() || fallback.surfaceTint,
            title: pillar.title?.trim() || fallback.title,
            description: pillar.description?.trim() || fallback.description,
            highlight: pillar.highlight?.trim() || fallback.highlight,
            highlights: cleanStringList(
              pillar.highlights,
              fallback.highlights ?? [
                pillar.highlight?.trim() || fallback.highlight,
              ],
            ),
            media: fallback.media
              ? mapMediaSlot(pillar.media, fallback.media, options)
              : pillar.media
                ? mapMediaSlot(
                    pillar.media,
                    {
                      shotId: `PILAR-${idx + 1}`,
                      aspectRatio: "4:3",
                      subject: pillar.title?.trim() || "Pilar Pendidikan TMI",
                      alt: pillar.title?.trim() || "Pilar Pendidikan TMI",
                    },
                    options,
                  )
                : undefined,
          };
        })
      : PENDIDIKAN_MOCK.bentoPillars;

  const featuredPrograms: FeaturedProgram[] =
    doc.featuredPrograms && doc.featuredPrograms.length > 0
      ? doc.featuredPrograms
          .filter(
            (p) =>
              p.title?.trim() &&
              p.summary?.trim() &&
              p.category &&
              VALID_PROGRAM_CATEGORIES.has(p.category as ProgramCategory),
          )
          .map((p, idx) => ({
            id: p.id?.trim() || `prog-${idx + 1}`,
            number: p.number ?? idx + 1,
            title: p.title?.trim() ?? "",
            category: p.category as ProgramCategory,
            summary: p.summary?.trim() ?? "",
          }))
      : PENDIDIKAN_MOCK.featuredPrograms;

  const extracurriculars: ExtracurricularItem[] =
    doc.extracurriculars && doc.extracurriculars.length > 0
      ? doc.extracurriculars
          .filter(
            (e) =>
              e.name?.trim() &&
              e.description?.trim() &&
              e.category &&
              VALID_EKSTRACURRICULAR_CATEGORIES.has(
                e.category as ExtracurricularCategory,
              ),
          )
          .map((e, idx) => ({
            id: e.id?.trim() || `ekskul-${idx + 1}`,
            name: e.name?.trim() ?? "",
            category: e.category as ExtracurricularCategory,
            schedule: e.schedule?.trim() || "Terjadwal mingguan",
            description: e.description?.trim() ?? "",
          }))
      : PENDIDIKAN_MOCK.extracurriculars;

  const dailySchedule: DailyScheduleItem[] =
    doc.dailySchedule && doc.dailySchedule.length > 0
      ? doc.dailySchedule
          .filter(
            (d) =>
              d.time?.trim() &&
              d.activity?.trim() &&
              d.period &&
              VALID_SCHEDULE_PERIODS.has(d.period as SchedulePeriod),
          )
          .map((d) => ({
            time: d.time?.trim() ?? "",
            activity: d.activity?.trim() ?? "",
            period: d.period as SchedulePeriod,
            note: d.note?.trim() || undefined,
          }))
      : PENDIDIKAN_MOCK.dailySchedule;

  return {
    overviewTitle: doc.overviewTitle?.trim() || PENDIDIKAN_MOCK.overviewTitle,
    overviewSummary:
      doc.overviewSummary?.trim() || PENDIDIKAN_MOCK.overviewSummary,
    headerMedia: mapMediaSlot(
      doc.pendidikanHeaderMedia,
      PENDIDIKAN_MOCK.headerMedia,
      options,
    ),
    stages,
    bentoPillars,
    featuredPrograms:
      featuredPrograms.length > 0
        ? featuredPrograms
        : PENDIDIKAN_MOCK.featuredPrograms,
    extracurriculars:
      extracurriculars.length > 0
        ? extracurriculars
        : PENDIDIKAN_MOCK.extracurriculars,
    dailySchedule:
      dailySchedule.length > 0 ? dailySchedule : PENDIDIKAN_MOCK.dailySchedule,
  };
}

const VALID_SOCIAL_PLATFORMS = new Set<SocialPlatform>([
  "instagram",
  "youtube",
  "tiktok",
  "facebook",
  "whatsapp",
]);

export function mapKontakData(
  doc: PROFIL_QUERY_RESULT | null | undefined,
): KontakData {
  if (!doc) {
    return KONTAK_MOCK;
  }

  const socialLinks: SocialLink[] =
    doc.socialLinks && doc.socialLinks.length > 0
      ? doc.socialLinks
          .map((s) => {
            const safeUrl = sanitizeHttpUrl(s.url);
            if (
              !s.platform ||
              !VALID_SOCIAL_PLATFORMS.has(s.platform as SocialPlatform) ||
              !safeUrl
            ) {
              return null;
            }
            return {
              platform: s.platform as SocialPlatform,
              label: s.label?.trim() || s.platform || "",
              handle: s.handle?.trim() || "",
              url: safeUrl,
            };
          })
          .filter((item): item is SocialLink => item !== null)
      : KONTAK_MOCK.socialLinks;

  const faqs: FaqItem[] =
    doc.faqs && doc.faqs.length > 0
      ? doc.faqs
          .filter((f) => f.question?.trim() && f.answer?.trim())
          .map((f, idx) => ({
            id: f.id?.trim() || `faq-${idx + 1}`,
            question: f.question?.trim() ?? "",
            answer: f.answer?.trim() ?? "",
          }))
      : KONTAK_MOCK.faqs;

  return {
    institutionName: doc.institutionName?.trim() || KONTAK_MOCK.institutionName,
    address: doc.address?.trim() || KONTAK_MOCK.address,
    postalCode: doc.postalCode?.trim() || KONTAK_MOCK.postalCode,
    officeHours: doc.officeHours?.trim() || KONTAK_MOCK.officeHours,
    phoneDisplay: doc.phoneDisplay?.trim() || KONTAK_MOCK.phoneDisplay,
    whatsappNumber: doc.whatsappNumber?.trim() || KONTAK_MOCK.whatsappNumber,
    email: doc.email?.trim() || KONTAK_MOCK.email,
    googleMapsEmbedUrl:
      sanitizeHttpUrl(doc.googleMapsEmbedUrl) ?? KONTAK_MOCK.googleMapsEmbedUrl,
    googleMapsDirectUrl:
      sanitizeHttpUrl(doc.googleMapsDirectUrl) ??
      KONTAK_MOCK.googleMapsDirectUrl,
    socialLinks: socialLinks.length > 0 ? socialLinks : KONTAK_MOCK.socialLinks,
    faqs: faqs.length > 0 ? faqs : KONTAK_MOCK.faqs,
  };
}

const VALID_WAVE_STATUS = new Set<WaveStatus>([
  "Akan Datang",
  "Dibuka",
  "Ditutup",
]);

export function mapPsbConfig(
  doc: PENGATURAN_PSB_QUERY_RESULT | null | undefined,
  options?: MapperOptions,
): PsbConfig {
  if (!doc) {
    return PSB_MOCK;
  }

  const waves: PsbWave[] =
    doc.waves && doc.waves.length > 0
      ? doc.waves.map((w, idx) => {
          const fallback = PSB_MOCK.waves[idx] ?? PSB_MOCK.waves[0];
          const status =
            w.status && VALID_WAVE_STATUS.has(w.status as WaveStatus)
              ? (w.status as WaveStatus)
              : fallback.status;
          return {
            id: w.id?.trim() || fallback.id,
            name: w.name?.trim() || fallback.name,
            dateRangeLabel: w.dateRangeLabel?.trim() || fallback.dateRangeLabel,
            startDate: w.startDate?.trim() || fallback.startDate,
            endDate: w.endDate?.trim() || fallback.endDate,
            status,
            note: w.note?.trim() || fallback.note,
          };
        })
      : PSB_MOCK.waves;

  const brochureMedia = mapMediaSlot(
    doc.brochurePng,
    PSB_MOCK.brochureMedia,
    options,
  );

  const feeBreakdown =
    doc.feeBreakdown && doc.feeBreakdown.length > 0
      ? doc.feeBreakdown
          .map((f) => ({
            label: f.label?.trim() || "",
            amount: f.amount?.trim() || "",
            note: f.note?.trim() || "",
          }))
          .filter((f) => f.label.length > 0 || f.amount.length > 0)
      : PSB_MOCK.feeBreakdown;

  return {
    academicYear: doc.academicYear?.trim() || PSB_MOCK.academicYear,
    isOpen: doc.isOpen ?? PSB_MOCK.isOpen,
    statusBadgeText: doc.statusBadgeText?.trim() || PSB_MOCK.statusBadgeText,
    summary: doc.summary?.trim() || PSB_MOCK.summary,
    waves,
    registrationFeeText:
      doc.registrationFeeText?.trim() || PSB_MOCK.registrationFeeText,
    feeBreakdown:
      feeBreakdown.length > 0 ? feeBreakdown : PSB_MOCK.feeBreakdown,
    requirements: cleanStringList(doc.requirements, PSB_MOCK.requirements),
    brochureHighlights: cleanStringList(
      doc.brochureHighlights,
      PSB_MOCK.brochureHighlights,
    ),
    brochurePdfUrl: sanitizeHttpUrl(doc.brochurePdfUrl),
    brochurePdfLabel: doc.brochurePdfLabel?.trim() || PSB_MOCK.brochurePdfLabel,
    brochurePngUrl:
      sanitizeHttpUrl(doc.brochurePngUrl) ?? brochureMedia.imageUrl,
    brochurePngLabel: doc.brochurePngLabel?.trim() || PSB_MOCK.brochurePngLabel,
    brochureMedia,
    panitiaWhatsapp: doc.panitiaWhatsapp?.trim() || PSB_MOCK.panitiaWhatsapp,
    panitiaDisplayPhone:
      doc.panitiaDisplayPhone?.trim() || PSB_MOCK.panitiaDisplayPhone,
    panitiaLabel: doc.panitiaLabel?.trim() || PSB_MOCK.panitiaLabel,
  };
}

const VALID_WARTA_CATEGORIES = new Set<WartaCategory>([
  "Pendaftaran PSB",
  "Prestasi",
  "Akademik TMI",
  "Kegiatan Santri",
  "Pengumuman",
]);

export function mapWartaArticle(
  doc:
    | ALL_WARTA_QUERY_RESULT[number]
    | WARTA_BY_SLUG_QUERY_RESULT
    | null
    | undefined,
  options?: MapperOptions,
): WartaArticle | null {
  if (!doc?.title?.trim() || !doc.slug?.trim()) {
    return null;
  }

  const category: WartaCategory =
    doc.category && VALID_WARTA_CATEGORIES.has(doc.category as WartaCategory)
      ? (doc.category as WartaCategory)
      : "Pengumuman";

  const body = mapSanityWartaBody(doc.body);
  const excerpt = doc.excerpt?.trim() || doc.title.trim();

  return {
    id: doc._id,
    slug: doc.slug.trim(),
    title: doc.title.trim(),
    category,
    publishedAt: doc.publishedAt?.trim() || new Date().toISOString(),
    authorName: doc.authorName?.trim() || "Humas Pondok Pesantren Al-Muflihin",
    readingTimeMinutes: doc.readingTimeMinutes ?? 3,
    excerpt,
    coverMedia: mapMediaSlot(
      doc.coverImage,
      {
        shotId: "WARTA-01",
        aspectRatio: "16:10",
        subject: doc.title.trim(),
        alt: doc.title.trim(),
      },
      options,
    ),
    body: body.length > 0 ? body : [{ type: "paragraph", text: excerpt }],
    featured: Boolean(doc.featured),
  };
}

export function mapWartaList(
  docs: ALL_WARTA_QUERY_RESULT | null | undefined,
  options?: MapperOptions,
): WartaArticle[] {
  if (!docs || docs.length === 0) return [];
  return docs
    .map((doc) => mapWartaArticle(doc, options))
    .filter((item): item is WartaArticle => item !== null);
}

const VALID_AGENDA_CATEGORIES = new Set<AgendaCategory>([
  "Akademik",
  "PSB",
  "OSAM",
  "Hari Besar Islam",
  "Umum",
]);

export function mapAgendaItem(
  doc: ALL_AGENDA_QUERY_RESULT[number] | null | undefined,
  options?: MapperOptions,
): AgendaItem | null {
  if (!doc?.title?.trim() || !doc.startDate?.trim()) {
    return null;
  }

  const category: AgendaCategory =
    doc.category && VALID_AGENDA_CATEGORIES.has(doc.category as AgendaCategory)
      ? (doc.category as AgendaCategory)
      : "Umum";

  return {
    id: doc._id,
    slug: doc.slug?.trim() || doc._id,
    title: doc.title.trim(),
    category,
    startDate: doc.startDate.trim(),
    endDate: doc.endDate?.trim() || undefined,
    location: doc.location?.trim() || "Pondok Pesantren Al-Muflihin Cirebon",
    summary: doc.summary?.trim() || doc.title.trim(),
    posterMedia: doc.posterImage
      ? mapMediaSlot(
          doc.posterImage,
          {
            shotId: "AGENDA-01",
            aspectRatio: "4:5",
            subject: doc.title.trim(),
            alt: doc.title.trim(),
          },
          options,
        )
      : undefined,
    infoUrl: sanitizeHref(doc.infoUrl),
  };
}

export function mapAgendaList(
  docs: ALL_AGENDA_QUERY_RESULT | null | undefined,
  options?: MapperOptions,
): AgendaItem[] {
  if (!docs || docs.length === 0) return [];
  return docs
    .map((doc) => mapAgendaItem(doc, options))
    .filter((item): item is AgendaItem => item !== null);
}

const VALID_PRESTASI_CATEGORIES = new Set<PrestasiCategory>([
  "Prestasi Santri",
  "Prestasi Guru",
]);

const VALID_PRESTASI_LEVELS = new Set<PrestasiLevel>([
  "Kabupaten",
  "Provinsi",
  "Nasional",
  "Internasional",
]);

export function mapPrestasiItem(
  doc: ALL_PRESTASI_QUERY_RESULT[number] | null | undefined,
  options?: MapperOptions,
): PrestasiItem | null {
  if (!doc?.title?.trim() || !doc.recipientName?.trim()) {
    return null;
  }

  const category: PrestasiCategory =
    doc.category &&
    VALID_PRESTASI_CATEGORIES.has(doc.category as PrestasiCategory)
      ? (doc.category as PrestasiCategory)
      : "Prestasi Santri";

  const level: PrestasiLevel =
    doc.level && VALID_PRESTASI_LEVELS.has(doc.level as PrestasiLevel)
      ? (doc.level as PrestasiLevel)
      : "Kabupaten";

  return {
    id: doc._id,
    title: doc.title.trim(),
    recipientName: doc.recipientName.trim(),
    category,
    level,
    eventName: doc.eventName?.trim() || doc.title.trim(),
    location: doc.location?.trim() || "Cirebon",
    achievedAt: doc.achievedAt?.trim() || new Date().toISOString().slice(0, 10),
    summary: doc.summary?.trim() || doc.title.trim(),
    media: mapMediaSlot(
      doc.proofImage,
      {
        shotId: "PRESTASI-01",
        aspectRatio: "4:3",
        subject: doc.title.trim(),
        alt: doc.title.trim(),
      },
      options,
    ),
    featured: Boolean(doc.featured),
  };
}

export function mapPrestasiList(
  docs: ALL_PRESTASI_QUERY_RESULT | null | undefined,
  options?: MapperOptions,
): PrestasiItem[] {
  if (!docs || docs.length === 0) return [];
  return docs
    .map((doc) => mapPrestasiItem(doc, options))
    .filter((item): item is PrestasiItem => item !== null);
}

const VALID_GALERI_CATEGORIES = new Set<GaleriCategory>([
  "Kampus",
  "Akademik",
  "Kegiatan Santri",
  "Prestasi",
]);

export function mapGaleriData(
  docs: ALL_GALERI_QUERY_RESULT | null | undefined,
  options?: MapperOptions,
): GaleriData {
  if (!docs) {
    return GALERI_MOCK;
  }

  const photos: GaleriPhoto[] = [];
  const videos: GaleriVideo[] = [];

  for (const doc of docs) {
    const category: GaleriCategory =
      doc.category &&
      VALID_GALERI_CATEGORIES.has(doc.category as GaleriCategory)
        ? (doc.category as GaleriCategory)
        : "Kampus";
    const capturedAt =
      doc.capturedAt?.trim() || new Date().toISOString().slice(0, 10);

    if (doc.mediaType === "Video YouTube") {
      const rawYoutubeUrl = doc.youtubeUrl?.trim() ?? "";
      const youtubeId = extractYoutubeId(rawYoutubeUrl);
      if (!youtubeId) continue;
      const youtubeUrl =
        sanitizeHttpUrl(rawYoutubeUrl) ??
        `https://www.youtube.com/watch?v=${youtubeId}`;

      const thumbnail: GaleriMediaSlot = mapMediaSlot(
        doc.customThumbnail,
        {
          shotId: "VIDEO-01",
          aspectRatio: "16:9",
          subject: doc.title?.trim() || "Dokumentasi Video Al-Muflihin",
          alt: doc.title?.trim() || "Dokumentasi Video Al-Muflihin",
        },
        options,
      );

      videos.push({
        id: doc._id,
        title: doc.title?.trim() || "Video Dokumentasi",
        category,
        duration: doc.duration?.trim() || "Dokumentasi",
        capturedAt,
        description: doc.description?.trim() || doc.title?.trim() || "",
        youtubeId,
        youtubeUrl,
        thumbnail,
      });
      continue;
    }

    const albumPhotos = doc.photos ?? [];
    albumPhotos.forEach((photo, idx) => {
      const caption =
        photo.caption?.trim() || doc.title?.trim() || "Dokumentasi Kegiatan";
      const imageSource: RawMediaLike | undefined = photo.image
        ? {
            ...photo.image,
            alt: photo.alt,
            shotId: photo.shotId,
            aspectRatio: photo.aspectRatio,
            subject: photo.subject,
          }
        : undefined;

      const media = mapMediaSlot(
        imageSource,
        {
          shotId:
            photo.shotId?.trim() ||
            `GALERI-${String(idx + 1).padStart(2, "0")}`,
          aspectRatio: photo.aspectRatio?.trim() || "4:3",
          subject: photo.subject?.trim() || caption,
          alt: photo.alt?.trim() || caption,
        },
        options,
      );

      photos.push({
        id: `${doc._id}-${photo._key || idx}`,
        caption,
        category,
        capturedAt,
        media,
      });
    });
  }

  return { photos, videos };
}
