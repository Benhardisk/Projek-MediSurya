# MediSurya - Digitalisasi Rumah Sakit (starter project)

Implementasi proyek mengikuti tema Digitalisasi Rumah Sakit pada dokumen tugas: Next.js (JSX), Tailwind CSS, PostgreSQL, SQL terpisah dari folder app.

## Fitur inti yang disediakan
- Guest: landing page, daftar poli dan dokter.
- Halaman detail poli (publik, dapat diakses tamu dan pasien): `/poli/umum`, `/poli/anak`, `/poli/gigi`, `/poli/penyakit-dalam`. Konten statis ada di `lib/poli-data.js`; dokter dan jadwal diambil dari database. Tamu melihat tombol Login/Daftar, pasien melihat tombol Buat Janji Temu.
- Auth: login Admin/Dokter/Pasien; registrasi hanya Pasien. Cookie JWT.
- Dashboard per role.
- Admin API: list users, CRUD dasar poli/obat create/list, validasi appointment, pengelolaan resep farmasi.
- Dokter API: jadwal, validasi appointment sendiri, buat rekam medis dan resep multi-obat (transaksional).
- Pasien API: buat dan lihat appointment, lihat rekam medis sendiri.
- Status booking Pending/Approved/Rejected/Selesai. Status resep Menunggu Diproses/Siap Diambil/Sudah Diambil; stok dipotong saat resep ditandai Siap Diambil.
- SQL PostgreSQL disimpan di `sql/schema.sql`.

## Setup
1. Buat database PostgreSQL bernama `hospital_db` melalui pgAdmin.
2. Jalankan `sql/schema.sql` pada Query Tool database tersebut.
3. Salin `.env.example` ke `.env`, sesuaikan `DATABASE_URL`, dan ubah `JWT_SECRET`.
4. Pastikan file `.env` berada sejajar dengan `package.json` (di folder utama `hospital-digitalization`).
5. `npm install` (termasuk memasang `dotenv` agar perintah seed dapat membaca `.env`).
6. `npm run seed`
7. `npm run dev` lalu buka http://localhost:3000

**Catatan struktur:** Project ini menggunakan Next.js App Router dengan folder `app/` di direktori utama. Folder `src/` bersifat opsional pada Next.js, sehingga file koneksi database yang benar adalah `lib/db.js` (bukan `src/lib/db.js`).

Demo account (password sama untuk semua: `Medika123`):
- Admin: `admin@medika.local`
- Dokter: `doctor@medika.local`
- Pasien: `patient@medika.local`

## API dasar
- `POST /api/auth/login`, `/api/auth/register`, `POST /api/auth/logout`
- `GET/POST /api/poli` (POST Admin)
- `GET /api/doctors`, `GET/POST /api/schedules`
- `GET/POST /api/medicines` (POST Admin)
- `GET/POST /api/appointments`, `PATCH /api/appointments/:id/status`
- `GET/POST /api/medical-records`
- `PATCH /api/prescriptions/:id/status`
- `GET /api/users` (Admin)
- `GET /api/dashboard`

## Catatan penting
Proyek ini adalah kerangka implementasi fitur inti untuk dikembangkan dan diuji. Halaman dashboard saat ini menampilkan statistik/menu, sementara sejumlah modul pengelolaan menggunakan API dan perlu dibuat UI CRUD lengkap. Jadwal memakai slot 30 menit; pengamanan benturan tanggal booking diperiksa pada API, tetapi penyesuaian timezone dan validasi jadwal mingguan masih perlu diuji. Tidak mengandung data medis nyata. Jalankan di database uji. Instalasi/build belum diverifikasi di lingkungan ini.
