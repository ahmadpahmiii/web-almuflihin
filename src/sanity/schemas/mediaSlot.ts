import { defineField, defineType } from "sanity";

export const mediaSlotType = defineType({
  name: "mediaSlot",
  title: "Foto & Media",
  type: "image",
  options: {
    hotspot: true,
  },
  fields: [
    defineField({
      name: "alt",
      title: "Teks Alternatif (Alt)",
      type: "string",
      description: "Deskripsi singkat foto untuk aksesibilitas pembaca layar.",
    }),
    defineField({
      name: "shotId",
      title: "Kode Slot (Shot ID)",
      type: "string",
      description: "Kode referensi slot foto (misalnya HERO-01, STORY-01).",
    }),
    defineField({
      name: "aspectRatio",
      title: "Rasio Aspek",
      type: "string",
      initialValue: "4:3",
    }),
    defineField({
      name: "subject",
      title: "Panduan Subjek Foto",
      type: "text",
      rows: 2,
    }),
  ],
});

export const walkthroughHotspotType = defineType({
  name: "walkthroughHotspot",
  title: "Pin Lokasi Tur Kampus",
  type: "object",
  fields: [
    defineField({
      name: "label",
      title: "Label Lokasi",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "u",
      title: "Posisi Horizontal (0.0 - 1.0)",
      type: "number",
      validation: (rule) => rule.required().min(0).max(1),
    }),
    defineField({
      name: "v",
      title: "Posisi Vertikal (0.0 - 1.0)",
      type: "number",
      validation: (rule) => rule.required().min(0).max(1),
    }),
    defineField({
      name: "inTime",
      title: "Waktu Muncul (Timeline)",
      type: "number",
      validation: (rule) => rule.required().min(0).max(10),
    }),
    defineField({
      name: "outTime",
      title: "Waktu Hilang (Timeline)",
      type: "number",
      validation: (rule) => rule.required().min(0).max(10),
    }),
  ],
  preview: {
    select: {
      title: "label",
      u: "u",
      v: "v",
    },
    prepare({ title, u, v }) {
      return {
        title: title || "Pin Lokasi",
        subtitle: `Koordinat (${u ?? 0}, ${v ?? 0})`,
      };
    },
  },
});
