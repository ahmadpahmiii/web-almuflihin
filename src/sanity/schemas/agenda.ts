import { defineField, defineType } from "sanity";

export const agendaType = defineType({
  name: "agenda",
  title: "Agenda & Event Pesantren",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Nama Agenda / Kegiatan",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug URL",
      type: "slug",
      options: {
        source: "title",
        maxLength: 96,
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "category",
      title: "Kategori Agenda",
      type: "string",
      options: {
        list: ["Akademik", "PSB", "OSAM", "Hari Besar Islam", "Umum"],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "startDate",
      title: "Waktu Mulai (WIB)",
      type: "datetime",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "endDate",
      title: "Waktu Selesai (WIB, Opsional)",
      type: "datetime",
    }),
    defineField({
      name: "location",
      title: "Lokasi Kegiatan",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "summary",
      title: "Keterangan Singkat",
      type: "text",
      rows: 3,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "posterImage",
      title: "Poster Kegiatan (Opsional)",
      type: "mediaSlot",
    }),
    defineField({
      name: "infoUrl",
      title: "Tautan Informasi Lanjutan (Opsional)",
      type: "string",
      description: "Bisa berupa rute lokal seperti /psb atau tautan WhatsApp.",
    }),
  ],
  orderings: [
    {
      title: "Waktu Mulai Terdekat",
      name: "startDateAsc",
      by: [{ field: "startDate", direction: "asc" }],
    },
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "category",
      media: "posterImage",
    },
  },
});
