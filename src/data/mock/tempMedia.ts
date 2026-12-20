/**
 * Temporary Nano Banana preview photography mapped by PRD Section 12 Shot ID.
 * In Phase 2/4, replace 1-to-1 via Sanity CDN image URLs or drop real photos into `public/images/temp/`.
 */
export interface TempMediaAsset {
  src: string;
  objectPosition?: string;
}

const TEMP_MEDIA_BY_SHOT_ID: Record<string, TempMediaAsset> = {
  // Priority 1: Beranda Hero, 4-Chapter Walkthrough & Pendidikan
  "HERO-01": { src: "/images/temp/hero-01.jpg", objectPosition: "50% 50%" },
  "STORY-01": { src: "/images/temp/story-01.jpg", objectPosition: "50% 50%" },
  "STORY-02": { src: "/images/temp/story-02.jpg", objectPosition: "50% 45%" },
  "STORY-03": { src: "/images/temp/story-03.jpg", objectPosition: "50% 50%" },
  "STORY-04": { src: "/images/temp/story-04.jpg", objectPosition: "50% 50%" },
  "PROG-01": { src: "/images/temp/prog-01.jpg", objectPosition: "50% 45%" },
  "PROG-02": { src: "/images/temp/prog-02.jpg", objectPosition: "50% 40%" },

  // Priority 2: Profil, Pimpinan & Fasilitas
  "PROFIL-01": { src: "/images/temp/profil-01.jpg", objectPosition: "50% 50%" },
  "PIMPINAN-01": {
    src: "/images/temp/pimpinan-01.jpg",
    objectPosition: "50% 18%",
  },
  "FASILITAS-01": {
    src: "/images/temp/fasilitas-01.jpg",
    objectPosition: "50% 50%",
  },
  "FASILITAS-02": {
    src: "/images/temp/fasilitas-02.jpg",
    objectPosition: "50% 50%",
  },
  "FASILITAS-03": {
    src: "/images/temp/story-03.jpg",
    objectPosition: "50% 50%",
  },

  // Prestasi (distinct non-repeating trio on Beranda & /prestasi)
  "PRESTASI-01": {
    src: "/images/temp/fasilitas-02.jpg",
    objectPosition: "50% 50%",
  },
  "PRESTASI-02": {
    src: "/images/temp/story-01.jpg",
    objectPosition: "50% 50%",
  },
  "PRESTASI-03": {
    src: "/images/temp/fasilitas-01.jpg",
    objectPosition: "50% 50%",
  },

  // Warta & Agenda
  "WARTA-01": { src: "/images/temp/profil-01.jpg", objectPosition: "50% 50%" },
  "WARTA-02": {
    src: "/images/temp/fasilitas-02.jpg",
    objectPosition: "50% 50%",
  },
  "WARTA-03": { src: "/images/temp/story-02.jpg", objectPosition: "50% 45%" },
  "WARTA-04": { src: "/images/temp/prog-02.jpg", objectPosition: "50% 40%" },
  "AGENDA-01": { src: "/images/temp/hero-01.jpg", objectPosition: "50% 50%" },
  "AGENDA-02": { src: "/images/temp/story-04.jpg", objectPosition: "50% 50%" },

  // Galeri Albums & Video Facades
  "GALERI-01": { src: "/images/temp/hero-01.jpg", objectPosition: "50% 50%" },
  "GALERI-02": { src: "/images/temp/story-01.jpg", objectPosition: "50% 50%" },
  "GALERI-03": { src: "/images/temp/story-02.jpg", objectPosition: "50% 45%" },
  "GALERI-04": { src: "/images/temp/story-03.jpg", objectPosition: "50% 50%" },
  "GALERI-05": { src: "/images/temp/story-04.jpg", objectPosition: "50% 50%" },
  "GALERI-06": {
    src: "/images/temp/fasilitas-01.jpg",
    objectPosition: "50% 50%",
  },
  "VIDEO-01": { src: "/images/temp/profil-01.jpg", objectPosition: "50% 50%" },
  "VIDEO-02": { src: "/images/temp/prog-01.jpg", objectPosition: "50% 45%" },

  // PSB Brochure Visual Preview
  "BROSUR-PNG": {
    src: "/images/temp/profil-01.jpg",
    objectPosition: "50% 50%",
  },
};

export function getTempMediaAsset(shotId: string): TempMediaAsset | null {
  return TEMP_MEDIA_BY_SHOT_ID[shotId] ?? null;
}
