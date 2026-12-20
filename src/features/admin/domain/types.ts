import type {
  GaleriCategory,
  GaleriMediaSlot,
} from "@/features/galeri/domain/types";
import type { KontakData } from "@/features/kontak/domain/types";
import type { PendidikanData } from "@/features/pendidikan/domain/types";
import type {
  PrestasiCategory,
  PrestasiLevel,
  PrestasiMediaSlot,
} from "@/features/prestasi/domain/types";
import type {
  AnnouncementConfig,
  MediaSlot,
  ProfilPesantren,
} from "@/features/profil/domain/types";
import type { PsbConfig } from "@/features/psb/domain/types";
import type {
  AgendaCategory,
  WartaCategory,
  WartaMediaSlot,
} from "@/features/warta/domain/types";
import type { GaleriAlbumPhotoItem, SiteSettingsKey } from "@/shared/db/schema";

export type AdminNavGroup = "Utama" | "Koleksi" | "Pengaturan Situs";

export interface AdminNavItem {
  href: string;
  label: string;
  group: AdminNavGroup;
}

export const ADMIN_NAV_ITEMS: readonly AdminNavItem[] = [
  { href: "/admin", label: "Ringkasan", group: "Utama" },
  { href: "/admin/warta", label: "Warta", group: "Koleksi" },
  { href: "/admin/agenda", label: "Agenda", group: "Koleksi" },
  { href: "/admin/prestasi", label: "Prestasi", group: "Koleksi" },
  { href: "/admin/galeri", label: "Galeri", group: "Koleksi" },
  { href: "/admin/psb", label: "Pengaturan PSB", group: "Pengaturan Situs" },
  { href: "/admin/pengumuman", label: "Pengumuman", group: "Pengaturan Situs" },
  {
    href: "/admin/profil",
    label: "Profil & Tur Kampus",
    group: "Pengaturan Situs",
  },
  {
    href: "/admin/pendidikan",
    label: "Pendidikan TMI",
    group: "Pengaturan Situs",
  },
  { href: "/admin/kontak", label: "Kontak & FAQ", group: "Pengaturan Situs" },
] as const;

export interface AdminApiErrorPayload {
  message: string;
  fieldErrors?: Record<string, string[]>;
}

export interface AdminApiSuccessPayload<T> {
  data: T;
  message?: string;
}

export interface AdminSystemStatus {
  dbConfigured: boolean;
  blobConfigured: boolean;
  adminConfigured: boolean;
}

export interface AdminCollectionCounts {
  warta: number;
  agenda: number;
  prestasi: number;
  galeri: number;
  settings: number;
}

export interface AdminSummaryData {
  status: AdminSystemStatus;
  counts: AdminCollectionCounts;
  seededSettingsKeys: SiteSettingsKey[];
  usingMockFallback: boolean;
}

export interface AdminSingletonData<T> {
  key: SiteSettingsKey;
  data: T;
  fromDatabase: boolean;
  updatedAt: string | null;
  dbConfigured: boolean;
}

export interface SiteSettingsMap {
  psb: PsbConfig;
  pengumuman: AnnouncementConfig;
  profil: ProfilPesantren;
  pendidikan: PendidikanData;
  kontak: KontakData;
}

export interface AdminWartaItem {
  id: string;
  slug: string;
  title: string;
  category: WartaCategory;
  publishedAt: string;
  authorName: string;
  readingTimeMinutes: number;
  excerpt: string;
  coverMedia: MediaSlot;
  bodyHtml: string;
  bodyJson: Record<string, unknown> | null;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminAgendaItem {
  id: string;
  slug: string;
  title: string;
  category: AgendaCategory;
  startDate: string;
  endDate: string | null;
  location: string;
  summary: string;
  posterMedia: WartaMediaSlot | null;
  infoUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminPrestasiItem {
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
  createdAt: string;
  updatedAt: string;
}

export interface AdminGaleriItem {
  id: string;
  title: string;
  mediaType: "Album Foto" | "Video YouTube";
  category: GaleriCategory;
  capturedAt: string;
  photos: GaleriAlbumPhotoItem[];
  youtubeUrl: string | null;
  youtubeId: string | null;
  duration: string | null;
  description: string | null;
  thumbnail: GaleriMediaSlot | null;
  createdAt: string;
  updatedAt: string;
}
