"use client";

import { useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";

import type { ProductConfiguration } from "@/types/design";

const ArtworkEditor = dynamic(
  () => import("@/components/designer/ArtworkEditor"),
  {
    ssr: false,
    loading: () => <p>Loading artwork studio...</p>,
  },
);

const subscribe = () => () => {};

export default function DesignerPage() {
  const stored = useSyncExternalStore(
    subscribe,
    () => sessionStorage.getItem("printforge_configuration"),
    () => null,
  );

  let configuration: ProductConfiguration | null = null;

  try {
    configuration = stored ? JSON.parse(stored) : null;
  } catch {
    configuration = null;
  }

  return (
    <main className="min-h-screen bg-[#f5f4ef] text-[#182820]">
      <header className="bg-white border-b px-6 py-5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold text-[#285943]">
            PrintHubInk
          </Link>

          <Link href="/products" className="text-sm text-gray-600">
            Back to products
          </Link>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {configuration ? (
          <ArtworkEditor configuration={configuration} />
        ) : (
          <div className="text-center py-20">
            <h1 className="text-3xl font-bold">Select a product first</h1>

            <p className="text-gray-500 mt-3">
              Configure your product before creating artwork.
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
