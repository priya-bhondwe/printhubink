import { connection } from "next/server";
import Navbar from "@/components/layout/Navbar";
import Hero from "@/components/home/Hero";
import ProductGrid from "@/components/home/ProductGrid";
import Features from "@/components/home/Features";
import Footer from "@/components/layout/Footer";

export default async function Home() {
  await connection();

  return (
    <div className="min-h-screen bg-[#f5f4ef] text-[#182820]">
      <Navbar />
      <main>
        <Hero />
        <ProductGrid />
        <Features />
      </main>

      <Footer />
    </div>
  );
}
