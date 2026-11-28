import Link from "next/link";
import { ArrowUpRight, Layers3 } from "lucide-react";

export default function Hero() {
  return (
    <section className="max-w-7xl mx-auto px-6 py-16 md:py-24 grid md:grid-cols-2 gap-12 items-center">
      <div>
        <span className="inline-block text-xs font-semibold tracking-[0.2em] text-[#285943] border border-[#285943]/30 rounded-full px-4 py-2">
          THE CUSTOM PRINT STUDIO
        </span>

        <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.1] mt-6">
          Your ideas.
          <br />
          <span className="text-[#285943]">Made tangible.</span>
        </h1>

        <p className="text-gray-600 text-lg leading-relaxed mt-6 max-w-lg">
          Create personalized print products with precision. From custom
          stickers to laser-cut designs, bring your creativity to life.
        </p>

        <div className="flex flex-wrap gap-4 mt-8">
          <Link
            href="/products"
            className="bg-[#285943] text-white rounded-lg px-6 py-4 flex items-center gap-3"
          >
            Explore products
            <ArrowUpRight size={20} />
          </Link>

          <Link
            href="/gallery"
            className="border border-[#285943] rounded-lg px-6 py-4"
          >
            View gallery
          </Link>
        </div>
      </div>

      <div className="relative min-h-[380px] overflow-hidden bg-[#dce5d8] rounded-3xl flex items-center justify-center p-8">
        <div className="absolute top-6 left-6 text-xs tracking-widest text-[#285943]">
          DESIGNED BY YOU.
        </div>

        <div className="bg-[#285943] text-white rounded-2xl p-10 rotate-[-8deg] shadow-2xl w-64">
          <Layers3 size={48} />
          <p className="text-4xl font-bold mt-8">Make it yours.</p>
          <p className="text-sm mt-5 text-green-100">PRINT / CREATE / REPEAT</p>
        </div>

        <div className="absolute bottom-8 right-8 bg-[#e9b86e] text-[#182820] rounded-full w-28 h-28 flex items-center justify-center rotate-12 font-bold text-center shadow-lg">
          Made
          <br />
          to order.
        </div>
      </div>
    </section>
  );
}
