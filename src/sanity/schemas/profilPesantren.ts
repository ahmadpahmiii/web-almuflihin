import { defineArrayMember, defineField, defineType } from "sanity";

export const profilPesantrenType = defineType({
  name: "profilPesantren",
  title: "Profil, Tur Kampus & FAQ",
  type: "document",
  groups: [
    { name: "identitas", title: "Identitas & Hero", default: true },
    { name: "tur", title: "Tur Kampus 24 Jam" },
    { name: "sejarah", title: "Sejarah, Visi & Nilai" },
    { name: "pengasuh", title: "Pengasuh & Fasilitas" },
    { name: "pendidikan", title: "Pendidikan TMI" },
    { name: "kontak", title: "Kontak, Lokasi & FAQ" },
  ],
  fields: [
    // --- Identitas & Hero ---
    defineField({
      name: "institutionName",
      title: "Nama Lembaga",
      type: "string",
      group: "identitas",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "arabicName",
      title: "Nama Arab (Khat)",
      type: "string",
      group: "identitas",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "arabicGreeting",
      title: "Salam Pembuka Arab",
      type: "string",
      group: "identitas",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "tagline",
      title: "Visi Singkat / Tagline",
      type: "string",
      group: "identitas",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "shortSummary",
      title: "Ringkasan Singkat",
      type: "text",
      rows: 3,
      group: "identitas",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "foundedYear",
      title: "Tahun Berdiri / Sistem TMI",
      type: "number",
      group: "identitas",
      validation: (rule) => rule.required().integer().min(1900).max(2100),
    }),
    defineField({
      name: "heroMedia",
      title: "Foto Halaman Utama Kampus (HERO-01)",
      type: "mediaSlot",
      group: "identitas",
    }),
    defineField({
      name: "courtyardHotspots",
      title: "Pin Lokasi Halaman Utama",
      type: "array",
      group: "identitas",
      of: [defineArrayMember({ type: "walkthroughHotspot" })],
    }),
    defineField({
      name: "stats",
      title: "Statistik Utama Pesantren",
      type: "array",
      group: "identitas",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "label",
              title: "Label",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "value",
              title: "Nilai",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "unit",
              title: "Satuan (Opsional)",
              type: "string",
            }),
          ],
          preview: {
            select: { title: "label", subtitle: "value" },
          },
        }),
      ],
    }),

    // --- Tur Kampus 24 Jam ---
    defineField({
      name: "walkthroughTitle",
      title: "Judul Tur Kampus 24 Jam",
      type: "string",
      group: "tur",
    }),
    defineField({
      name: "walkthroughSubtitle",
      title: "Subjudul Tur Kampus",
      type: "text",
      rows: 3,
      group: "tur",
    }),
    defineField({
      name: "walkthroughChapters",
      title: "Babak Tur Kampus (4 Babak)",
      type: "array",
      group: "tur",
      validation: (rule) => rule.max(4),
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "id",
              title: "ID Babak",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "sceneNumber",
              title: "Nomor Babak (01-04)",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "timeLabel",
              title: "Label Waktu WIB",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "title",
              title: "Judul Babak",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "description",
              title: "Narasi Babak",
              type: "text",
              rows: 3,
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "highlights",
              title: "Poin Sorotan",
              type: "array",
              of: [defineArrayMember({ type: "string" })],
            }),
            defineField({
              name: "media",
              title: "Foto Babak",
              type: "mediaSlot",
            }),
            defineField({
              name: "hotspots",
              title: "Pin Lokasi Babak",
              type: "array",
              of: [defineArrayMember({ type: "walkthroughHotspot" })],
            }),
            defineField({
              name: "transitionClipUrl",
              title: "URL Klip Transisi (Opsional)",
              type: "url",
            }),
          ],
          preview: {
            select: {
              title: "title",
              subtitle: "timeLabel",
              media: "media",
            },
          },
        }),
      ],
    }),

    // --- Sejarah, Visi & Nilai ---
    defineField({
      name: "historyTitle",
      title: "Judul Sejarah & Manhaj",
      type: "string",
      group: "sejarah",
    }),
    defineField({
      name: "historyParagraphs",
      title: "Paragraf Sejarah",
      type: "array",
      group: "sejarah",
      of: [defineArrayMember({ type: "text", rows: 4 })],
    }),
    defineField({
      name: "historyMedia",
      title: "Foto Kawasan Sejarah (PROFIL-01)",
      type: "mediaSlot",
      group: "sejarah",
    }),
    defineField({
      name: "vision",
      title: "Visi Pesantren",
      type: "text",
      rows: 2,
      group: "sejarah",
    }),
    defineField({
      name: "missions",
      title: "Misi Pesantren",
      type: "array",
      group: "sejarah",
      of: [defineArrayMember({ type: "text", rows: 2 })],
    }),
    defineField({
      name: "pancaJiwa",
      title: "Panca Jiwa Pondok",
      type: "array",
      group: "sejarah",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "title",
              title: "Nama Jiwa",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "description",
              title: "Penjelasan",
              type: "text",
              rows: 2,
              validation: (rule) => rule.required(),
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "mottos",
      title: "Empat Motto Pondok",
      type: "array",
      group: "sejarah",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "idTitle",
              title: "Motto (Bahasa Indonesia)",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "enSubtitle",
              title: "Subjudul Bahasa Inggris",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "description",
              title: "Penjelasan",
              type: "text",
              rows: 2,
              validation: (rule) => rule.required(),
            }),
          ],
        }),
      ],
    }),

    // --- Pengasuh & Fasilitas ---
    defineField({
      name: "leadership",
      title: "Pimpinan & Pengasuh Pondok",
      type: "array",
      group: "pengasuh",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "name",
              title: "Nama",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "role",
              title: "Jabatan",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "bio",
              title: "Profil Singkat",
              type: "text",
              rows: 3,
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "media",
              title: "Foto Pimpinan",
              type: "mediaSlot",
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "facilities",
      title: "Fasilitas Pondok",
      type: "array",
      group: "pengasuh",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "id",
              title: "ID Fasilitas",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "name",
              title: "Nama Fasilitas",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "description",
              title: "Deskripsi",
              type: "text",
              rows: 2,
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "media",
              title: "Foto Fasilitas",
              type: "mediaSlot",
            }),
          ],
        }),
      ],
    }),

    // --- Pendidikan TMI ---
    defineField({
      name: "overviewTitle",
      title: "Judul Halaman Pendidikan TMI",
      type: "string",
      group: "pendidikan",
    }),
    defineField({
      name: "overviewSummary",
      title: "Ringkasan Pendidikan TMI",
      type: "text",
      rows: 3,
      group: "pendidikan",
    }),
    defineField({
      name: "pendidikanHeaderMedia",
      title: "Foto Utama Pendidikan (PROG-01)",
      type: "mediaSlot",
      group: "pendidikan",
    }),
    defineField({
      name: "stages",
      title: "Jenjang Pendidikan TMI 6 Tahun",
      type: "array",
      group: "pendidikan",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "id",
              title: "ID Jenjang",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "level",
              title: "Tingkat",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "duration",
              title: "Durasi",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "equivalent",
              title: "Kesetaraan",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "entryRequirement",
              title: "Syarat Masuk",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "focus",
              title: "Fokus Pembinaan",
              type: "text",
              rows: 3,
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "highlights",
              title: "Poin Unggulan",
              type: "array",
              of: [defineArrayMember({ type: "string" })],
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "bentoPillars",
      title: "4 Pilar Kurikulum TMI (Showcase Beranda)",
      type: "array",
      group: "pendidikan",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "id",
              title: "ID Pilar",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "tabLabel",
              title: "Label Tab",
              type: "string",
            }),
            defineField({
              name: "metaLabel",
              title: "Label Meta",
              type: "string",
            }),
            defineField({
              name: "watermark",
              title: "Teks Latar (Watermark)",
              type: "string",
            }),
            defineField({
              name: "surfaceTint",
              title: "Warna Latar Hex (Opsional)",
              type: "string",
            }),
            defineField({
              name: "title",
              title: "Judul Pilar",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "description",
              title: "Deskripsi",
              type: "text",
              rows: 3,
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "highlight",
              title: "Sorotan Utama",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "highlights",
              title: "Daftar Sorotan (3 Poin)",
              type: "array",
              of: [defineArrayMember({ type: "string" })],
            }),
            defineField({
              name: "media",
              title: "Foto Pilar",
              type: "mediaSlot",
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "featuredPrograms",
      title: "18 Program Unggulan",
      type: "array",
      group: "pendidikan",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "id",
              title: "ID Program",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "number",
              title: "Nomor Urut",
              type: "number",
              validation: (rule) => rule.required().integer().min(1),
            }),
            defineField({
              name: "title",
              title: "Nama Program",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "category",
              title: "Rumpun Pembinaan",
              type: "string",
              options: {
                list: [
                  "Al-Qur'an & Ibadah",
                  "Bahasa & Akademik TMI",
                  "Kepemimpinan & Karakter",
                  "Keterampilan & Pengembangan",
                ],
              },
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "summary",
              title: "Ringkasan Program",
              type: "text",
              rows: 2,
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {
            select: {
              title: "title",
              subtitle: "category",
              number: "number",
            },
            prepare({ title, subtitle, number }) {
              return {
                title: `${number ?? "-"}. ${title ?? "Program"}`,
                subtitle,
              };
            },
          },
        }),
      ],
    }),
    defineField({
      name: "extracurriculars",
      title: "Ekstrakurikuler & Kegiatan Mingguan",
      type: "array",
      group: "pendidikan",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "id",
              title: "ID Ekskul",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "name",
              title: "Nama Kegiatan",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "category",
              title: "Kategori",
              type: "string",
              options: {
                list: [
                  "Kepramukaan & Beladiri",
                  "Seni & Bahasa",
                  "Olahraga",
                  "Keilmuan & Sosial",
                ],
              },
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "schedule",
              title: "Jadwal",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "description",
              title: "Deskripsi",
              type: "text",
              rows: 2,
              validation: (rule) => rule.required(),
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "dailySchedule",
      title: "Jadwal Harian Santri",
      type: "array",
      group: "pendidikan",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "time",
              title: "Waktu (WIB)",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "activity",
              title: "Kegiatan",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "period",
              title: "Kelompok Waktu",
              type: "string",
              options: {
                list: ["Pagi & Ibadah", "Akademik & Siang", "Sore & Malam"],
              },
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "note",
              title: "Catatan (Opsional)",
              type: "string",
            }),
          ],
          preview: {
            select: { title: "time", subtitle: "activity" },
          },
        }),
      ],
    }),

    // --- Kontak, Lokasi & FAQ ---
    defineField({
      name: "address",
      title: "Alamat Lengkap Kampus",
      type: "text",
      rows: 2,
      group: "kontak",
    }),
    defineField({
      name: "postalCode",
      title: "Kode Pos",
      type: "string",
      group: "kontak",
    }),
    defineField({
      name: "officeHours",
      title: "Jam Layanan Sekretariat",
      type: "string",
      group: "kontak",
    }),
    defineField({
      name: "phoneDisplay",
      title: "Nomor Telepon / WhatsApp Tampil",
      type: "string",
      group: "kontak",
    }),
    defineField({
      name: "whatsappNumber",
      title: "Nomor WhatsApp Resmi (Format 628xxx)",
      type: "string",
      group: "kontak",
    }),
    defineField({
      name: "email",
      title: "Surel Resmi (Email)",
      type: "string",
      group: "kontak",
    }),
    defineField({
      name: "googleMapsEmbedUrl",
      title: "URL Embed Google Maps",
      type: "url",
      group: "kontak",
    }),
    defineField({
      name: "googleMapsDirectUrl",
      title: "URL Langsung Google Maps",
      type: "url",
      group: "kontak",
    }),
    defineField({
      name: "socialLinks",
      title: "Kanal Media Sosial Resmi",
      type: "array",
      group: "kontak",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "platform",
              title: "Platform",
              type: "string",
              options: {
                list: [
                  "instagram",
                  "youtube",
                  "tiktok",
                  "facebook",
                  "whatsapp",
                ],
              },
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "label",
              title: "Label",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "handle",
              title: "Nama Akun / Handle",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "url",
              title: "Tautan URL",
              type: "url",
              validation: (rule) => rule.required(),
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "faqs",
      title: "FAQ Wali Santri",
      type: "array",
      group: "kontak",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "id",
              title: "ID Pertanyaan",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "question",
              title: "Pertanyaan",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "answer",
              title: "Jawaban",
              type: "text",
              rows: 3,
              validation: (rule) => rule.required(),
            }),
          ],
        }),
      ],
    }),
  ],
  preview: {
    select: {
      title: "institutionName",
      subtitle: "tagline",
    },
    prepare({ title, subtitle }) {
      return {
        title: title || "Profil Pondok Pesantren Al-Muflihin",
        subtitle: subtitle || "Pengaturan utama profil, tur kampus & FAQ",
      };
    },
  },
});
