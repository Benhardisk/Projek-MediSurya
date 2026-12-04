// Konten statis halaman poli. `dbName` harus sama dengan kolom poli.name di database
// (lihat sql/schema.sql). Tambahkan poli baru cukup dengan menambah satu objek di sini.
export const POLI_LIST = [
  {
    slug: "umum",
    dbName: "Poli Umum",
    icon: "🩺",
    tagline: "Pemeriksaan kesehatan dasar untuk seluruh keluarga.",
    description:
      "Poli Umum adalah pintu pertama layanan kesehatan di MediSurya. Dokter umum memeriksa keluhan Anda, memberikan penanganan awal, dan merujuk ke poli spesialis bila diperlukan.",
    services: [
      "Konsultasi dan pemeriksaan keluhan umum",
      "Pemeriksaan tekanan darah dan tanda vital",
      "Penanganan penyakit ringan (demam, flu, batuk, nyeri)",
      "Surat keterangan sehat dan surat rujukan",
      "Pemantauan kondisi kesehatan berkala",
    ],
    conditions: ["Demam", "Batuk & pilek", "Sakit kepala", "Nyeri otot", "Gangguan pencernaan ringan"],
    tips: [
      "Catat gejala dan sejak kapan muncul.",
      "Bawa daftar obat yang sedang dikonsumsi.",
      "Bawa hasil pemeriksaan sebelumnya jika ada.",
    ],
  },
  {
    slug: "anak",
    dbName: "Poli Anak",
    icon: "🧸",
    tagline: "Perawatan kesehatan bayi, balita, dan anak dengan pendekatan ramah.",
    description:
      "Poli Anak melayani pemeriksaan kesehatan dan tumbuh kembang anak dari bayi hingga usia remaja, dalam suasana yang nyaman bagi anak dan orang tua.",
    services: [
      "Pemeriksaan kesehatan dan tumbuh kembang anak",
      "Konsultasi imunisasi dan jadwal vaksin",
      "Penanganan demam, batuk, diare, dan infeksi pada anak",
      "Konsultasi gizi dan pola makan anak",
      "Pemantauan berat dan tinggi badan",
    ],
    conditions: ["Demam pada anak", "Batuk & pilek", "Diare", "Gangguan tumbuh kembang", "Alergi"],
    tips: [
      "Bawa buku KIA / catatan imunisasi anak.",
      "Siapkan informasi berat badan dan riwayat alergi.",
      "Dampingi anak oleh orang tua atau wali.",
    ],
  },
  {
    slug: "gigi",
    dbName: "Poli Gigi",
    icon: "🦷",
    tagline: "Perawatan gigi dan mulut untuk senyum yang sehat.",
    description:
      "Poli Gigi menangani pemeriksaan dan perawatan kesehatan gigi serta mulut, mulai dari pemeriksaan rutin hingga penanganan keluhan nyeri gigi.",
    services: [
      "Pemeriksaan dan konsultasi kesehatan gigi",
      "Pembersihan karang gigi (scaling)",
      "Penambalan gigi berlubang",
      "Pencabutan gigi",
      "Penanganan nyeri gigi dan gangguan gusi",
    ],
    conditions: ["Gigi berlubang", "Sakit gigi", "Gusi bengkak/berdarah", "Karang gigi", "Gigi goyang"],
    tips: [
      "Sikat gigi sebelum datang ke poli.",
      "Informasikan jika memiliki alergi obat bius atau penyakit tertentu.",
      "Sebutkan gigi yang dikeluhkan sejelas mungkin.",
    ],
  },
  {
    slug: "penyakit-dalam",
    dbName: "Poli Penyakit Dalam",
    icon: "🫀",
    tagline: "Pemeriksaan dan penanganan penyakit organ dalam pada dewasa.",
    description:
      "Poli Penyakit Dalam menangani diagnosis dan pengelolaan penyakit organ dalam pada pasien dewasa, termasuk penyakit kronis yang memerlukan kontrol rutin.",
    services: [
      "Konsultasi penyakit dalam dan kontrol penyakit kronis",
      "Pemantauan tekanan darah tinggi dan diabetes",
      "Pemeriksaan keluhan lambung, hati, dan ginjal",
      "Evaluasi hasil laboratorium",
      "Rujukan pemeriksaan penunjang",
    ],
    conditions: ["Hipertensi", "Diabetes", "Gangguan lambung", "Kolesterol tinggi", "Gangguan ginjal & hati"],
    tips: [
      "Bawa hasil laboratorium dan catatan kontrol terakhir.",
      "Bawa seluruh obat rutin yang sedang diminum.",
      "Ikuti anjuran puasa jika dokter meminta pemeriksaan lab tertentu.",
    ],
  },
];

export const getPoliBySlug = (slug) => POLI_LIST.find((p) => p.slug === slug) || null;
export const getPoliByDbName = (name) => POLI_LIST.find((p) => p.dbName === name) || null;

export const DAY_NAMES = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
