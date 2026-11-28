import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Order } from "@/types/order";

interface Props {
  orders: Order[];
}

export default function ProductionPipeline({ orders }: Props) {
  const stages = [
    {
      status: "order",
      label: "Confirmed",
      color: "bg-green-100 text-green-800",
    },
    {
      status: "artwork",
      label: "Artwork Review",
      color: "bg-blue-100 text-blue-800",
    },
    {
      status: "proof",
      label: "Proof Approval",
      color: "bg-purple-100 text-purple-800",
    },
    {
      status: "production",
      label: "In Production",
      color: "bg-amber-100 text-amber-800",
    },
    {
      status: "completed",
      label: "Completed",
      color: "bg-gray-100 text-gray-800",
    },
  ];

  return (
    <section className="bg-white border border-gray-200 rounded-2xl p-6">
      <h2 className="text-xl font-bold">Production Pipeline</h2>

      <p className="text-sm text-gray-500 mt-1">
        Track paid orders across production stages.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mt-6">
        {stages.map((stage) => {
          const count = orders.filter(
            (order) =>
              order.status === stage.status && order.payment_status === "paid",
          ).length;

          return (
            <Link
              key={stage.status}
              href={`/admin?status=${stage.status}#orders`}
              className="border border-gray-200 rounded-xl p-4 hover:border-[#285943] transition-colors"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-xl font-bold px-3 py-2 rounded-lg ${stage.color}`}
                >
                  {count}
                </span>

                <ArrowRight
                  size={16}
                  className="text-gray-500"
                  aria-hidden="true"
                />
              </div>

              <h3 className="text-sm font-semibold mt-4">{stage.label}</h3>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
