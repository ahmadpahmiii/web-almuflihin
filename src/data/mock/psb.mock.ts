import type { PsbConfig } from "@/features/psb/domain/types";

export const PSB_MOCK: PsbConfig = {
  academicYear: "2027/2028",
  isOpen: true,
  statusBadgeText: "Gelombang 2 Sedang Dibuka",
  summary:
    "Penerimaan Santri Baru Pondok Pesantren Al-Muflihin dibuka untuk jenjang SMP / Kelas 1 TMI (lulusan SD/MI) dan MA / Kelas 4 TMI (lulusan SMP/MTs) dengan sistem pendidikan berasrama.",
  waves: [
    {
      id: "gelombang-1",
      name: "Gelombang 1",
      dateRangeLabel: "15 Sep · 12 Des",
      startDate: "2026-09-15",
      endDate: "2026-12-12",
      status: "Ditutup",
      note: "Periode pendaftaran awal telah selesai dilaksanakan.",
    },
    {
      id: "gelombang-2",
      name: "Gelombang 2",
      dateRangeLabel: "16 Des · 14 Mar",
      startDate: "2026-12-16",
      endDate: "2027-03-14",
      status: "Dibuka",
      note: "Pendaftaran aktif melalui formulir daring menuju WhatsApp Panitia PSB.",
    },
    {
      id: "gelombang-3",
      name: "Gelombang 3",
      dateRangeLabel: "17 Mar · 30 Jun",
      startDate: "2027-03-17",
      endDate: "2027-06-30",
      status: "Akan Datang",
      note: "Dibuka apabila kuota asrama putra dan putri masih tersedia.",
    },
  ],
  registrationFeeText: "Rp 250.000",
  feeBreakdown: [
    {
      label: "Biaya Pendaftaran & Seleksi Masuk",
      amount: "Rp 250.000",
      note: "Mencakup formulir resmi, ujian baca Al-Qur'an, dan tes potensi akademik.",
    },
    {
      label: "Rincian Daftar Ulang & Kebutuhan Asrama",
      amount: "Sesuai Brosur Resmi",
      note: "Meliputi seragam pondok, lemari, kasur, buku paket TMI, dan administrasi awal santri.",
    },
    {
      label: "Iuran Bulanan (Syahriyah & Makan 3x Sehari)",
      amount: "Tercantum di Brosur",
      note: "Informasi rincian nominal terbaru disampaikan lengkap bersama brosur resmi Panitia PSB.",
    },
  ],
  requirements: [
    "Lulusan SD/MI (untuk jenjang SMP / Kelas 1 TMI) atau lulusan SMP/MTs (untuk jenjang MA / Kelas 4 TMI).",
    "Mengisi formulir pendaftaran resmi melalui laman PSB atau langsung di Sekretariat Pondok.",
    "Menyerahkan fotokopi Akta Kelahiran sebanyak 3 lembar saat verifikasi berkas di pondok.",
    "Menyerahkan fotokopi Kartu Keluarga (KK) sebanyak 3 lembar saat daftar ulang.",
    "Menyerahkan fotokopi Ijazah atau Surat Keterangan Lulus (SKL) dilegalisir sebanyak 3 lembar.",
    "Menyerahkan pas foto berwarna latar merah ukuran 3x4 dan 4x6 masing-masing 4 lembar.",
    "Menyerahkan fotokopi NISN serta rapor dua semester terakhir dari sekolah asal.",
    "Bersedia mengikuti tes seleksi masuk dan mematuhi seluruh tata tertib Pondok Pesantren Al-Muflihin.",
  ],
  brochureHighlights: [
    "Kalender lengkap jadwal pendaftaran dan tes seleksi Gelombang 1 hingga 3.",
    "Rincian komponen biaya masuk, seragam, perlengkapan asrama, dan syahriyah bulanan.",
    "Daftar barang bawaan wajib santri baru putra dan putri saat hari kedatangan.",
    "Peta rute menuju kampus Pondok Pesantren Al-Muflihin Gebang Ilir, Cirebon.",
  ],
  brochurePdfLabel: "Unduh Brosur PDF (Siap Cetak)",
  brochurePngLabel: "Lihat Brosur PNG (Resolusi Tinggi)",
  brochureMedia: {
    shotId: "BROSUR-PNG",
    aspectRatio: "3:4",
    subject:
      "Pratinjau halaman muka Brosur Resmi PSB Pondok Pesantren Al-Muflihin Tahun Ajaran 2027/2028 (format PNG dan PDF cetak).",
    alt: "Brosur resmi Pendaftaran Santri Baru Pondok Pesantren Al-Muflihin",
  },
  panitiaWhatsapp: "6282120275420",
  panitiaDisplayPhone: "+62 821-2027-5420",
  panitiaLabel: "Sekretariat Panitia PSB Al-Muflihin",
};
