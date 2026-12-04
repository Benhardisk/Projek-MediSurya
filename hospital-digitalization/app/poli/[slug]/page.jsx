import Link from "next/link";
import { notFound } from "next/navigation";
import { query } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import SiteHeader from "@/components/SiteHeader";
import { POLI_LIST, getPoliBySlug, DAY_NAMES } from "@/lib/poli-data";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const poli = getPoliBySlug(slug);
  return { title: poli ? `${poli.dbName} | MediSurya` : "Poli tidak ditemukan | MediSurya" };
}

// Mengambil dokter + jadwal untuk poli ini. Jika database bermasalah,
// halaman tetap tampil dengan konten statis.
async function getDoctors(poliName) {
  try {
    const { rows: doctors } = await query(
      `SELECT u.id, COALESCE(NULLIF(u.full_name, ''), u.username) AS name
       FROM users u JOIN poli p ON p.id = u.doctor_poli_id
       WHERE u.role = 'doctor' AND p.name = $1
       ORDER BY name`,
      [poliName]
    );
    if (!doctors.length) return { doctors: [], failed: false };
    const { rows: schedules } = await query(
      `SELECT doctor_id, day_of_week, to_char(start_time, 'HH24:MI') AS start_time
       FROM schedules WHERE doctor_id = ANY($1::uuid[])
       ORDER BY day_of_week, start_time`,
      [doctors.map((d) => d.id)]
    );
    return {
      failed: false,
      doctors: doctors.map((d) => ({
        ...d,
        schedules: schedules.filter((s) => s.doctor_id === d.id),
      })),
    };
  } catch {
    return { doctors: [], failed: true };
  }
}

function groupByDay(schedules) {
  const map = new Map();
  for (const s of schedules) {
    if (!map.has(s.day_of_week)) map.set(s.day_of_week, []);
    map.get(s.day_of_week).push(s.start_time);
  }
  return [...map.entries()];
}

export default async function PoliDetailPage({ params }) {
  const { slug } = await params;
  const poli = getPoliBySlug(slug);
  if (!poli) notFound();

  const [user, { doctors, failed }] = await Promise.all([currentUser(), getDoctors(poli.dbName)]);

  return (
    <main className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-blue-50">
      <SiteHeader />
      <div className="mx-auto max-w-5xl px-6 pb-16">
        <Link href="/poli" className="text-teal-700">← Semua Poli</Link>

        <section className="mt-5 flex flex-col gap-4 md:flex-row md:items-center">
          <div className="text-6xl">{poli.icon}</div>
          <div>
            <h1 className="text-3xl font-bold md:text-4xl">{poli.dbName}</h1>
            <p className="mt-1 text-lg text-teal-800">{poli.tagline}</p>
          </div>
        </section>

        <p className="mt-6 max-w-3xl text-slate-600">{poli.description}</p>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <article className="panel">
            <h2 className="font-bold">Layanan</h2>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-700">
              {poli.services.map((s) => <li key={s}>{s}</li>)}
            </ul>
          </article>
          <article className="panel">
            <h2 className="font-bold">Keluhan yang Umum Ditangani</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {poli.conditions.map((c) => (
                <span key={c} className="rounded-full bg-teal-50 px-3 py-1 text-sm text-teal-800">{c}</span>
              ))}
            </div>
            <h2 className="mt-5 font-bold">Persiapan Kunjungan</h2>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-700">
              {poli.tips.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </article>
        </div>

        <section className="mt-8">
          <h2 className="text-2xl font-bold">Dokter & Jadwal Praktik</h2>
          {failed && (
            <p className="mt-3 text-sm text-amber-700">Data dokter sementara tidak dapat dimuat. Silakan coba lagi nanti.</p>
          )}
          {!failed && doctors.length === 0 && (
            <p className="mt-3 text-sm text-slate-500">Belum ada dokter yang ditetapkan untuk poli ini.</p>
          )}
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {doctors.map((d) => {
              const days = groupByDay(d.schedules);
              return (
                <article key={d.id} className="panel">
                  <div className="flex items-center gap-3">
                    <div className="text-3xl">👨‍⚕️</div>
                    <h3 className="font-bold">{d.name}</h3>
                  </div>
                  {days.length === 0 ? (
                    <p className="mt-3 text-sm text-slate-500">Jadwal praktik belum tersedia.</p>
                  ) : (
                    <ul className="mt-3 space-y-1 text-sm">
                      {days.map(([day, times]) => (
                        <li key={day} className="flex justify-between border-b border-slate-100 pb-1">
                          <span className="font-medium">{DAY_NAMES[day]}</span>
                          <span className="text-slate-600">{times.join(", ")}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        <section className="panel mt-8 flex flex-col items-start gap-3 md:flex-row md:items-center md:justify-between">
          {user?.role === "patient" ? (
            <>
              <div>
                <h2 className="font-bold">Siap berkonsultasi?</h2>
                <p className="text-sm text-slate-600">Pilih dokter dan jadwal di {poli.dbName}.</p>
              </div>
              <Link href="/dashboard/book" className="rounded-xl bg-teal-700 px-5 py-3 font-semibold text-white">Buat Janji Temu</Link>
            </>
          ) : user ? (
            <>
              <p className="text-sm text-slate-600">Anda masuk sebagai {user.role === "doctor" ? "dokter" : "admin"}.</p>
              <Link href="/dashboard" className="rounded-xl bg-teal-700 px-5 py-3 font-semibold text-white">Ke Dashboard</Link>
            </>
          ) : (
            <>
              <div>
                <h2 className="font-bold">Ingin membuat janji temu?</h2>
                <p className="text-sm text-slate-600">Anda sedang melihat sebagai tamu. Login atau daftar sebagai pasien untuk membuat janji.</p>
              </div>
              <div className="flex gap-3">
                <Link href="/login" className="rounded-xl bg-teal-700 px-5 py-3 font-semibold text-white">Login</Link>
                <Link href="/register" className="rounded-xl border border-teal-700 px-5 py-3 font-semibold text-teal-800">Daftar Pasien</Link>
              </div>
            </>
          )}
        </section>

        <nav className="mt-8 flex flex-wrap gap-2 text-sm">
          <span className="text-slate-500">Poli lainnya:</span>
          {POLI_LIST.filter((p) => p.slug !== poli.slug).map((p) => (
            <Link key={p.slug} href={`/poli/${p.slug}`} className="text-teal-700 hover:underline">{p.icon} {p.dbName}</Link>
          ))}
        </nav>
      </div>
    </main>
  );
}
