export type GaleriCategory =
  "Kampus" | "Akademik" | "Kegiatan Santri" | "Prestasi";

export interface GaleriMediaSlot {
  shotId: string;
  aspectRatio: string;
  subject: string;
  alt: string;
  imageUrl?: string;
  objectPosition?: string;
}

export interface GaleriPhoto {
  id: string;
  caption: string;
  category: GaleriCategory;
  capturedAt: string;
  media: GaleriMediaSlot;
}

export interface GaleriVideo {
  id: string;
  title: string;
  category: GaleriCategory;
  duration: string;
  capturedAt: string;
  description: string;
  youtubeId: string;
  youtubeUrl: string;
  thumbnail: GaleriMediaSlot;
}

export interface GaleriData {
  photos: GaleriPhoto[];
  videos: GaleriVideo[];
}
