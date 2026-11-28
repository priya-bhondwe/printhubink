import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export const metadata = {
  title: "Gallery | PrintHubInk",
  description: "Explore custom printing and artwork inspiration.",
};

const galleryItems = [
  {
    title: "Labels & Stickers",
    category: "Branding & Packaging",
    slug: "labels-stickers",
    image: "/images/products/labels-stickers.jpeg",
  },
  {
    title: "Race & Event Numbers",
    category: "Sports & Events",
    slug: "race-event-numbers",
    image: "/images/products/race-event-numbers.jpeg",
  },
  {
    title: "MTB Boards",
    category: "Sports & Adventure",
    slug: "mtb-boards",
    image: "/images/products/mtb-boards.jpeg",
  },
  {
    title: "Custom Stamps",
    category: "Business & Branding",
    slug: "stamps",
    image: "/images/products/stamps.jpeg",
  },
  {
    title: "Personalized Trophies",
    category: "Awards & Recognition",
    slug: "trophies",
    image: "/images/products/trophies.jpeg",
  },
  {
    title: "Laser-cut Work",
    category: "Personalized Creations",
    slug: "Label",
    image: "/images/products/label2.jpeg",
  },
  {
    title: "Labels & Stickers",
    category: "Branding & Packaging",
    slug: "labels-stickers",
    image: "/images/products/laser-cut-work.jpeg",
  },
  {
    title: "Labels & Stickers",
    category: "Branding & Packaging",
    slug: "cup",
    image: "/images/products/custombranding.jpeg",
  },
];

export default function GalleryPage() {
  return (
    <main className="min-h-screen bg-[#f5f4ef] text-[#182820]">
      {/* Gallery Header */}
      <section className="max-w-7xl mx-auto px-6 py-16 md:py-20">
        <p className="uppercase tracking-[0.2em] text-sm font-semibold text-[#285943]">
          The inspiration gallery
        </p>

        <h1 className="text-4xl md:text-6xl font-bold mt-4">
          Ideas made
          <span className="block text-[#285943]">tangible.</span>
        </h1>

        <p className="max-w-2xl text-gray-600 mt-5 text-lg">
          Explore sample designs and discover what you can create with
          PrintHubInk. From custom branding to personalized gifts, find
          inspiration for your next creation.
        </p>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 mt-12">
          {galleryItems.map((item) => (
            <Link
              key={item.slug}
              href={`/products/${item.slug}`}
              className="group bg-white rounded-2xl overflow-hidden border border-[#dce2d9] hover:shadow-lg transition-all duration-300 focus-visible:outline-2 focus-visible:outline-[#285943]"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#e8ece5]">
                <Image
                  src={item.image}
                  alt={`${item.title} design inspiration`}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              <div className="p-5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#285943] font-medium">
                    {item.category}
                  </p>

                  <h2 className="text-xl font-semibold mt-2">{item.title}</h2>
                </div>

                <div className="shrink-0 rounded-full bg-[#edf2eb] p-3 group-hover:bg-[#285943] group-hover:text-white transition-colors">
                  <ArrowUpRight size={20} aria-hidden="true" />
                </div>
              </div>
            </Link>
          ))}
        </div>

        <p className="text-sm text-gray-500 mt-6">
          Images are illustrative design samples.
        </p>
      </section>

      {/* Call to Action */}
      <section className="bg-[#285943] text-white px-6 py-16 text-center">
        <h2 className="text-3xl md:text-4xl font-bold">
          Ready to create something yours?
        </h2>

        <p className="mt-4 text-green-100 max-w-xl mx-auto">
          Choose your product, customize your artwork and bring your ideas to
          life.
        </p>

        <Link
          href="/products"
          className="inline-flex items-center gap-2 mt-7 bg-white text-[#285943] font-semibold px-7 py-3 rounded-lg hover:bg-green-50 transition-colors"
        >
          Start Creating
          <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
      </section>
    </main>
  );
}
