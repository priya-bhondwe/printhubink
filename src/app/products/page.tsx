import Navbar from "@/components/layout/Navbar";
import ProductGrid from "@/components/home/ProductGrid";
import Footer from "@/components/layout/Footer";

export default function ProductsPage() {
  return (
    <div className="min-h-screen bg-[#f5f4ef] text-[#182820]">
      <Navbar />
      <main>
        <ProductGrid />
      </main>
      <Footer />
    </div>
  );
}
