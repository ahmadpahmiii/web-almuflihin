import type { PendidikanData } from "@/features/pendidikan/domain/types";

export const PENDIDIKAN_MOCK: PendidikanData = {
  overviewTitle: "Tarbiyatul Mu'allimin al-Islamiyah (TMI)",
  overviewSummary:
    "Program pendidikan berasrama terpadu selama 6 tahun (setingkat SMP/MTs dan SMA/MA) yang memadukan kurikulum pesantren modern bermanhaj Darunnajah dan Gontor dengan ijazah formal diakui negara.",
  headerMedia: {
    shotId: "PROG-01",
    aspectRatio: "16:9",
    subject:
      "Santri mengikuti halaqah Hifdzul Qur'an dan pembelajaran TMI di masjid atau pendopo kampus Al-Muflihin.",
    alt: "Pembelajaran Hifdzul Qur'an dan TMI di Pondok Pesantren Al-Muflihin",
  },
  stages: [
    {
      id: "tmi-menengah-pertama",
      level: "Kelas 1 hingga Kelas 3 TMI",
      duration: "3 Tahun",
      equivalent: "Setara SMP / MTs",
      entryRequirement: "Lulusan SD atau MI sederajat",
      focus:
        "Fondasi aqidah, kelancaran membaca dan menghafal Al-Qur'an, pembiasaan disiplin ibadah, serta penguasaan aktif kosakata dasar Bahasa Arab dan Bahasa Inggris.",
      highlights: [
        "Tahsin dan target hafalan Al-Qur'an bertahap",
        "Percakapan harian Bahasa Arab dan Inggris (Muhadatsah)",
        "Pembinaan dasar kitab kuning dan ilmu alat",
      ],
    },
    {
      id: "tmi-menengah-atas",
      level: "Kelas 4 hingga Kelas 6 TMI",
      duration: "3 Tahun",
      equivalent: "Setara SMA / MA",
      entryRequirement:
        "Lanjutan Kelas 3 TMI atau pendaftar baru lulusan SMP/MTs (program penyesuaian bahasa)",
      focus:
        "Pendalaman dirasah Islamiyah, kajian kitab kuning tingkat lanjut, penguasaan retorika dakwah, praktik mengajar (Amaliyatut Tadris), dan persiapan studi lanjut.",
      highlights: [
        "Micro Teaching dan Praktik Pengabdian Masyarakat (PPM)",
        "Kajian kitab kuning dan fiqh perbandingan",
        "Bimbingan masuk perguruan tinggi dalam dan luar negeri",
      ],
    },
  ],
  bentoPillars: [
    {
      id: "pillar-tahfidz",
      tabLabel: "01 Tahfidz & Ibadah",
      metaLabel: "Pilar 01 · Al-Qur'an & Ibadah",
      watermark: "QUR'AN",
      surfaceTint: "#FFFFFF",
      title: "Hifdzul Qur'an & Pembinaan Ibadah",
      description:
        "Program tahsin dan tahfidz harian terstruktur setiap usai Subuh dan Maghrib dengan bimbingan musyrif bersanad di lingkungan masjid pondok.",
      highlight: "Halaqah rutin dua kali sehari",
      highlights: [
        "Halaqah rutin dua kali sehari usai Subuh dan Maghrib",
        "Perbaikan makharijul huruf dan setoran talaqqi bersanad",
        "Pembiasaan qiyamul lail, shalat berjamaah, dan adab harian",
      ],
      media: {
        shotId: "PROG-01",
        aspectRatio: "16:9",
        subject:
          "Santri mengikuti halaqah Hifdzul Qur'an di masjid atau pendopo pondok dalam suasana khusyuk.",
        alt: "Program Hifdzul Qur'an Pondok Pesantren Al-Muflihin",
      },
    },
    {
      id: "pillar-bahasa",
      tabLabel: "02 Bahasa Aktif",
      metaLabel: "Pilar 02 · Dwibahasa Harian",
      watermark: "LUGHAH",
      surfaceTint: "#EAF2EE",
      title: "Bahasa Arab & Inggris Aktif",
      description:
        "Lingkungan komunikasi dwibahasa harian, pengayaan kosakata pagi (Mufradat dan Vocab), serta latihan pidato tiga bahasa (Muhadhoroh).",
      highlight: "Wajib komunikasi harian dwibahasa",
      highlights: [
        "Wajib komunikasi harian Bahasa Arab dan Bahasa Inggris",
        "Pemberian Mufradat dan Vocab setiap pagi di asrama",
        "Latihan retorika dan pidato tiga bahasa (Muhadhoroh)",
      ],
      media: {
        shotId: "PROG-02",
        aspectRatio: "4:3",
        subject:
          "Santri berlatih pidato tiga bahasa (Muhadhoroh) dan percakapan Bahasa Arab serta Inggris di kelas.",
        alt: "Latihan Muhadhoroh dan bahasa aktif santri Al-Muflihin",
      },
    },
    {
      id: "pillar-tmi",
      tabLabel: "03 Kurikulum TMI",
      metaLabel: "Pilar 03 · Tarbiyatul Mu'allimin al-Islamiyah",
      watermark: "MANHAJ",
      surfaceTint: "#F3F4F2",
      title: "Kurikulum TMI 6 Tahun Terpadu",
      description:
        "Menggabungkan materi kepesantrenan bermanhaj Darunnajah dan Gontor dengan pendidikan formal setara SMP/MTs serta SMA/MA yang diakui negara.",
      highlight: "Ijazah TMI serta kesetaraan formal",
      highlights: [
        "Manhaj terpadu Darunnajah dan Pondok Modern Gontor",
        "Ijazah TMI serta kesetaraan formal SMP/MTs dan SMA/MA",
        "Kajian kitab kuning (Turats), sains, dan ujian lisan Syafahi",
      ],
      media: {
        shotId: "FASILITAS-01",
        aspectRatio: "4:3",
        subject:
          "Perpustakaan kitab turats dan ruang baca tenang Pondok Pesantren Al-Muflihin.",
        alt: "Perpustakaan kitab turats dan ruang baca TMI Al-Muflihin",
      },
    },
    {
      id: "pillar-kepemimpinan",
      tabLabel: "04 Kepemimpinan",
      metaLabel: "Pilar 04 · Kaderisasi & Kemandirian",
      watermark: "QADAH",
      surfaceTint: "#EDEBE4",
      title: "Kaderisasi Kepemimpinan & PPM",
      description:
        "Santri ditempa menjadi pribadi berdikari melalui amanah pengurus OSAM, latihan mengajar (Micro Teaching), ekstrakurikuler, dan pengabdian masyarakat.",
      highlight: "Praktik kepemimpinan nyata 24 jam",
      highlights: [
        "Amanah kepemimpinan harian lewat Organisasi Santri (OSAM)",
        "Praktik mengajar terbimbing (Amaliyatut Tadris) kelas akhir",
        "Pramuka, Taekwondo, seni Islami, dan Pengabdian Masyarakat",
      ],
      media: {
        shotId: "FASILITAS-02",
        aspectRatio: "4:3",
        subject:
          "Lapangan olahraga dan pendopo serbaguna kegiatan kepemimpinan santri Al-Muflihin.",
        alt: "Lapangan olahraga dan pendopo kegiatan kepemimpinan santri Al-Muflihin",
      },
    },
  ],
  featuredPrograms: [
    {
      id: "prog-01",
      number: 1,
      title: "Tahsin & Qiro'atul Qur'an",
      category: "Al-Qur'an & Ibadah",
      summary:
        "Perbaikan makharijul huruf dan tajwid secara talaqqi sebagai fondasi seluruh santri baru.",
    },
    {
      id: "prog-02",
      number: 2,
      title: "Hifdzul Qur'an Terprogram",
      category: "Al-Qur'an & Ibadah",
      summary:
        "Halaqah hafalan Al-Qur'an harian dengan target juz terukur dan murajaah pekanan.",
    },
    {
      id: "prog-03",
      number: 3,
      title: "Pembinaan Shalat Berjamaah & Sunnah",
      category: "Al-Qur'an & Ibadah",
      summary:
        "Kedisiplinan shalat lima waktu berjamaah, qiyamul lail, dan puasa sunnah Senin Kamis.",
    },
    {
      id: "prog-04",
      number: 4,
      title: "Praktik Imamah & Khutbah",
      category: "Al-Qur'an & Ibadah",
      summary:
        "Pelatihan menjadi imam shalat rawatib, khatib Jumat, dan pemimpin doa di masyarakat.",
    },
    {
      id: "prog-05",
      number: 5,
      title: "Bimbingan Tilawah & Seni Baca Al-Qur'an",
      category: "Al-Qur'an & Ibadah",
      summary:
        "Pengembangan irama tilawah bagi santri berbakat sebagai persiapan kafilah MTQ daerah.",
    },
    {
      id: "prog-06",
      number: 6,
      title: "Lingkungan Bahasa Arab & Inggris Aktif",
      category: "Bahasa & Akademik TMI",
      summary:
        "Penerapan komunikasi harian dwibahasa di seluruh area asrama dan lingkungan belajar.",
    },
    {
      id: "prog-07",
      number: 7,
      title: "Pemberian Mufradat & Vocab Pagi",
      category: "Bahasa & Akademik TMI",
      summary:
        "Pengayaan kosakata Arab dan Inggris setiap pagi yang langsung dipraktikkan dalam kalimat.",
    },
    {
      id: "prog-08",
      number: 8,
      title: "Kajian Kitab Kuning (Turats)",
      category: "Bahasa & Akademik TMI",
      summary:
        "Pendalaman nahwu, sharaf, fiqh, tauhid, dan akhlak dari kitab klasik muktabar.",
    },
    {
      id: "prog-09",
      number: 9,
      title: "Pembelajaran Akademik Terpadu SMP & MA",
      category: "Bahasa & Akademik TMI",
      summary:
        "Penguasaan sains, matematika, dan literasi modern sejajar dengan standar pendidikan nasional.",
    },
    {
      id: "prog-10",
      number: 10,
      title: "Ujian Lisan (Syafahi) & Tulis (Tahriri)",
      category: "Bahasa & Akademik TMI",
      summary:
        "Evaluasi akademik menyeluruh tiap semester untuk menguji pemahaman konsep dan kelancaran bahasa.",
    },
    {
      id: "prog-11",
      number: 11,
      title: "Muhadhoroh Tiga Bahasa",
      category: "Kepemimpinan & Karakter",
      summary:
        "Latihan pidato rutin dalam Bahasa Indonesia, Arab, dan Inggris guna membangun kepercayaan diri.",
    },
    {
      id: "prog-12",
      number: 12,
      title: "Organisasi Santri Al-Muflihin (OSAM)",
      category: "Kepemimpinan & Karakter",
      summary:
        "Latihan manajemen organisasi, rapat kerja, dan tanggung jawab kepengurusan harian antar santri.",
    },
    {
      id: "prog-13",
      number: 13,
      title: "Amaliyatut Tadris (Micro Teaching)",
      category: "Kepemimpinan & Karakter",
      summary:
        "Praktik mengajar terbimbing bagi santri akhir TMI lengkap dengan penyusunan i'dad dan evaluasi dewan guru.",
    },
    {
      id: "prog-14",
      number: 14,
      title: "Praktik Pengabdian Masyarakat (PPM)",
      category: "Kepemimpinan & Karakter",
      summary:
        "Program terjun langsung santri kelas akhir ke masyarakat untuk mengajar dan mendampingi kegiatan keagamaan.",
    },
    {
      id: "prog-15",
      number: 15,
      title: "Khutbatul Arsy & Pekan Perkenalan",
      category: "Kepemimpinan & Karakter",
      summary:
        "Orientasi nilai kepesantrenan tahunan yang meneguhkan Panca Jiwa, motto, dan disiplin seluruh santri.",
    },
    {
      id: "prog-16",
      number: 16,
      title: "Literasi Digital & Komputerisasi Santri",
      category: "Keterampilan & Pengembangan",
      summary:
        "Pelatihan pengolah dokumen, desain publikasi dakwah, dan pemanfaatan teknologi secara bijak.",
    },
    {
      id: "prog-17",
      number: 17,
      title: "Pembinaan Minat Olahraga & Beladiri",
      category: "Keterampilan & Pengembangan",
      summary:
        "Pembinaan prestasi cabang Taekwondo, futsal, bulu tangkis, dan kebugaran jasmani santri.",
    },
    {
      id: "prog-18",
      number: 18,
      title: "Karya Seni, Kaligrafi & Jurnalistik",
      category: "Keterampilan & Pengembangan",
      summary:
        "Pengembangan kreativitas melalui kaligrafi Arab, hadrah, majalah dinding, serta Panggung Gembira.",
    },
  ],
  extracurriculars: [
    {
      id: "ekskul-pramuka",
      name: "Gerakan Pramuka",
      category: "Kepramukaan & Beladiri",
      schedule: "Kamis · 14.00 WIB",
      description:
        "Kegiatan wajib mingguan untuk melatih ketangkasan, kepemimpinan regu, dan kerja sama lapangan.",
    },
    {
      id: "ekskul-taekwondo",
      name: "Taekwondo Al-Muflihin",
      category: "Kepramukaan & Beladiri",
      schedule: "Selasa & Jumat · 16.00 WIB",
      description:
        "Pembinaan teknik beladiri dan kedisiplinan fisik yang rutin menorehkan prestasi di tingkat nasional.",
    },
    {
      id: "ekskul-silat",
      name: "Pencak Silat",
      category: "Kepramukaan & Beladiri",
      schedule: "Rabu & Ahad · 16.00 WIB",
      description:
        "Pelestarian seni beladiri nusantara dengan penekanan pada pengendalian diri dan kebugaran.",
    },
    {
      id: "ekskul-muhadhoroh",
      name: "Klub Retorika & Debat Bahasa",
      category: "Seni & Bahasa",
      schedule: "Kamis Malam & Ahad Siang",
      description:
        "Pelatihan public speaking, MC formal, dan debat ilmiah dalam Bahasa Arab serta Bahasa Inggris.",
    },
    {
      id: "ekskul-kaligrafi",
      name: "Kaligrafi & Seni Lukis Islam",
      category: "Seni & Bahasa",
      schedule: "Sabtu · 16.00 WIB",
      description:
        "Pendalaman kaidah khat naskhi, tsuluts, dan dekorasi artistik Islami.",
    },
    {
      id: "ekskul-hadrah",
      name: "Hadrah & Marawis",
      category: "Seni & Bahasa",
      schedule: "Jumat · 16.00 WIB",
      description:
        "Pembinaan seni musik Islami dan shalawat untuk menyemarakkan hari besar Islam di pondok.",
    },
    {
      id: "ekskul-olahraga",
      name: "Futsal, Voli & Bulu Tangkis",
      category: "Olahraga",
      schedule: "Senin, Rabu & Ahad · 16.00 WIB",
      description:
        "Latihan rutin dan turnamen antarasrama untuk menjaga sportivitas dan kesehatan jasmani.",
    },
    {
      id: "ekskul-tilawah",
      name: "Jam'iyatul Qurra (Tilawah & Tahfidz)",
      category: "Keilmuan & Sosial",
      schedule: "Jumat Pagi & Ahad Pagi",
      description:
        "Pembinaan intensif qari, qariah, dan hafidz pondok menghadapi ajang MTQ dan MHQ.",
    },
    {
      id: "ekskul-jurnalistik",
      name: "Jurnalistik & Dokumentasi Santri",
      category: "Keilmuan & Sosial",
      schedule: "Sabtu · 16.00 WIB",
      description:
        "Pelatihan kepenulisan berita, buletin pesantren, dan dokumentasi foto kegiatan pondok.",
    },
  ],
  dailySchedule: [
    {
      time: "04.00 WIB",
      activity: "Bangun pagi, persiapan, dan Shalat Tahajjud berjamaah",
      period: "Pagi & Ibadah",
    },
    {
      time: "04.30 WIB",
      activity:
        "Shalat Subuh berjamaah, dzikir pagi, dan halaqah Hifdzul Qur'an",
      period: "Pagi & Ibadah",
    },
    {
      time: "05.30 WIB",
      activity: "Pemberian kosakata (Mufradat / Vocab) dan olahraga ringan",
      period: "Pagi & Ibadah",
    },
    {
      time: "06.00 WIB",
      activity: "Mandi, sarapan pagi bersama, dan persiapan masuk kelas",
      period: "Pagi & Ibadah",
    },
    {
      time: "07.00 WIB",
      activity: "Kegiatan Belajar Mengajar (KBM) formal TMI sesi pertama",
      period: "Akademik & Siang",
      note: "Menggunakan Bahasa Arab dan Inggris sesuai tingkatan kelas",
    },
    {
      time: "10.00 WIB",
      activity: "Istirahat pertama dan Shalat Dhuha",
      period: "Akademik & Siang",
    },
    {
      time: "10.30 WIB",
      activity: "Kegiatan Belajar Mengajar (KBM) formal TMI sesi kedua",
      period: "Akademik & Siang",
    },
    {
      time: "12.30 WIB",
      activity: "Shalat Dzuhur berjamaah dan makan siang bersama",
      period: "Akademik & Siang",
    },
    {
      time: "14.00 WIB",
      activity: "Kajian tambahan kitab kuning, istirahat asrama, atau Pramuka",
      period: "Akademik & Siang",
    },
    {
      time: "15.30 WIB",
      activity: "Shalat Ashar berjamaah dan dzikir sore",
      period: "Sore & Malam",
    },
    {
      time: "16.00 WIB",
      activity: "Ekstrakurikuler, olahraga sore, dan kebersihan lingkungan",
      period: "Sore & Malam",
    },
    {
      time: "18.00 WIB",
      activity:
        "Shalat Maghrib berjamaah, tadarus, dan setoran hafalan Al-Qur'an",
      period: "Sore & Malam",
    },
    {
      time: "19.30 WIB",
      activity: "Shalat Isya berjamaah dan makan malam",
      period: "Sore & Malam",
    },
    {
      time: "20.00 WIB",
      activity: "Belajar malam terbimbing (Muwajjah) atau latihan Muhadhoroh",
      period: "Sore & Malam",
    },
    {
      time: "22.00 WIB",
      activity: "Apel malam kamar asrama dan waktu istirahat",
      period: "Sore & Malam",
    },
  ],
};
