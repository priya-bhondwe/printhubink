"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { calculatePrice } from "@/lib/pricing";
import type { Product } from "@/types/product";

export default function ProductConfigurator({ product }: { product: Product }) {
  const router = useRouter();

  const materials = product.materials || [];

  const [material, setMaterial] = useState(materials[0] || "Standard");

  const [width, setWidth] = useState(50);
  const [height, setHeight] = useState(50);
  const [quantity, setQuantity] = useState(100);

  const pricing = calculatePrice({
    basePrice: Number(product.base_price),
    quantity,
    width,
    height,
    material,
  });

  const formatPrice = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);

  const valid =
    Number.isFinite(width) &&
    Number.isFinite(height) &&
    width >= 10 &&
    width <= 1000 &&
    height >= 10 &&
    height <= 1000 &&
    Number.isInteger(quantity) &&
    quantity >= 1 &&
    quantity <= 10000;

  const handleContinue = () => {
    if (!valid) return;

    const configuration = {
      productId: product.id,
      productName: product.name,
      slug: product.slug,
      material,
      width,
      height,
      quantity,
      pricing,
    };

    sessionStorage.setItem(
      "printforge_configuration",
      JSON.stringify(configuration),
    );

    router.push(`/designer?product=${encodeURIComponent(product.slug)}`);
  };

  const inputClass =
    "w-full border border-gray-300 bg-white rounded-lg px-4 py-3 mt-2 focus:outline-none focus:ring-2 focus:ring-[#285943]";

  return (
    <div className="space-y-6">
      <div>
        <label className="font-semibold">Select material</label>

        <div className="flex flex-wrap gap-3 mt-3">
          {(materials.length ? materials : ["Standard"]).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={material === item}
              onClick={() => setMaterial(item)}
              className={`border px-4 py-3 rounded-lg flex items-center gap-2 transition-colors ${
                material === item
                  ? "bg-[#285943] text-white border-[#285943]"
                  : "bg-white border-gray-300"
              }`}
            >
              {item}
              {material === item && <CheckCircle2 size={16} />}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-semibold mb-3">Product dimensions</h3>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="width" className="text-sm">
              Width (mm)
            </label>
            <input
              id="width"
              type="number"
              min={10}
              max={1000}
              value={width}
              onChange={(e) => setWidth(Number(e.target.value))}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="height" className="text-sm">
              Height (mm)
            </label>
            <input
              id="height"
              type="number"
              min={10}
              max={1000}
              value={height}
              onChange={(e) => setHeight(Number(e.target.value))}
              className={inputClass}
            />
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="quantity" className="font-semibold">
          Quantity
        </label>

        <input
          id="quantity"
          type="number"
          min={1}
          max={10000}
          step={1}
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
          className={inputClass}
        />

        <div className="flex flex-wrap gap-2 mt-3">
          {[25, 50, 100, 250, 500, 1000].map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={quantity === item}
              onClick={() => setQuantity(item)}
              className={`px-4 py-2 rounded-lg border text-sm ${
                quantity === item
                  ? "bg-[#285943] text-white border-[#285943]"
                  : "bg-white border-gray-300"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {!valid && (
        <p role="alert" className="text-red-600 text-sm">
          Enter dimensions between 10 and 1000 mm and a whole-number quantity
          between 1 and 10000.
        </p>
      )}

      <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
        <h3 className="text-lg font-semibold">Price breakdown</h3>

        <div className="flex justify-between text-sm">
          <span>Price per unit</span>
          <span>{valid ? formatPrice(pricing.unitPrice) : "—"}</span>
        </div>

        <div className="flex justify-between text-sm">
          <span>Subtotal</span>
          <span>{valid ? formatPrice(pricing.subtotal) : "—"}</span>
        </div>

        <div className="flex justify-between text-sm text-green-700">
          <span>Bulk discount ({pricing.discountPercentage}%)</span>
          <span>{valid ? `- ${formatPrice(pricing.discount)}` : "—"}</span>
        </div>

        <hr className="border-gray-200" />

        <div className="flex justify-between items-center">
          <span className="font-semibold">Estimated total</span>

          <span
            aria-live="polite"
            className="text-3xl font-bold text-[#285943]"
          >
            {valid ? formatPrice(pricing.total) : "—"}
          </span>
        </div>

        <p className="text-xs text-gray-500">
          Taxes and shipping are not included.
        </p>

        <button
          type="button"
          disabled={!valid}
          onClick={handleContinue}
          className="w-full bg-[#285943] hover:bg-[#1d4231] text-white rounded-lg py-4 flex items-center justify-center gap-3 disabled:opacity-50"
        >
          Continue to designer
          <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
}
