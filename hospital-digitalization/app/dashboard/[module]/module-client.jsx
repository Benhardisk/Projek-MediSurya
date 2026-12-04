"use client";

import { useCallback, useEffect, useState } from "react";

const titles = {
  poli: "Manajemen Poli",
  medicines: "Manajemen Obat",
  appointments: "Janji Temu",
  book: "Buat Janji Temu",
  schedules: "Jadwal Praktik",
  records: "Riwayat Pasien / Rekam Medis",
  pharmacy: "Farmasi",
  users: "Manajemen Pengguna",
  reports: "Laporan Operasional",
};

const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

async function readJson(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || data.message || "Permintaan gagal.");
  return data;
}

export default function ModuleClient({ moduleName }) {
  const [rows, setRows] = useState([]);
  const [userRole, setUserRole] = useState("");
  const [doctors, setDoctors] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [consultAppointments, setConsultAppointments] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({});
  const [prescriptionItems, setPrescriptionItems] = useState([{ medicine_id: "", quantity: 1 }]);

  const title =
    moduleName === "appointments" && userRole === "patient" ? "Janji Temu Saya" :
    moduleName === "records" && userRole === "patient" ? "Rekam Medis Saya" :
    moduleName === "records" && userRole === "doctor" ? "Rekam Medis Pasien" :
    titles[moduleName] || "Modul";

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const dashboardData = await readJson(await fetch("/api/dashboard", { cache: "no-store" }));
      setUserRole(dashboardData.user?.role || "");

      const endpoints = {
        poli: "/api/poli",
        medicines: "/api/medicines",
        appointments: "/api/appointments",
        book: "/api/appointments",
        schedules: "/api/schedules",
        records: "/api/medical-records",
        users: "/api/users",
        pharmacy: "/api/prescriptions",
      };
      if (moduleName === "reports") {
        setRows([]);
        return;
      }
      const endpoint = endpoints[moduleName];
      if (!endpoint) throw new Error("Halaman yang diminta tidak tersedia.");
      const data = await readJson(await fetch(endpoint, { cache: "no-store" }));
      setRows(Array.isArray(data) ? data : []);

      if (moduleName === "book") {
        const [doctorData, scheduleData] = await Promise.all([
          fetch("/api/doctors").then(readJson),
          fetch("/api/schedules").then(readJson),
        ]);
        setDoctors(Array.isArray(doctorData) ? doctorData : []);
        setSchedules(Array.isArray(scheduleData) ? scheduleData : []);
      }
      if (moduleName === "records" && dashboardData.user?.role === "doctor") {
        const [medData, appointmentData] = await Promise.all([
          fetch("/api/medicines").then(readJson),
          fetch("/api/appointments").then(readJson),
        ]);
        setMedicines(Array.isArray(medData) ? medData : []);
        setConsultAppointments(Array.isArray(appointmentData) ? appointmentData : []);
      }
    } catch (err) {
      setError(err.message || "Gagal memuat data. Periksa koneksi database dan hak akses akun.");
    } finally {
      setLoading(false);
    }
  }, [moduleName]);

  useEffect(() => {
    load();
  }, [load]);

  function updateForm(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    let endpoint = "";
    let body = {};

    if (moduleName === "poli") {
      endpoint = "/api/poli";
      body = { name: form.name, description: form.description, icon: form.icon };
    } else if (moduleName === "medicines") {
      endpoint = "/api/medicines";
      body = {
        name: form.name,
        description: form.description,
        medicine_type: form.medicine_type,
        stock: Number(form.stock),
      };
    } else if (moduleName === "book") {
      endpoint = "/api/appointments";
      body = {
        doctor_id: form.doctor_id,
        schedule_id: form.schedule_id,
        appointment_date: form.appointment_date,
        complaint: form.complaint,
      };
    } else if (moduleName === "schedules") {
      endpoint = "/api/schedules";
      body = { day_of_week: Number(form.day_of_week), start_time: form.start_time };
    } else if (moduleName === "records") {
      endpoint = "/api/medical-records";
      body = {
        appointment_id: form.appointment_id,
        diagnosis: form.diagnosis,
        treatment: form.treatment,
        notes: form.notes,
        medicines: prescriptionItems
          .filter((item) => item.medicine_id && Number(item.quantity) > 0)
          .map((item) => ({ medicine_id: item.medicine_id, quantity: Number(item.quantity) })),
      };
    } else {
      setError("Form belum tersedia untuk modul ini.");
      return;
    }

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      await readJson(response);
      setMessage("Data berhasil disimpan.");
      setForm({});
      if (moduleName === "records") setPrescriptionItems([{ medicine_id: "", quantity: 1 }]);
      await load();
    } catch (err) {
      setError(err.message || "Gagal menyimpan data.");
    }
  }

  async function updateAppointment(id, status) {
    try {
      const response = await fetch(`/api/appointments/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          rejection_reason: status === "Rejected" ? "Ditolak oleh petugas." : "",
        }),
      });
      await readJson(response);
      setMessage("Status janji temu berhasil diperbarui.");
      await load();
    } catch (err) {
      setError(err.message || "Gagal memperbarui janji temu.");
    }
  }

  async function updatePrescription(id, status) {
    try {
      const response = await fetch(`/api/prescriptions/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      await readJson(response);
      setMessage("Status resep berhasil diperbarui.");
      await load();
    } catch (err) {
      setError(err.message || "Gagal memperbarui status resep.");
    }
  }

  const input = (name, placeholder, type = "text", required = true) => (
    <input
      type={type}
      placeholder={placeholder}
      required={required}
      value={form[name] ?? ""}
      onChange={(event) => updateForm(name, event.target.value)}
    />
  );

  return (
    <main className="mx-auto max-w-7xl p-5 md:p-8">
      <a href="/dashboard" className="text-teal-700">← Dashboard</a>
      <h1 className="mt-4 text-3xl font-bold">{title}</h1>

      {message && <p className="my-4 rounded-lg bg-teal-50 p-3 text-teal-800">{message}</p>}
      {error && <p role="alert" className="my-4 rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}
      {loading && <p className="my-4 text-slate-500">Memuat data...</p>}

      {["poli", "medicines", "book", "schedules"].includes(moduleName) && (
        <form onSubmit={submit} className="panel my-5 grid gap-3 md:grid-cols-2">
          {moduleName === "poli" && (
            <>
              {input("name", "Nama poli")}
              {input("icon", "Ikon (contoh 🩺)", "text", false)}
              <textarea placeholder="Deskripsi" value={form.description ?? ""} onChange={(e) => updateForm("description", e.target.value)} />
            </>
          )}

          {moduleName === "medicines" && (
            <>
              {input("name", "Nama obat")}
              <select required value={form.medicine_type ?? ""} onChange={(e) => updateForm("medicine_type", e.target.value)}>
                <option value="">Pilih tipe obat</option>
                <option value="Biasa">Biasa</option>
                <option value="Keras">Keras</option>
              </select>
              {input("stock", "Jumlah stok", "number")}
              <textarea placeholder="Deskripsi" value={form.description ?? ""} onChange={(e) => updateForm("description", e.target.value)} />
            </>
          )}

          {moduleName === "book" && (
            <>
              <select required value={form.doctor_id ?? ""} onChange={(e) => updateForm("doctor_id", e.target.value)}>
                <option value="">Pilih dokter</option>
                {doctors.map((doctor) => <option key={doctor.id} value={doctor.id}>{doctor.full_name} — {doctor.poli_name || "Poli"}</option>)}
              </select>
              <select required value={form.schedule_id ?? ""} onChange={(e) => updateForm("schedule_id", e.target.value)}>
                <option value="">Pilih jadwal praktik</option>
                {schedules.filter((s) => !form.doctor_id || s.doctor_id === form.doctor_id).map((schedule) => (
                  <option key={schedule.id} value={schedule.id}>{schedule.doctor_name} — {days[schedule.day_of_week]} {String(schedule.start_time).slice(0, 5)}</option>
                ))}
              </select>
              {input("appointment_date", "Tanggal konsultasi", "date")}
              {input("complaint", "Keluhan pasien")}
            </>
          )}

          {moduleName === "schedules" && (
            <>
              <select required value={form.day_of_week ?? ""} onChange={(e) => updateForm("day_of_week", e.target.value)}>
                <option value="">Pilih hari</option>
                {days.map((day, index) => <option key={day} value={index}>{day}</option>)}
              </select>
              {input("start_time", "Jam mulai", "time")}
              <p className="text-sm text-slate-600">Durasi konsultasi tetap 30 menit.</p>
            </>
          )}
          <button className="rounded-lg bg-teal-700 px-4 py-3 text-white md:col-span-2">Simpan</button>
        </form>
      )}

      {moduleName === "records" && userRole === "doctor" && (
        <section className="my-5 space-y-4">
          <form onSubmit={submit} className="panel grid gap-3 md:grid-cols-2">
            <h2 className="font-bold md:col-span-2">Catat hasil konsultasi (khusus dokter)</h2>
            <select required value={form.appointment_id ?? ""} onChange={(e) => updateForm("appointment_id", e.target.value)}>
              <option value="">Pilih janji temu yang telah disetujui</option>
              {consultAppointments.filter((appointment) => appointment.status === "Approved").map((appointment) => (
                <option key={appointment.id} value={appointment.id}>
                  {appointment.patient_name} — {String(appointment.appointment_date).slice(0, 10)}
                </option>
              ))}
            </select>
            <input placeholder="Diagnosis" required value={form.diagnosis ?? ""} onChange={(e) => updateForm("diagnosis", e.target.value)} />
            <textarea className="md:col-span-2" placeholder="Tindakan / pengobatan" required value={form.treatment ?? ""} onChange={(e) => updateForm("treatment", e.target.value)} />
            <textarea className="md:col-span-2" placeholder="Catatan tambahan (opsional)" value={form.notes ?? ""} onChange={(e) => updateForm("notes", e.target.value)} />
            <div className="md:col-span-2">
              <p className="mb-2 font-semibold">Resep obat (opsional)</p>
              {prescriptionItems.map((item, index) => (
                <div className="mb-2 grid grid-cols-1 gap-2 sm:grid-cols-[1fr_120px_auto]" key={index}>
                  <select value={item.medicine_id} onChange={(e) => setPrescriptionItems((old) => old.map((x, i) => i === index ? { ...x, medicine_id: e.target.value } : x))}>
                    <option value="">Pilih obat</option>
                    {medicines.map((medicine) => <option key={medicine.id} value={medicine.id}>{medicine.name} (stok {medicine.stock})</option>)}
                  </select>
                  <input type="number" min="1" value={item.quantity} onChange={(e) => setPrescriptionItems((old) => old.map((x, i) => i === index ? { ...x, quantity: e.target.value } : x))} />
                  <button type="button" className="rounded border px-3 py-2" onClick={() => setPrescriptionItems((old) => old.length > 1 ? old.filter((_, i) => i !== index) : [{ medicine_id: "", quantity: 1 }])}>Hapus</button>
                </div>
              ))}
              <button type="button" className="rounded border px-3 py-2 text-sm" onClick={() => setPrescriptionItems((old) => [...old, { medicine_id: "", quantity: 1 }])}>+ Tambah obat</button>
            </div>
            <button className="rounded-lg bg-teal-700 px-4 py-3 text-white md:col-span-2">Simpan rekam medis</button>
          </form>
        </section>
      )}

      {moduleName === "appointments" && (
        <div className="panel my-5 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b">
              {userRole !== "patient" && <th className="p-2">Pasien</th>}
              <th className="p-2">Dokter</th><th>Poli</th><th>Tanggal</th><th>Status</th>
              {userRole === "patient" ? <th>Keluhan / Keterangan</th> : <th>Aksi</th>}
            </tr></thead>
            <tbody>
              {rows.map((a) => (
                <tr className="border-b" key={a.id}>
                  {userRole !== "patient" && <td className="p-2">{a.patient_name}</td>}
                  <td className="p-2">{a.doctor_name}</td><td>{a.poli_name || "-"}</td>
                  <td>{String(a.appointment_date).slice(0, 10)}</td><td>{a.status}</td>
                  {userRole === "patient"
                    ? <td>{a.complaint || a.rejection_reason || "-"}</td>
                    : <td>{a.status === "Pending" && <div className="flex gap-2">
                        <button onClick={() => updateAppointment(a.id, "Approved")} className="rounded bg-green-600 px-2 py-1 text-white">Setujui</button>
                        <button onClick={() => updateAppointment(a.id, "Rejected")} className="rounded bg-red-600 px-2 py-1 text-white">Tolak</button>
                      </div>}</td>}
                </tr>
              ))}
              {!loading && rows.length === 0 && <tr><td colSpan={userRole === "patient" ? 5 : 6} className="p-4 text-center text-slate-500">Belum ada janji temu.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {moduleName === "pharmacy" && (
        <div className="panel my-5 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b"><th className="p-2">Pasien</th><th>Obat</th><th>Jumlah</th><th>Status</th><th>Aksi</th></tr></thead>
            <tbody>
              {rows.map((item) => <tr key={item.id} className="border-b">
                <td className="p-2">{item.patient_name}</td><td>{item.medicine_name}</td><td>{item.quantity}</td><td>{item.status}</td>
                <td>{item.status === "Menunggu Diproses" && <button onClick={() => updatePrescription(item.id, "Siap Diambil")} className="rounded bg-teal-700 px-2 py-1 text-white">Siap Diambil</button>}
                  {item.status === "Siap Diambil" && <button onClick={() => updatePrescription(item.id, "Sudah Diambil")} className="rounded bg-green-700 px-2 py-1 text-white">Sudah Diambil</button>}</td>
              </tr>)}
              {!loading && rows.length === 0 && <tr><td colSpan="5" className="p-4 text-center text-slate-500">Belum ada resep.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {["poli", "medicines", "schedules", "users", "records"].includes(moduleName) && (
        <div className="panel my-5 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b">
              {(moduleName === "poli" ? ["Nama Poli", "Deskripsi", "Ikon"] :
                moduleName === "medicines" ? ["Nama Obat", "Tipe", "Stok"] :
                moduleName === "schedules" ? ["Dokter", "Hari", "Jam"] :
                moduleName === "users" ? ["Nama", "Email", "Role", "Poli"] :
                (userRole === "patient" ? ["Tanggal Konsultasi", "Dokter", "Diagnosis", "Tindakan", "Catatan"] : ["Pasien", "Tanggal", "Diagnosis", "Tindakan", "Catatan"])).map((heading) => <th key={heading} className="p-2">{heading}</th>)}
            </tr></thead>
            <tbody>
              {rows.map((row, index) => <tr key={row.id || index} className="border-b">
                {moduleName === "poli" && <><td className="p-2">{row.name}</td><td>{row.description}</td><td>{row.icon}</td></>}
                {moduleName === "medicines" && <><td className="p-2">{row.name}</td><td>{row.medicine_type}</td><td>{row.stock}</td></>}
                {moduleName === "schedules" && <><td className="p-2">{row.doctor_name}</td><td>{days[row.day_of_week]}</td><td>{String(row.start_time).slice(0, 5)}</td></>}
                {moduleName === "users" && <><td className="p-2">{row.full_name || row.username}</td><td>{row.email}</td><td>{row.role}</td><td>{row.poli || "-"}</td></>}
                {moduleName === "records" && (userRole === "patient"
                  ? <><td className="p-2">{String(row.appointment_date || "").slice(0, 10)}</td><td>{row.doctor_name}</td><td>{row.diagnosis}</td><td>{row.treatment}</td><td>{row.notes || "-"}</td></>
                  : <><td className="p-2">{row.patient_name}</td><td>{String(row.appointment_date || "").slice(0, 10)}</td><td>{row.diagnosis}</td><td>{row.treatment}</td><td>{row.notes || "-"}</td></>)}
              </tr>)}
              {!loading && rows.length === 0 && <tr><td colSpan="5" className="p-4 text-center text-slate-500">Belum ada data.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {moduleName === "reports" && <div className="panel mt-5"><h2 className="font-bold">Laporan Ringkas</h2><p className="mt-2 text-slate-600">Ringkasan jumlah janji temu, pengguna, rekam medis, dan resep tersedia pada dashboard.</p></div>}
    </main>
  );
}
