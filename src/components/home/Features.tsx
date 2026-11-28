import { Palette, FileCheck, Printer, Truck } from "lucide-react";

const features = [
  {
    title: "Design your way",
    description: "Create personalized artwork for your products.",
    icon: Palette,
  },
  {
    title: "Approve your proof",
    description: "Review your artwork before production.",
    icon: FileCheck,
  },
  {
    title: "Precision printing",
    description: "Quality materials and professional finishing.",
    icon: Printer,
  },
  {
    title: "Track your order",
    description: "Follow your order from design to completion.",
    icon: Truck,
  },
];

export default function Features() {
  return (
    <section className="bg-[#285943] text-white py-16">
      <div className="max-w-7xl mx-auto px-6">
        <h2 className="text-3xl font-bold mb-10">
          From idea to finished product.
        </h2>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map(({ title, description, icon: Icon }) => (
            <div key={title}>
              <Icon size={32} className="mb-5 text-[#dce5d8]" />
              <h3 className="text-lg font-semibold">{title}</h3>
              <p className="text-sm text-green-100 mt-2">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
