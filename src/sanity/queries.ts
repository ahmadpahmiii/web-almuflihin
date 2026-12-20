import { defineQuery } from "next-sanity";

export const PROFIL_QUERY = defineQuery(`
  *[_type == "profilPesantren"] | order(_updatedAt desc)[0] {
    _id,
    institutionName,
    arabicName,
    arabicGreeting,
    tagline,
    shortSummary,
    foundedYear,
    heroMedia,
    courtyardHotspots,
    stats,
    walkthroughTitle,
    walkthroughSubtitle,
    walkthroughChapters,
    historyTitle,
    historyParagraphs,
    historyMedia,
    vision,
    missions,
    pancaJiwa,
    mottos,
    leadership,
    facilities,
    overviewTitle,
    overviewSummary,
    pendidikanHeaderMedia,
    stages,
    bentoPillars,
    featuredPrograms,
    extracurriculars,
    dailySchedule,
    address,
    postalCode,
    officeHours,
    phoneDisplay,
    whatsappNumber,
    email,
    googleMapsEmbedUrl,
    googleMapsDirectUrl,
    socialLinks,
    faqs
  }
`);

export const PENGUMUMAN_QUERY = defineQuery(`
  *[_type == "pengumuman"] | order(_updatedAt desc)[0] {
    _id,
    isActive,
    message,
    ctaLabel,
    ctaHref,
    expiresAt
  }
`);

export const PENGATURAN_PSB_QUERY = defineQuery(`
  *[_type == "pengaturanPsb"] | order(_updatedAt desc)[0] {
    _id,
    academicYear,
    isOpen,
    statusBadgeText,
    summary,
    waves,
    registrationFeeText,
    feeBreakdown,
    requirements,
    brochureHighlights,
    "brochurePdfUrl": brochurePdf.asset->url,
    brochurePdfLabel,
    brochurePng,
    "brochurePngUrl": brochurePng.asset->url,
    brochurePngLabel,
    panitiaWhatsapp,
    panitiaDisplayPhone,
    panitiaLabel
  }
`);

export const ALL_WARTA_QUERY = defineQuery(`
  *[_type == "warta" && defined(slug.current)] | order(publishedAt desc) {
    _id,
    title,
    "slug": slug.current,
    category,
    publishedAt,
    authorName,
    readingTimeMinutes,
    excerpt,
    coverImage,
    body,
    featured
  }
`);

export const WARTA_BY_SLUG_QUERY = defineQuery(`
  *[_type == "warta" && slug.current == $slug][0] {
    _id,
    title,
    "slug": slug.current,
    category,
    publishedAt,
    authorName,
    readingTimeMinutes,
    excerpt,
    coverImage,
    body,
    featured
  }
`);

export const ALL_AGENDA_QUERY = defineQuery(`
  *[_type == "agenda" && defined(slug.current)] | order(startDate asc) {
    _id,
    "slug": slug.current,
    title,
    category,
    startDate,
    endDate,
    location,
    summary,
    posterImage,
    infoUrl
  }
`);

export const ALL_PRESTASI_QUERY = defineQuery(`
  *[_type == "prestasi"] | order(achievedAt desc) {
    _id,
    title,
    recipientName,
    category,
    level,
    eventName,
    location,
    achievedAt,
    summary,
    proofImage,
    featured
  }
`);

export const ALL_GALERI_QUERY = defineQuery(`
  *[_type == "galeri"] | order(capturedAt desc) {
    _id,
    title,
    mediaType,
    category,
    capturedAt,
    photos,
    youtubeUrl,
    duration,
    description,
    customThumbnail
  }
`);
