export type WartaCategory =
  | "Pendaftaran PSB"
  | "Prestasi"
  | "Akademik TMI"
  | "Kegiatan Santri"
  | "Pengumuman";

export type WartaBodyBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | { type: "quote"; text: string; attribution?: string };

export interface WartaMediaSlot {
  shotId: string;
  aspectRatio: string;
  subject: string;
  alt: string;
  imageUrl?: string;
  objectPosition?: string;
}

export interface WartaArticle {
  id: string;
  slug: string;
  title: string;
  category: WartaCategory;
  publishedAt: string;
  authorName: string;
  readingTimeMinutes: number;
  excerpt: string;
  coverMedia: WartaMediaSlot;
  body: WartaBodyBlock[];
  bodyHtml?: string;
  bodyJson?: Record<string, unknown> | null;
  featured: boolean;
}

export type AgendaCategory =
  "Akademik" | "PSB" | "OSAM" | "Hari Besar Islam" | "Umum";

export interface AgendaItem {
  id: string;
  slug: string;
  title: string;
  category: AgendaCategory;
  startDate: string;
  endDate?: string;
  location: string;
  summary: string;
  posterMedia?: WartaMediaSlot;
  infoUrl?: string;
}
