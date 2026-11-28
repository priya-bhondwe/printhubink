import Link from "next/link";
import { ArrowUpRight, Layers3 } from "lucide-react";
import Image from "next/image";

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

      <div className="relative w-full min-h-[320px] md:min-h-[440px] rounded-3xl overflow-hidden bg-[#dce5d8]">
        <Image
          src="/images/hero.jpeg"
          alt="Custom printed stickers, stamps and personalized print products"
          fill
          priority
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
        />

        <div className="absolute inset-0 bg-black/10" />

        <div className="absolute top-6 left-6 bg-white/90 px-4 py-2 rounded-full">
          <p className="text-xs font-semibold tracking-widest text-[#285943]">
            DESIGNED BY YOU.
          </p>
        </div>

        <div className="absolute bottom-6 right-6 bg-[#e8b66b] text-[#182820] rounded-full w-24 h-24 flex items-center justify-center text-center font-bold rotate-12 shadow-lg">
          Made to
          <br />
          order.
        </div>
      </div>
    </section>
  );
}
