import Link from "next/link";
import {
  Sticker,
  Hash,
  Bike,
  Stamp,
  Trophy,
  Scissors,
  ArrowUpRight,
  Package,
} from "lucide-react";
import type { Product } from "@/types/product";

const icons = {
  "labels-stickers": Sticker,
  "race-event-numbers": Hash,
  "mtb-boards": Bike,
  stamps: Stamp,
  trophies: Trophy,
  "laser-cut-work": Scissors,
};

export default function ProductCard({ product }: { product: Product }) {
  const Icon = icons[product.slug as keyof typeof icons] || Package;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group block bg-white border border-[#dedfd7] rounded-2xl overflow-hidden hover:shadow-lg transition-all"
    >
      <div className="h-48 bg-[#e4ebe0] flex items-center justify-center">
        <Icon
          size={75}
          strokeWidth={1.2}
          className="text-[#285943] group-hover:scale-110 transition-transform"
        />
      </div>

      <div className="p-6">
        <h3 className="text-xl font-semibold">{product.name}</h3>

        <p className="text-sm text-gray-500 mt-2 min-h-10">
          {product.description}
        </p>

        <div className="flex justify-between items-center mt-5">
          <span className="text-sm font-medium">
            From ₹{Number(product.base_price).toFixed(2)}
          </span>

          <span className="flex items-center gap-1 text-[#285943] text-sm font-semibold">
            Customize
            <ArrowUpRight size={17} />
          </span>
        </div>
      </div>
    </Link>
  );
}
