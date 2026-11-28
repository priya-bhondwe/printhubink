"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { CheckCircle2, ArrowLeft } from "lucide-react";
import type { ProductConfiguration } from "@/types/design";
import CheckoutForm from "@/components/checkout/CheckoutForm";

const subscribe = () => () => {};

function parseStorage<T>(value: string | null): T | null {
  try {
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

export default function CheckoutPage() {
  const storedConfig = useSyncExternalStore(
    subscribe,
    () => sessionStorage.getItem("printforge_configuration"),
    () => null,
  );

  const storedArtwork = useSyncExternalStore(
    subscribe,
    () => sessionStorage.getItem("printforge_artwork"),
    () => null,
  );

  const configuration = parseStorage<ProductConfiguration>(storedConfig);

  const artwork = parseStorage<{
    designId: string;
    pngPath: string;
    jsonPath: string;
  }>(storedArtwork);

  return (
    <main className="min-h-screen bg-[#f5f4ef] text-[#182820] p-6 md:p-10">
      <div className="max-w-5xl mx-auto">
        <Link
          href="/designer"
          className="flex items-center gap-2 text-[#285943]"
        >
          <ArrowLeft size={18} />
          Back to designer
        </Link>

        <h1 className="text-4xl font-bold mt-6">Checkout</h1>

        <p className="text-gray-500 mt-2">Review your custom print order.</p>

        {configuration && artwork ? (
          <div className="bg-white border border-gray-200 rounded-2xl p-8 mt-8 space-y-5">
            <div className="flex items-center gap-2 text-green-700 bg-green-50 rounded-lg p-4">
              <CheckCircle2 size={20} />
              Artwork saved successfully
            </div>

            <h2 className="text-2xl font-semibold">Order summary</h2>

            <div className="space-y-4">
              <div className="flex justify-between">
                <span>Product</span>
                <strong>{configuration.productName}</strong>
              </div>

              <div className="flex justify-between">
                <span>Material</span>
                <span>{configuration.material}</span>
              </div>

              <div className="flex justify-between">
                <span>Dimensions</span>
                <span>
                  {configuration.width} × {configuration.height} mm
                </span>
              </div>

              <div className="flex justify-between">
                <span>Quantity</span>
                <span>{configuration.quantity}</span>
              </div>

              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{configuration.pricing.subtotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-green-700">
                <span>Bulk discount</span>
                <span>- ₹{configuration.pricing.discount.toFixed(2)}</span>
              </div>
            </div>

            <hr className="border-gray-200" />

            <div className="flex justify-between items-center">
              <span className="font-semibold">Estimated total</span>

              <span className="text-3xl font-bold text-[#285943]">
                ₹{configuration.pricing.total.toFixed(2)}
              </span>
            </div>

            <CheckoutForm
              designId={artwork.designId}
              estimatedTotal={configuration.pricing.total}
            />
          </div>
        ) : (
          <div className="bg-white rounded-xl p-10 mt-8 text-center">
            <h2 className="text-xl font-semibold">No order found</h2>

            <p className="text-gray-500 mt-3">
              Please configure a product and create your artwork first.
            </p>

            <Link
              href="/products"
              className="inline-block bg-[#285943] text-white px-6 py-3 rounded-lg mt-6"
            >
              Browse products
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
