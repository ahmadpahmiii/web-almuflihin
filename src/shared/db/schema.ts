import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import type { GaleriMediaSlot } from "@/features/galeri/domain/types";
import type { PrestasiMediaSlot } from "@/features/prestasi/domain/types";
import type { MediaSlot } from "@/features/profil/domain/types";
import type { WartaMediaSlot } from "@/features/warta/domain/types";

export interface GaleriAlbumPhotoItem {
  id: string;
  caption: string;
  capturedAt?: string;
  media: GaleriMediaSlot;
}

export type SiteSettingsKey =
  "psb" | "pengumuman" | "profil" | "pendidikan" | "kontak";

export const wartaTable = pgTable(
  "warta",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    category: text("category").notNull(),
    publishedAt: timestamp("published_at", {
      withTimezone: true,
      mode: "string",
    }).notNull(),
    authorName: text("author_name")
      .notNull()
      .default("Humas Pondok Pesantren Al-Muflihin"),
    readingTimeMinutes: integer("reading_time_minutes").notNull().default(3),
    excerpt: text("excerpt").notNull(),
    coverMedia: jsonb("cover_media").$type<MediaSlot>().notNull(),
    bodyHtml: text("body_html").notNull(),
    bodyJson: jsonb("body_json").$type<Record<string, unknown> | null>(),
    featured: boolean("featured").notNull().default(false),
    createdAt: timestamp("created_at", {
      withTimezone: true,
      mode: "string",
    })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", {
      withTimezone: true,
      mode: "string",
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("warta_slug_idx").on(table.slug),
    index("warta_published_at_idx").on(table.publishedAt),
    index("warta_category_idx").on(table.category),
  ],
);

export const agendaTable = pgTable(
  "agenda",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    category: text("category").notNull(),
    startDate: timestamp("start_date", {
      withTimezone: true,
      mode: "string",
    }).notNull(),
    endDate: timestamp("end_date", {
      withTimezone: true,
      mode: "string",
    }),
    location: text("location").notNull(),
    summary: text("summary").notNull(),
    posterMedia: jsonb("poster_media").$type<WartaMediaSlot | null>(),
    infoUrl: text("info_url"),
    createdAt: timestamp("created_at", {
      withTimezone: true,
      mode: "string",
    })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", {
      withTimezone: true,
      mode: "string",
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("agenda_slug_idx").on(table.slug),
    index("agenda_start_date_idx").on(table.startDate),
  ],
);

export const prestasiTable = pgTable(
  "prestasi",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    recipientName: text("recipient_name").notNull(),
    category: text("category").notNull(),
    level: text("level").notNull(),
    eventName: text("event_name").notNull(),
    location: text("location").notNull(),
    achievedAt: text("achieved_at").notNull(),
    summary: text("summary").notNull(),
    media: jsonb("media").$type<PrestasiMediaSlot>().notNull(),
    featured: boolean("featured").notNull().default(false),
    createdAt: timestamp("created_at", {
      withTimezone: true,
      mode: "string",
    })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", {
      withTimezone: true,
      mode: "string",
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("prestasi_achieved_at_idx").on(table.achievedAt),
    index("prestasi_featured_idx").on(table.featured),
  ],
);

export const galeriTable = pgTable(
  "galeri",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    mediaType: text("media_type").notNull(),
    category: text("category").notNull(),
    capturedAt: text("captured_at").notNull(),
    photos: jsonb("photos")
      .$type<GaleriAlbumPhotoItem[]>()
      .notNull()
      .default([]),
    youtubeUrl: text("youtube_url"),
    youtubeId: text("youtube_id"),
    duration: text("duration"),
    description: text("description"),
    thumbnail: jsonb("thumbnail").$type<GaleriMediaSlot | null>(),
    createdAt: timestamp("created_at", {
      withTimezone: true,
      mode: "string",
    })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", {
      withTimezone: true,
      mode: "string",
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("galeri_media_type_idx").on(table.mediaType),
    index("galeri_captured_at_idx").on(table.capturedAt),
  ],
);

export const siteSettingsTable = pgTable("site_settings", {
  key: text("key").$type<SiteSettingsKey>().primaryKey(),
  data: jsonb("data").$type<Record<string, unknown>>().notNull(),
  updatedAt: timestamp("updated_at", {
    withTimezone: true,
    mode: "string",
  })
    .defaultNow()
    .notNull(),
});

export type WartaRow = typeof wartaTable.$inferSelect;
export type NewWartaRow = typeof wartaTable.$inferInsert;
export type AgendaRow = typeof agendaTable.$inferSelect;
export type NewAgendaRow = typeof agendaTable.$inferInsert;
export type PrestasiRow = typeof prestasiTable.$inferSelect;
export type NewPrestasiRow = typeof prestasiTable.$inferInsert;
export type GaleriRow = typeof galeriTable.$inferSelect;
export type NewGaleriRow = typeof galeriTable.$inferInsert;
export type SiteSettingsRow = typeof siteSettingsTable.$inferSelect;
