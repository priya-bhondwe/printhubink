import Link from "next/link";
import { Layers3 } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#182820] text-white px-6 py-12">
      <div className="max-w-7xl mx-auto flex flex-wrap justify-between gap-8">
        <div>
          <div className="flex items-center gap-2">
            <Layers3 />
            <span className="text-2xl font-bold">PrintHubInk.</span>
          </div>
          <p className="text-gray-300 text-sm mt-4">
            Your ideas. Made tangible.
          </p>
        </div>

        <div className="flex flex-col gap-3 text-sm">
          <Link href="/products">Explore products</Link>
          <Link href="/gallery">Gallery</Link>
          <Link href="/dashboard">My account</Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto border-t border-white/20 mt-10 pt-6 text-sm text-gray-400">
        © 2026 PrintHubInk. All rights reserved.
      </div>
    </footer>
  );
}
