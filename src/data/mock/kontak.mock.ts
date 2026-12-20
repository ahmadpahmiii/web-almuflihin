import type { KontakData } from "@/features/kontak/domain/types";

export const KONTAK_MOCK: KontakData = {
  institutionName: "Pondok Pesantren Al-Muflihin",
  address:
    "Jln. Soekarno Hatta Blok Belong, Desa Gebang Ilir, Kec. Gebang, Kab. Cirebon, Jawa Barat 45191",
  postalCode: "45191",
  officeHours:
    "Setiap hari, 08.00 · 16.00 WIB (Jumat libur layanan administrasi)",
  phoneDisplay: "+62 821-2027-5420",
  whatsappNumber: "6282120275420",
  email: "humas@almuflihin.ponpes.id",
  googleMapsEmbedUrl:
    "https://maps.google.com/maps?q=Pondok+Pesantren+Al+Muflihin+Gebang+Ilir+Cirebon&t=&z=15&ie=UTF8&iwloc=&output=embed",
  googleMapsDirectUrl:
    "https://www.google.com/maps/search/?api=1&query=Pondok+Pesantren+Al+Muflihin+Gebang+Ilir+Cirebon",
  socialLinks: [
    {
      platform: "instagram",
      label: "Instagram",
      handle: "@ponpesalmuflihin",
      url: "https://www.instagram.com/ponpesalmuflihin/",
    },
    {
      platform: "youtube",
      label: "YouTube",
      handle: "Al-Muflihin Official",
      url: "https://www.youtube.com/@ponpesalmuflihin",
    },
    {
      platform: "tiktok",
      label: "TikTok",
      handle: "@ponpesalmuflihin",
      url: "https://www.tiktok.com/@ponpesalmuflihin",
    },
    {
      platform: "facebook",
      label: "Facebook",
      handle: "Pondok Pesantren Al-Muflihin Cirebon",
      url: "https://www.facebook.com/ponpesalmuflihin/",
    },
    {
      platform: "whatsapp",
      label: "WhatsApp PSB",
      handle: "+62 821-2027-5420",
      url: "https://wa.me/6282120275420",
    },
  ],
  faqs: [
    {
      id: "faq-01",
      question:
        "Apakah santri baru harus sudah lancar berbahasa Arab atau Inggris?",
      answer:
        "Tidak harus. Santri baru akan dibimbing secara bertahap sejak hari pertama melalui program pengenalan kosakata harian (Mufradat dan Vocab), percakapan terbimbing, serta pendampingan langsung oleh musyrif dan pengurus bagian bahasa.",
    },
    {
      id: "faq-02",
      question:
        "Apakah ijazah TMI Al-Muflihin diakui untuk melanjutkan kuliah?",
      answer:
        "Ya. Selain memperoleh ijazah resmi Tarbiyatul Mu'allimin al-Islamiyah (TMI), santri juga memperoleh kesetaraan ijazah formal SMP/MTs dan SMA/MA sehingga dapat melanjutkan pendidikan ke perguruan tinggi negeri, swasta, maupun universitas luar negeri.",
    },
    {
      id: "faq-03",
      question: "Bagaimana sistem pengawasan asrama dan kesehatan santri?",
      answer:
        "Asrama santri putra dan putri terpisah sepenuhnya dan didampingi oleh musyrif atau musyrifah selama 24 jam. Pondok juga menyediakan layanan kesehatan dasar serta berkoordinasi langsung dengan orang tua apabila santri memerlukan pemeriksaan medis lanjutan.",
    },
    {
      id: "faq-04",
      question:
        "Kapan orang tua diperbolehkan menjenguk atau berkomunikasi dengan santri?",
      answer:
        "Jadwal kunjungan wali santri dan waktu komunikasi telepon diatur secara berkala oleh pengasuhan santri agar tidak mengganggu kedisiplinan belajar serta masa adaptasi santri baru. Jadwal lengkap dibagikan saat hari kedatangan santri.",
    },
    {
      id: "faq-05",
      question:
        "Apakah santri diperbolehkan membawa telepon genggam (HP) ke pondok?",
      answer:
        "Untuk menjaga fokus ibadah, hafalan Al-Qur'an, dan pembelajaran di kelas, santri tidak diperkenankan membawa atau menggunakan telepon genggam pribadi di lingkungan asrama. Komunikasi dengan keluarga difasilitasi melalui layanan resmi pengasuhan santri.",
    },
    {
      id: "faq-06",
      question:
        "Bagaimana cara mendaftar jika berasal dari luar Kabupaten Cirebon?",
      answer:
        "Orang tua dapat memulai pendaftaran awal secara daring melalui formulir 6 kolom di halaman PSB yang langsung terhubung ke WhatsApp resmi Panitia PSB. Panitia akan memandu jadwal tes seleksi, pengiriman berkas, serta informasi rute kunjungan ke kampus.",
    },
  ],
};
