export type PrestasiCategory = "Prestasi Santri" | "Prestasi Guru";

export type PrestasiLevel =
  "Kabupaten" | "Provinsi" | "Nasional" | "Internasional";

export interface PrestasiMediaSlot {
  shotId: string;
  aspectRatio: string;
  subject: string;
  alt: string;
  imageUrl?: string;
  objectPosition?: string;
}

export interface PrestasiItem {
  id: string;
  title: string;
  recipientName: string;
  category: PrestasiCategory;
  level: PrestasiLevel;
  eventName: string;
  location: string;
  achievedAt: string;
  summary: string;
  media: PrestasiMediaSlot;
  featured: boolean;
}
