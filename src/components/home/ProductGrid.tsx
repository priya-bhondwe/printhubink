import { createClient } from "@/lib/supabase/server";
import ProductCard from "@/components/products/ProductCard";
import type { Product } from "@/types/product";

export default async function ProductGrid() {
  const supabase = await createClient();

  const { data: products, error } = await supabase
    .from("products")
    .select("*")
    .eq("active", true)
    .order("created_at", { ascending: true });

  return (
    <section id="products" className="max-w-7xl mx-auto px-6 py-16">
      <p className="text-xs font-semibold tracking-widest text-[#285943]">
        FIND YOUR PERFECT PRINT
      </p>

      <h2 className="text-4xl font-bold mt-3">Explore our print divisions</h2>

      <p className="text-gray-500 mt-3 mb-10">
        Choose a product and customize it your way.
      </p>

      {error ? (
        <p role="alert" className="text-red-600">
          Unable to load products: {error.message}
        </p>
      ) : !products?.length ? (
        <p>No products available.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product: Product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
