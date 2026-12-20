import type {
  AnnouncementConfig,
  ProfilPesantren,
} from "@/features/profil/domain/types";

export const ANNOUNCEMENT_MOCK: AnnouncementConfig = {
  isActive: true,
  message:
    "Pendaftaran Santri Baru (PSB) Tahun Ajaran 2027/2028 Gelombang 2 telah dibuka hingga 14 Maret 2027.",
  ctaLabel: "Lihat Info PSB",
  ctaHref: "/psb",
  expiresAt: "2027-06-30",
};

export const PROFIL_MOCK: ProfilPesantren = {
  institutionName: "Pondok Pesantren Al-Muflihin",
  arabicName: "مَعْهَدُ الْمُفْلِحِينَ الْإِسْلَامِي",
  arabicGreeting: "أَهْلًا وَسَهْلًا بِكُمْ فِي مَعْهَدِ الْمُفْلِحِينَ الْإِسْلَامِي",
  tagline:
    "Menjadi Pesantren Unggulan Pencetak Generasi Shalih, Cerdas dan Berprestasi.",
  shortSummary:
    "Pendidikan berasrama sistem TMI 6 tahun bermanhaj Darunnajah dan Gontor di Gebang Ilir, Cirebon, memadukan ilmu agama, bahasa aktif, dan karakter mandiri.",
  foundedYear: 2003,
  heroMedia: {
    shotId: "HERO-01",
    aspectRatio: "4:3",
    subject:
      "Foto lanskap pagi hari halaman utama dan gedung ikonik Pondok Pesantren Al-Muflihin Cirebon dengan pencahayaan alami bersih.",
    alt: "Halaman utama kampus Pondok Pesantren Al-Muflihin Cirebon",
  },
  courtyardHotspots: [
    { label: "SERAMBI KAMPUS", u: 0.26, v: 0.44, inTime: 1.78, outTime: 2.38 },
    { label: "PENDOPO MASJID", u: 0.68, v: 0.36, inTime: 1.88, outTime: 2.38 },
  ],
  stats: [
    { label: "Sistem TMI Sejak", value: "2003" },
    { label: "Santri Aktif", value: "648", unit: "Santri" },
    { label: "Alumni Tersebar", value: "1.485", unit: "Alumni" },
    { label: "Dewan Asatidz", value: "68", unit: "Pendidik" },
  ],
  walkthroughTitle: "Sehari di Al-Muflihin",
  walkthroughSubtitle:
    "Ritme pembinaan 24 jam di lingkungan berasrama yang memadukan kedisiplinan ibadah, pendalaman akademik TMI, kenyamanan hunian, dan kemandirian santri.",
  walkthroughChapters: [
    {
      id: "masjid-ibadah",
      sceneNumber: "01",
      timeLabel: "04.00 WIB",
      title: "Masjid & Pembinaan Ibadah",
      description:
        "Hari dimulai di masjid pondok sebelum fajar dengan qiyamul lail, Shalat Subuh berjamaah, dzikir pagi, dan halaqah Hifdzul Qur'an yang dibimbing langsung para musyrif.",
      highlights: [
        "Shalat Tahajjud dan Subuh berjamaah",
        "Setoran halaqah Hifdzul Qur'an pagi",
        "Pembinaan adab dan dzikir harian",
      ],
      media: {
        shotId: "STORY-01",
        aspectRatio: "4:3",
        subject:
          "Masjid Pondok Pesantren Al-Muflihin pada waktu pagi hari dengan suasana jamaah santri dan kedalaman ruang arsitektural.",
        alt: "Suasana pagi di Masjid Pondok Pesantren Al-Muflihin",
      },
      hotspots: [
        {
          label: "HALAQAH HIFDZUL QUR'AN",
          u: 0.69,
          v: 0.65,
          inTime: 2.88,
          outTime: 3.92,
        },
        {
          label: "ARSITEKTUR MASJID PONDOK",
          u: 0.76,
          v: 0.32,
          inTime: 3.0,
          outTime: 3.92,
        },
      ],
    },
    {
      id: "kelas-tmi",
      sceneNumber: "02",
      timeLabel: "07.00 WIB",
      title: "Ruang Kelas & Manhaj TMI",
      description:
        "Kegiatan belajar formal Tarbiyatul Mu'allimin al-Islamiyah (TMI) memadukan kurikulum pesantren bermanhaj Darunnajah dan Gontor dengan jenjang SMP/MTs serta SMA/MA secara terpadu.",
      highlights: [
        "Pembiasaan Bahasa Arab dan Bahasa Inggris aktif",
        "Kajian kitab kuning dan dirasah Islamiyah",
        "Pendampingan akademik kelas kecil dan terukur",
      ],
      media: {
        shotId: "STORY-02",
        aspectRatio: "4:3",
        subject:
          "Kegiatan belajar mengajar kelas TMI dengan santri berseragam rapi dalam sesi bahasa aktif dan kajian kitab kuning.",
        alt: "Kegiatan belajar mengajar di ruang kelas TMI Al-Muflihin",
      },
      hotspots: [
        {
          label: "KELAS TERPADU SMP & MA",
          u: 0.62,
          v: 0.54,
          inTime: 4.5,
          outTime: 5.55,
        },
        {
          label: "BAHASA ARAB & INGGRIS AKTIF",
          u: 0.26,
          v: 0.32,
          inTime: 4.62,
          outTime: 5.55,
        },
      ],
    },
    {
      id: "tur-asrama",
      sceneNumber: "03",
      timeLabel: "14.00 WIB",
      title: "Tur Asrama & Fasilitas Pondok",
      description:
        "Usai KBM siang, santri kembali ke asrama yang bersih, tertib, dan terpisah antara putra dan putri. Seluruh aktivitas hunian, istirahat, serta makan bersama berada dalam pengawasan musyrif 24 jam.",
      highlights: [
        "Kamar asrama bersih dengan tata tertib harian",
        "Perpustakaan pondok dan ruang baca santri",
        "Dapur umum higienis dan pendampingan kesehatan",
      ],
      media: {
        shotId: "STORY-03",
        aspectRatio: "4:3",
        subject:
          "Koridor dan kamar asrama santri yang rapi dan terang, perpustakaan pondok, serta area belajar bersama yang bersih.",
        alt: "Fasilitas asrama dan ruang belajar santri Pondok Pesantren Al-Muflihin",
      },
      hotspots: [
        {
          label: "KAMAR ASRAMA TERTIB",
          u: 0.18,
          v: 0.5,
          inTime: 6.15,
          outTime: 7.2,
        },
        {
          label: "RUANG BELAJAR & MUSYRIF 24 JAM",
          u: 0.38,
          v: 0.72,
          inTime: 6.25,
          outTime: 7.2,
        },
        {
          label: "TAMAN LINGKUNGAN ASRI",
          u: 0.76,
          v: 0.46,
          inTime: 6.35,
          outTime: 7.2,
        },
      ],
    },
    {
      id: "ekskul-kepemimpinan",
      sceneNumber: "04",
      timeLabel: "16.00 · 21.00 WIB",
      title: "Ekstrakurikuler & Kepemimpinan",
      description:
        "Sore hingga malam menjadi ruang menempa bakat dan jiwa kepemimpinan melalui OSAM, Pramuka, Taekwondo, latihan pidato tiga bahasa (Muhadhoroh), serta belajar malam terbimbing.",
      highlights: [
        "Organisasi Santri Al-Muflihin (OSAM) dan Pramuka",
        "Latihan pidato tiga bahasa (Muhadhoroh)",
        "Belajar malam terbimbing sebelum waktu istirahat",
      ],
      media: {
        shotId: "STORY-04",
        aspectRatio: "4:3",
        subject:
          "Aktivitas sore ekstrakurikuler Pramuka, Taekwondo, latihan pidato Muhadhoroh, dan kegiatan kepemimpinan OSAM.",
        alt: "Kegiatan ekstrakurikuler dan kepemimpinan santri Al-Muflihin",
      },
      hotspots: [
        {
          label: "KEPEMIMPINAN OSAM & PRAMUKA",
          u: 0.4,
          v: 0.54,
          inTime: 7.8,
          outTime: 8.8,
        },
        {
          label: "MUHADHOROH TIGA BAHASA",
          u: 0.73,
          v: 0.54,
          inTime: 7.92,
          outTime: 8.8,
        },
      ],
    },
  ],
  historyTitle: "Sejarah & Manhaj Pendidikan",
  historyParagraphs: [
    "Pondok Pesantren Al-Muflihin berdiri di Desa Gebang Ilir, Kecamatan Gebang, Kabupaten Cirebon, dan mulai menerapkan sistem pendidikan Tarbiyatul Mu'allimin al-Islamiyah (TMI) sejak tahun 2003. Lembaga ini hadir menjawab kebutuhan masyarakat akan pendidikan Islam berasrama yang seimbang antara tafaqquh fid-din, penguasaan bahasa asing, dan kecakapan hidup modern.",
    "Mengacu pada manhaj pendidikan Pondok Pesantren Darunnajah dan Pondok Modern Darussalam Gontor, seluruh aktivitas santri selama 24 jam dirancang sebagai kurikulum kehidupan. Santri tidak hanya belajar di dalam kelas, melainkan juga ditempa melalui kehidupan asrama, disiplin berorganisasi, dan keteladanan langsung dari para pengasuh serta dewan asatidz.",
    "Hingga saat ini, Pondok Pesantren Al-Muflihin terus berkomitmen melahirkan alumni yang berakhlak mulia, berwawasan luas, siap melanjutkan studi ke perguruan tinggi dalam maupun luar negeri, serta mampu berkontribusi nyata di tengah masyarakat.",
  ],
  historyMedia: {
    shotId: "PROFIL-01",
    aspectRatio: "16:10",
    subject:
      "Foto lanskap luas kawasan Pondok Pesantren Al-Muflihin Gebang Ilir Cirebon atau dokumentasi gedung sejarah berdirinya pesantren.",
    alt: "Kawasan kampus Pondok Pesantren Al-Muflihin Gebang Ilir Cirebon",
  },
  vision:
    "Menjadi Pesantren Unggulan Pencetak Generasi Shalih, Cerdas dan Berprestasi.",
  missions: [
    "Menyelenggarakan pendidikan Islam terpadu sistem TMI 6 tahun yang memadukan ilmu agama, sains, dan penguasaan Bahasa Arab serta Bahasa Inggris aktif.",
    "Membina akhlakul karimah, kedisiplinan ibadah, dan kecintaan terhadap Al-Qur'an dalam lingkungan berasrama yang aman dan kondusif.",
    "Menumbuhkan jiwa kepemimpinan, kemandirian, dan kepekaan sosial santri melalui pembinaan organisasi serta pengabdian masyarakat.",
    "Mengembangkan potensi akademik, seni, olahraga, dan keterampilan teknologi santri agar berdaya saing di tingkat daerah hingga nasional.",
  ],
  pancaJiwa: [
    {
      title: "Keikhlasan",
      description:
        "Berbuat dan menuntut ilmu semata-mata mengharap ridha Allah SWT, tanpa pamrih duniawi.",
    },
    {
      title: "Kesederhanaan",
      description:
        "Hidup wajar, bersahaja, dan tidak berlebihan sebagai wujud keteguhan hati serta ketenangan jiwa.",
    },
    {
      title: "Ukhuwah Islamiyah",
      description:
        "Menjalin persaudaraan yang tulus lintas daerah dan latar belakang dalam kehidupan berasrama.",
    },
    {
      title: "Berdikari",
      description:
        "Mandiri dalam mengurus diri, mengelola organisasi santri, serta bertanggung jawab atas amanah.",
    },
    {
      title: "Kebebasan",
      description:
        "Bebas berpikir kreatif dan menentukan masa depan dalam koridor syariat dan nilai pesantren.",
    },
  ],
  mottos: [
    {
      idTitle: "Berbudi Tinggi",
      enSubtitle: "Noble Character",
      description:
        "Menjunjung tinggi adab kepada Allah, orang tua, guru, dan sesama dalam setiap tindakan.",
    },
    {
      idTitle: "Berbadan Sehat",
      enSubtitle: "Sound Body",
      description:
        "Menjaga kebugaran jasmani melalui pola hidup teratur, olahraga rutin, dan kebersihan lingkungan.",
    },
    {
      idTitle: "Berpengetahuan Luas",
      enSubtitle: "Broad Knowledge",
      description:
        "Menguasai ilmu keislaman klasik dan pengetahuan umum secara mendalam dan seimbang.",
    },
    {
      idTitle: "Berpikiran Bebas",
      enSubtitle: "Independent Mind",
      description:
        "Mampu menalar secara jernih, kritis, terbuka, dan siap mengambil keputusan bijak.",
    },
  ],
  leadership: [
    {
      name: "Pimpinan & Pengasuh Pondok",
      role: "Pimpinan Pondok Pesantren Al-Muflihin",
      bio: "Membimbing arah pendidikan, pengasuhan santri, dan kesinambungan manhaj TMI Darunnajah serta Gontor bersama jajaran Majelis Guru dan Dewan Asatidz yang bermukim di lingkungan pondok.",
      media: {
        shotId: "PIMPINAN-01",
        aspectRatio: "3:4",
        subject:
          "Potret resmi Pimpinan atau Pengasuh Pondok Pesantren Al-Muflihin dengan pencahayaan alami dan komposisi kepala lega.",
        alt: "Pimpinan Pondok Pesantren Al-Muflihin Cirebon",
      },
    },
  ],
  facilities: [
    {
      id: "perpustakaan",
      name: "Perpustakaan & Ruang Baca",
      description:
        "Koleksi kitab turats, buku pelajaran TMI, literatur berbahasa Arab dan Inggris, serta ruang baca tenang bagi santri.",
      media: {
        shotId: "FASILITAS-01",
        aspectRatio: "4:3",
        subject:
          "Ruang perpustakaan Pondok Pesantren Al-Muflihin dengan rak buku tertata dan santri sedang membaca.",
        alt: "Perpustakaan Pondok Pesantren Al-Muflihin",
      },
    },
    {
      id: "lapangan-aula",
      name: "Lapangan Olahraga & Aula Serbaguna",
      description:
        "Sarana pembinaan fisik harian, kegiatan kepramukaan, pentas Panggung Gembira, serta forum muhadhoroh akbar.",
      media: {
        shotId: "FASILITAS-02",
        aspectRatio: "4:3",
        subject:
          "Lapangan olahraga terpadu dan aula serbaguna Pondok Pesantren Al-Muflihin dalam pencahayaan pagi.",
        alt: "Lapangan olahraga dan aula serbaguna Al-Muflihin",
      },
    },
    {
      id: "lab-kantin",
      name: "Laboratorium Komputer & Kantin Sehat",
      description:
        "Fasilitas praktik literasi digital dan komputerisasi bagi santri TMI serta koperasi dan kantin sehat yang diawasi pondok.",
      media: {
        shotId: "FASILITAS-03",
        aspectRatio: "4:3",
        subject:
          "Laboratorium komputer santri dan area koperasi atau kantin sehat yang bersih di lingkungan pondok.",
        alt: "Laboratorium komputer dan kantin sehat Al-Muflihin",
      },
    },
  ],
};
