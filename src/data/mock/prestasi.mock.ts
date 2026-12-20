import type { PrestasiItem } from "@/features/prestasi/domain/types";

export const PRESTASI_MOCK: PrestasiItem[] = [
  {
    id: "prestasi-01",
    title: "3 Medali Emas Kejuaraan Taekwondo Nasional Putri U-16",
    recipientName: "Kontingen Taekwondo Putri U-16",
    category: "Prestasi Santri",
    level: "Nasional",
    eventName: "Kejuaraan Nasional Taekwondo Pelajar",
    location: "Yogyakarta",
    achievedAt: "2025-11-18",
    summary:
      "Kontingen santri putri Pondok Pesantren Al-Muflihin berhasil membawa pulang tiga medali emas pada nomor kyorugi dan poomsae tingkat nasional di Yogyakarta.",
    media: {
      shotId: "PRESTASI-01",
      aspectRatio: "4:3",
      subject:
        "Dokumentasi penyerahan 3 medali emas Kontingen Taekwondo Putri U-16 Al-Muflihin di Yogyakarta.",
      alt: "Kontingen Taekwondo Putri U-16 Pondok Pesantren Al-Muflihin meraih 3 medali emas nasional",
    },
    featured: true,
  },
  {
    id: "prestasi-02",
    title: "Juara 1, 2 & 3 Musabaqah Tilawatil Qur'an (MTQ) ke-51",
    recipientName: "Kafilah Tilawah Al-Qur'an Al-Muflihin",
    category: "Prestasi Santri",
    level: "Kabupaten",
    eventName: "MTQ ke-51 Tingkat Kabupaten Cirebon",
    location: "Kabupaten Cirebon",
    achievedAt: "2025-10-24",
    summary:
      "Santri kafilah Al-Muflihin menorehkan prestasi di tiga cabang tilawah dan tahfidz pada gelaran MTQ ke-51 tingkat Kabupaten Cirebon.",
    media: {
      shotId: "PRESTASI-02",
      aspectRatio: "4:3",
      subject:
        "Foto kafilah Tilawah Al-Qur'an Al-Muflihin menerima piala Juara 1, 2, dan 3 MTQ ke-51 Kabupaten Cirebon.",
      alt: "Kafilah Tilawah Al-Qur'an Al-Muflihin pada MTQ ke-51 Kabupaten Cirebon",
    },
    featured: true,
  },
  {
    id: "prestasi-03",
    title: "Juara 1 Inovasi Pembelajaran Kitab Kuning",
    recipientName: "Ustadz Ahmad Fauzi, S.Pd.I",
    category: "Prestasi Guru",
    level: "Provinsi",
    eventName: "Apresiasi Guru Pesantren Jawa Barat",
    location: "Bandung, Jawa Barat",
    achievedAt: "2026-02-12",
    summary:
      "Dewan asatidz Pondok Pesantren Al-Muflihin meraih juara pertama tingkat Provinsi Jawa Barat atas inovasi metode pengajaran kitab kuning komunikatif di kelas TMI.",
    media: {
      shotId: "PRESTASI-03",
      aspectRatio: "4:3",
      subject:
        "Piagam dan dokumentasi penyerahan penghargaan Juara 1 Inovasi Kitab Kuning Provinsi Jawa Barat untuk Ustadz Ahmad Fauzi, S.Pd.I.",
      alt: "Ustadz Ahmad Fauzi meraih Juara 1 Inovasi Kitab Kuning Provinsi Jawa Barat",
    },
    featured: true,
  },
];
