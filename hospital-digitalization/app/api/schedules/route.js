import { query } from "@/lib/db";
import { currentUser, requireRole } from "@/lib/auth";
import { errorResponse } from "@/lib/api";

export async function GET(req) {
  try {
    const user = await currentUser();
    const { searchParams } = new URL(req.url);
    // Dokter secara default hanya melihat jadwal miliknya. Pasien dan tamu
    // dapat melihat seluruh jadwal agar dapat memilih dokter saat booking.
    const requestedDoctor = searchParams.get("doctor");
    const doctorId = requestedDoctor || (user?.role === "doctor" ? user.id : null);
    const { rows } = await query(
      `SELECT s.*, u.full_name AS doctor_name, p.name AS poli_name
       FROM schedules s
       JOIN users u ON u.id = s.doctor_id
       LEFT JOIN poli p ON p.id = u.doctor_poli_id
       WHERE ($1::uuid IS NULL OR s.doctor_id = $1)
       ORDER BY s.day_of_week, s.start_time`,
      [doctorId]
    );
    return Response.json(rows);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(req) {
  try {
    const user = await requireRole(["doctor"]);
    const { day_of_week, start_time } = await req.json();
    const day = Number(day_of_week);
    if (!Number.isInteger(day) || day < 0 || day > 6 || !start_time) {
      throw new Error("Hari dan jam mulai wajib diisi dengan benar.");
    }

    const conflict = await query(
      `SELECT id FROM schedules
       WHERE doctor_id = $1 AND day_of_week = $2
       AND start_time::time < ($3::time + interval '30 minutes')
       AND (start_time::time + interval '30 minutes') > $3::time`,
      [user.id, day, start_time]
    );
    if (conflict.rows.length) throw new Error("Jadwal bertabrakan dengan jadwal praktik yang sudah ada.");

    const { rows } = await query(
      "INSERT INTO schedules(doctor_id, day_of_week, start_time, duration_minutes) VALUES($1,$2,$3,30) RETURNING *",
      [user.id, day, start_time]
    );
    return Response.json(rows[0], { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
