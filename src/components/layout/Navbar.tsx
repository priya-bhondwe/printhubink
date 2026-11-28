import Link from "next/link";
import { Layers3, UserRound } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";

export default async function Navbar() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <header className="sticky top-0 z-50 border-b border-[#dedfd7] bg-[#f5f4ef] text-[#182820]">
      <nav className="max-w-7xl mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2">
          <Layers3 size={30} className="text-[#285943]" />
          <span className="text-2xl font-bold tracking-tight">
            PrintHubInk.
          </span>
        </Link>

        <div className="flex items-center gap-5 text-sm font-medium">
          <Link href="/">Home</Link>
          <Link href="/products">Products</Link>
          <Link href="/gallery">Gallery</Link>
        </div>

        <Link
          href={user ? "/dashboard" : "/login"}
          className="flex items-center gap-2 bg-[#285943] text-white px-5 py-2.5 rounded-lg"
        >
          <UserRound size={17} />
          {user ? "My Account" : "Sign in"}
        </Link>
      </nav>
    </header>
  );
}
