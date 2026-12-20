import type { GaleriData } from "@/features/galeri/domain/types";

export const GALERI_MOCK: GaleriData = {
  photos: [
    {
      id: "galeri-01",
      caption:
        "Suasana pagi di halaman utama dan masjid Pondok Pesantren Al-Muflihin menjelang masuk kelas TMI.",
      category: "Kampus",
      capturedAt: "2026-08-14",
      media: {
        shotId: "GALERI-01",
        aspectRatio: "4:3",
        subject:
          "Foto dokumenter candid lingkungan masjid dan halaman utama Al-Muflihin saat pagi hari.",
        alt: "Halaman utama dan masjid Pondok Pesantren Al-Muflihin pada pagi hari",
      },
    },
    {
      id: "galeri-02",
      caption:
        "Halaqah setoran Hifdzul Qur'an santri bersama musyrif di serambi masjid pondok.",
      category: "Akademik",
      capturedAt: "2026-09-02",
      media: {
        shotId: "GALERI-02",
        aspectRatio: "4:3",
        subject:
          "Santri mengikuti halaqah setoran hafalan Al-Qur'an bersama ustadz pembimbing di serambi masjid.",
        alt: "Halaqah Hifdzul Qur'an santri Pondok Pesantren Al-Muflihin",
      },
    },
    {
      id: "galeri-03",
      caption:
        "Diskusi dan praktik percakapan Bahasa Arab aktif pada jam pembelajaran TMI di kelas.",
      category: "Akademik",
      capturedAt: "2026-09-18",
      media: {
        shotId: "GALERI-03",
        aspectRatio: "4:3",
        subject:
          "Interaksi belajar mengajar Bahasa Arab dan kajian kitab kuning di ruang kelas TMI Al-Muflihin.",
        alt: "Kegiatan belajar mengajar kelas TMI Al-Muflihin",
      },
    },
    {
      id: "galeri-04",
      caption:
        "Latihan rutin kepramukaan dan baris-berbaris regu santri di lapangan utama setiap Kamis sore.",
      category: "Kegiatan Santri",
      capturedAt: "2026-10-08",
      media: {
        shotId: "GALERI-04",
        aspectRatio: "4:3",
        subject:
          "Kegiatan ekstrakurikuler Pramuka santri di lapangan terbuka Pondok Pesantren Al-Muflihin.",
        alt: "Latihan Pramuka santri Pondok Pesantren Al-Muflihin",
      },
    },
    {
      id: "galeri-05",
      caption:
        "Penampilan santri pada malam Pagelaran Seni Panggung Gembira dalam rangkaian Khutbatul Arsy.",
      category: "Kegiatan Santri",
      capturedAt: "2026-07-28",
      media: {
        shotId: "GALERI-05",
        aspectRatio: "4:3",
        subject:
          "Suasana pentas seni Panggung Gembira santri akhir TMI dengan tata panggung rapi.",
        alt: "Pagelaran Seni Panggung Gembira Pondok Pesantren Al-Muflihin",
      },
    },
    {
      id: "galeri-06",
      caption:
        "Penyerahan apresiasi dan foto bersama peraih medali kejuaraan Taekwondo serta kafilah MTQ pondok.",
      category: "Prestasi",
      capturedAt: "2025-11-22",
      media: {
        shotId: "GALERI-06",
        aspectRatio: "4:3",
        subject:
          "Santri berprestasi bersama Pimpinan Pondok memegang piala dan medali kejuaraan.",
        alt: "Santri berprestasi Pondok Pesantren Al-Muflihin bersama pimpinan",
      },
    },
  ],
  videos: [
    {
      id: "video-01",
      title: "Profil Pondok Pesantren Modern Al-Muflihin Cirebon",
      category: "Kampus",
      duration: "Video Resmi",
      capturedAt: "2026-08-01",
      description:
        "Tayangan pengenalan lingkungan kampus, kehidupan berasrama, serta kegiatan pendidikan TMI Pondok Pesantren Al-Muflihin Gebang Ilir, Cirebon.",
      youtubeId: "06ADuXXme2Y",
      youtubeUrl: "https://www.youtube.com/watch?v=06ADuXXme2Y",
      thumbnail: {
        shotId: "VIDEO-01",
        aspectRatio: "16:9",
        subject:
          "Cuplikan udara (drone) kawasan Pondok Pesantren Al-Muflihin untuk sampul video profil resmi YouTube.",
        alt: "Sampul video profil Pondok Pesantren Al-Muflihin Cirebon",
      },
    },
    {
      id: "video-02",
      title: "Dokumentasi Lingkungan & Aktivitas Pondok Pesantren Al-Muflihin",
      category: "Kegiatan Santri",
      duration: "Dokumentasi",
      capturedAt: "2026-07-30",
      description:
        "Rangkuman suasana pondok, fasilitas belajar, dan aktivitas keseharian santri Pondok Pesantren Al-Muflihin di jalur Pantura Gebang Ilir, Cirebon.",
      youtubeId: "2BFPcGPp76U",
      youtubeUrl: "https://www.youtube.com/watch?v=2BFPcGPp76U",
      thumbnail: {
        shotId: "VIDEO-02",
        aspectRatio: "16:9",
        subject:
          "Dokumentasi suasana kampus dan aktivitas santri Pondok Pesantren Al-Muflihin untuk sampul video YouTube.",
        alt: "Sampul video dokumentasi Pondok Pesantren Al-Muflihin Cirebon",
      },
    },
  ],
};
