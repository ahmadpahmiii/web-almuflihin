import { defineArrayMember, defineField, defineType } from "sanity";

export const galeriType = defineType({
  name: "galeri",
  title: "Galeri Foto & Video",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Judul Album / Video",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "mediaType",
      title: "Jenis Dokumentasi",
      type: "string",
      options: {
        list: ["Album Foto", "Video YouTube"],
        layout: "radio",
      },
      initialValue: "Album Foto",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "category",
      title: "Kategori",
      type: "string",
      options: {
        list: ["Kampus", "Akademik", "Kegiatan Santri", "Prestasi"],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "capturedAt",
      title: "Tanggal Dokumentasi",
      type: "date",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "photos",
      title: "Daftar Foto dalam Album",
      type: "array",
      hidden: ({ parent }) => parent?.mediaType === "Video YouTube",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "image",
              title: "Foto",
              type: "image",
              options: { hotspot: true },
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "caption",
              title: "Keterangan Foto",
              type: "text",
              rows: 2,
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "alt",
              title: "Teks Alternatif (Alt)",
              type: "string",
            }),
            defineField({
              name: "shotId",
              title: "Kode Slot (Shot ID)",
              type: "string",
            }),
            defineField({
              name: "aspectRatio",
              title: "Rasio Aspek",
              type: "string",
              initialValue: "4:3",
            }),
            defineField({
              name: "subject",
              title: "Panduan Subjek",
              type: "string",
            }),
          ],
          preview: {
            select: {
              title: "caption",
              media: "image",
            },
          },
        }),
      ],
    }),
    defineField({
      name: "youtubeUrl",
      title: "Tautan Video YouTube",
      type: "url",
      hidden: ({ parent }) => parent?.mediaType !== "Video YouTube",
    }),
    defineField({
      name: "duration",
      title: "Label Durasi / Jenis Tayangan",
      type: "string",
      description: "Contoh: 03:45 atau Video Resmi",
      hidden: ({ parent }) => parent?.mediaType !== "Video YouTube",
    }),
    defineField({
      name: "description",
      title: "Deskripsi Video",
      type: "text",
      rows: 3,
      hidden: ({ parent }) => parent?.mediaType !== "Video YouTube",
    }),
    defineField({
      name: "customThumbnail",
      title: "Gambar Sampul Kustom (Opsional)",
      type: "mediaSlot",
      hidden: ({ parent }) => parent?.mediaType !== "Video YouTube",
    }),
  ],
  orderings: [
    {
      title: "Terbaru",
      name: "capturedAtDesc",
      by: [{ field: "capturedAt", direction: "desc" }],
    },
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "mediaType",
      media: "customThumbnail",
    },
  },
});
