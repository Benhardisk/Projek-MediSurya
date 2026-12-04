import Link from "next/link";
import { query } from "@/lib/db";
import { getPoliByDbName } from "@/lib/poli-data";

export const metadata = { title: "Daftar Poli | MediSurya" };

export default async function Poli() {
  const { rows } = await query("SELECT * FROM poli ORDER BY name");
  return (
    <main className="mx-auto max-w-5xl p-6">
      <Link href="/" className="text-teal-700">← Beranda</Link>
      <h1 className="my-5 text-3xl font-bold">Daftar Poli</h1>
      <div className="grid gap-4 md:grid-cols-3">
        {rows.map((p) => {
          const detail = getPoliByDbName(p.name);
          const card = (
            <article className={`panel h-full ${detail ? "transition hover:border-teal-400" : ""}`}>
              <div className="text-3xl">{p.icon || "🏥"}</div>
              <h2 className="mt-2 font-bold">{p.name}</h2>
              <p className="text-slate-600">{p.description}</p>
              {detail && <p className="mt-3 text-sm font-semibold text-teal-700">Lihat detail →</p>}
            </article>
          );
          return detail ? (
            <Link key={p.id} href={`/poli/${detail.slug}`}>{card}</Link>
          ) : (
            <div key={p.id}>{card}</div>
          );
        })}
      </div>
    </main>
  );
}
