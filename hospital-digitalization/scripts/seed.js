require("dotenv").config({ path: require("path").resolve(process.cwd(), ".env") });

const { Pool } = require("pg");
const bcrypt = require("bcryptjs");

if (!process.env.DATABASE_URL || typeof process.env.DATABASE_URL !== "string") {
  console.error(
    "DATABASE_URL tidak ditemukan. Pastikan file .env berada di folder utama project dan berisi DATABASE_URL."
  );
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function main() {
  try {
    const hash = await bcrypt.hash("Medika123", 10);

    const poliResult = await pool.query(
      "SELECT id FROM poli WHERE name = $1 LIMIT 1",
      ["Poli Umum"]
    );
    const poliId = poliResult.rows[0]?.id ?? null;

    const demoUsers = [
      ["admin", "admin@medika.local", "admin", "Administrator", null],
      ["dokter1", "doctor@medika.local", "doctor", "Dr. Andi Pratama", poliId],
      ["pasien1", "patient@medika.local", "patient", "Pasien Demo", null],
    ];

    for (const [username, email, role, fullName, doctorPoliId] of demoUsers) {
      await pool.query(
        `INSERT INTO users
          (username, email, password_hash, role, full_name, doctor_poli_id)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (email) DO NOTHING`,
        [username, email, hash, role, fullName, doctorPoliId]
      );
    }

    const doctorResult = await pool.query(
      "SELECT id FROM users WHERE email = $1 AND role = 'doctor'",
      ["doctor@medika.local"]
    );
    const doctorId = doctorResult.rows[0]?.id;

    if (doctorId) {
      for (let day = 1; day <= 5; day += 1) {
        await pool.query(
          `INSERT INTO schedules (doctor_id, day_of_week, start_time, duration_minutes)
           VALUES ($1, $2, '09:00', 30)
           ON CONFLICT (doctor_id, day_of_week, start_time) DO NOTHING`,
          [doctorId, day]
        );
      }
    }

    console.log("Seed berhasil.");
    console.log("Akun demo (password semua: Medika123):");
    console.log("- Admin : admin@medika.local");
    console.log("- Dokter: doctor@medika.local");
    console.log("- Pasien: patient@medika.local");
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error("Gagal menjalankan seed:", error.message);
  process.exitCode = 1;
});
