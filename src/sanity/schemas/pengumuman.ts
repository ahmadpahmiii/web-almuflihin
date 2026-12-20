import { defineField, defineType } from "sanity";

export const pengumumanType = defineType({
  name: "pengumuman",
  title: "Banner Pengumuman Penting",
  type: "document",
  fields: [
    defineField({
      name: "isActive",
      title: "Tampilkan Banner Pengumuman",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "message",
      title: "Teks Pengumuman (Maksimal 110 Karakter)",
      type: "string",
      validation: (rule) => rule.required().max(110),
    }),
    defineField({
      name: "ctaLabel",
      title: "Teks Tombol Tautan (Opsional)",
      type: "string",
    }),
    defineField({
      name: "ctaHref",
      title: "Tujuan Tautan (misalnya /psb)",
      type: "string",
    }),
    defineField({
      name: "expiresAt",
      title: "Tanggal Kedaluwarsa (Otomatis Tersembunyi)",
      type: "datetime",
      description:
        "Jika diisi, banner akan otomatis disembunyikan setelah melewati tanggal dan waktu WIB ini.",
    }),
  ],
  preview: {
    select: {
      title: "message",
      isActive: "isActive",
    },
    prepare({ title, isActive }) {
      return {
        title: title || "Banner Pengumuman Penting",
        subtitle: isActive ? "Aktif" : "Nonaktif",
      };
    },
  },
});
