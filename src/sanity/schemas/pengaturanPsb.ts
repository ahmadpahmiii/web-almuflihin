import { defineArrayMember, defineField, defineType } from "sanity";

export const pengaturanPsbType = defineType({
  name: "pengaturanPsb",
  title: "Pengaturan PSB",
  type: "document",
  fields: [
    defineField({
      name: "academicYear",
      title: "Tahun Ajaran",
      type: "string",
      description: "Contoh: 2027/2028",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "isOpen",
      title: "Status Pendaftaran Dibuka",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "statusBadgeText",
      title: "Teks Lencana Status",
      type: "string",
      description: "Contoh: Gelombang 2 Sedang Dibuka",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "summary",
      title: "Ringkasan PSB",
      type: "text",
      rows: 3,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "waves",
      title: "Gelombang Pendaftaran",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "id",
              title: "ID Gelombang",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "name",
              title: "Nama Gelombang",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "dateRangeLabel",
              title: "Label Rentang Tanggal",
              type: "string",
              description: "Contoh: 16 Des · 14 Mar",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "startDate",
              title: "Tanggal Mulai",
              type: "date",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "endDate",
              title: "Tanggal Selesai",
              type: "date",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "status",
              title: "Status Gelombang",
              type: "string",
              options: {
                list: ["Akan Datang", "Dibuka", "Ditutup"],
              },
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "note",
              title: "Catatan Singkat",
              type: "text",
              rows: 2,
            }),
          ],
          preview: {
            select: {
              title: "name",
              subtitle: "status",
              dateRange: "dateRangeLabel",
            },
            prepare({ title, subtitle, dateRange }) {
              return {
                title: title || "Gelombang",
                subtitle: `${subtitle ?? ""} · ${dateRange ?? ""}`,
              };
            },
          },
        }),
      ],
    }),
    defineField({
      name: "registrationFeeText",
      title: "Teks Biaya Pendaftaran Awal",
      type: "string",
      description: "Contoh: Rp 250.000",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "feeBreakdown",
      title: "Rincian Informasi Biaya",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "label",
              title: "Komponen Biaya",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "amount",
              title: "Nominal / Keterangan",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "note",
              title: "Catatan",
              type: "text",
              rows: 2,
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "requirements",
      title: "Persyaratan Pendaftaran",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "brochureHighlights",
      title: "Poin Isi Brosur",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "brochurePdf",
      title: "Berkas Brosur PDF (Siap Cetak)",
      type: "file",
      options: {
        accept: "application/pdf",
      },
    }),
    defineField({
      name: "brochurePdfLabel",
      title: "Label Tombol Brosur PDF",
      type: "string",
    }),
    defineField({
      name: "brochurePng",
      title: "Gambar Brosur Resmi (BROSUR-PNG)",
      type: "mediaSlot",
    }),
    defineField({
      name: "brochurePngLabel",
      title: "Label Tombol Brosur PNG",
      type: "string",
    }),
    defineField({
      name: "panitiaWhatsapp",
      title: "Nomor WhatsApp Panitia PSB (Format 628xxx)",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "panitiaDisplayPhone",
      title: "Nomor Telepon Tampil",
      type: "string",
    }),
    defineField({
      name: "panitiaLabel",
      title: "Nama Sekretariat Panitia",
      type: "string",
    }),
  ],
  preview: {
    select: {
      title: "academicYear",
      subtitle: "statusBadgeText",
    },
    prepare({ title, subtitle }) {
      return {
        title: `Pengaturan PSB TA ${title ?? ""}`,
        subtitle: subtitle || "Konfigurasi pendaftaran santri baru",
      };
    },
  },
});
