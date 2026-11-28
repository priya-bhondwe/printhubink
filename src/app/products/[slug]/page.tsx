import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ProductConfigurator from "@/components/products/ProductConfigurator";

import {
  Sticker,
  Hash,
  Bike,
  Stamp,
  Trophy,
  Scissors,
  Package,
  ChevronRight,
  ShieldCheck,
  Printer,
} from "lucide-react";

const icons = {
  "labels-stickers": Sticker,
  "race-event-numbers": Hash,
  "mtb-boards": Bike,
  stamps: Stamp,
  trophies: Trophy,
  "laser-cut-work": Scissors,
};

export default async function ProductDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const supabase = await createClient();

  const { data: product, error } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!product) {
    notFound();
  }

  const Icon = icons[slug as keyof typeof icons] || Package;

  return (
    <div className="min-h-screen bg-[#f5f4ef] text-[#182820]">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-10">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-sm text-gray-500 mb-10"
        >
          <Link href="/">Home</Link>
          <ChevronRight size={15} />
          <Link href="/products">Products</Link>
          <ChevronRight size={15} />
          <span className="text-[#285943]">{product.name}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-12">
          <div>
            <div className="bg-[#dce5d8] rounded-3xl min-h-[400px] flex items-center justify-center">
              <Icon size={180} strokeWidth={0.8} className="text-[#285943]" />
            </div>

            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <Printer className="text-[#285943] mb-3" />
                <h3 className="font-semibold">{product.dpi} DPI</h3>
                <p className="text-sm text-gray-500">Print resolution</p>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <ShieldCheck className="text-[#285943] mb-3" />
                <h3 className="font-semibold">{product.bleed_mm} mm bleed</h3>
                <p className="text-sm text-gray-500">Artwork specification</p>
              </div>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-widest text-[#285943]">
              CUSTOM PRINT PRODUCTS
            </p>

            <h1 className="text-4xl md:text-5xl font-bold mt-3">
              {product.name}
            </h1>

            <p className="text-gray-600 mt-4 mb-8">{product.description}</p>

            <ProductConfigurator product={product} />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
