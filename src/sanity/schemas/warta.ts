import { defineArrayMember, defineField, defineType } from "sanity";

export const wartaType = defineType({
  name: "warta",
  title: "Warta & Berita",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Judul Warta",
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
      title: "Kategori",
      type: "string",
      options: {
        list: [
          "Pendaftaran PSB",
          "Prestasi",
          "Akademik TMI",
          "Kegiatan Santri",
          "Pengumuman",
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "publishedAt",
      title: "Tanggal Publikasi (WIB)",
      type: "datetime",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "authorName",
      title: "Nama Penulis / Bidang",
      type: "string",
      initialValue: "Humas Pondok Pesantren Al-Muflihin",
    }),
    defineField({
      name: "readingTimeMinutes",
      title: "Estimasi Waktu Baca (Menit)",
      type: "number",
      initialValue: 3,
      validation: (rule) => rule.integer().min(1).max(60),
    }),
    defineField({
      name: "excerpt",
      title: "Ringkasan Singkat (Maksimal 160 Karakter)",
      type: "text",
      rows: 3,
      validation: (rule) => rule.required().max(160),
    }),
    defineField({
      name: "coverImage",
      title: "Foto Sampul Warta",
      type: "mediaSlot",
    }),
    defineField({
      name: "body",
      title: "Isi Artikel",
      type: "array",
      of: [
        defineArrayMember({
          type: "block",
          styles: [
            { title: "Paragraf", value: "normal" },
            { title: "Subjudul Besar", value: "h2" },
            { title: "Subjudul Kecil", value: "h3" },
            { title: "Kutipan", value: "blockquote" },
          ],
          lists: [],
        }),
        defineArrayMember({
          name: "quoteBlock",
          title: "Kutipan dengan Sumber",
          type: "object",
          fields: [
            defineField({
              name: "text",
              title: "Teks Kutipan",
              type: "text",
              rows: 3,
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "attribution",
              title: "Narasumber / Keterangan (Opsional)",
              type: "string",
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "featured",
      title: "Jadikan Berita Utama (Featured)",
      type: "boolean",
      initialValue: false,
    }),
  ],
  orderings: [
    {
      title: "Terbaru",
      name: "publishedAtDesc",
      by: [{ field: "publishedAt", direction: "desc" }],
    },
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "category",
      media: "coverImage",
    },
  },
});
