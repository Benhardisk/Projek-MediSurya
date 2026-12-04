import Link from "next/link";
import { currentUser } from "@/lib/auth";

// Header publik: menyesuaikan tampilan untuk tamu dan pengguna yang sudah login.
export default async function SiteHeader() {
  const user = await currentUser();
  return (
    <header className="flex items-center justify-between px-6 py-5 md:px-16">
      <Link href="/" className="text-2xl font-bold text-teal-800">✚ MediSurya</Link>
      <nav className="flex items-center gap-4 text-sm">
        <Link href="/poli">Poli</Link>
        <Link href="/doctors">Dokter</Link>
        {user ? (
          <Link href="/dashboard" className="rounded-lg bg-teal-700 px-4 py-2 text-white">Dashboard</Link>
        ) : (
          <Link href="/login" className="rounded-lg bg-teal-700 px-4 py-2 text-white">Login</Link>
        )}
      </nav>
    </header>
  );
}
