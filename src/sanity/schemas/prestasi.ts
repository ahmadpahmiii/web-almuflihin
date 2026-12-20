import { defineField, defineType } from "sanity";

export const prestasiType = defineType({
  name: "prestasi",
  title: "Prestasi (Hall of Fame)",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Judul Capaian / Penghargaan",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "recipientName",
      title: "Nama Peraih / Kontingen",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "category",
      title: "Kategori",
      type: "string",
      options: {
        list: ["Prestasi Santri", "Prestasi Guru"],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "level",
      title: "Tingkat",
      type: "string",
      options: {
        list: ["Kabupaten", "Provinsi", "Nasional", "Internasional"],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "eventName",
      title: "Nama Ajang / Kejuaraan",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "location",
      title: "Kota / Lokasi Pelaksanaan",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "achievedAt",
      title: "Tanggal Pencapaian",
      type: "date",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "summary",
      title: "Ringkasan Prestasi",
      type: "text",
      rows: 3,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "proofImage",
      title: "Foto Dokumentasi / Piagam",
      type: "mediaSlot",
    }),
    defineField({
      name: "featured",
      title: "Tampilkan di Beranda",
      type: "boolean",
      initialValue: false,
    }),
  ],
  orderings: [
    {
      title: "Terbaru",
      name: "achievedAtDesc",
      by: [{ field: "achievedAt", direction: "desc" }],
    },
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "recipientName",
      media: "proofImage",
    },
  },
});
