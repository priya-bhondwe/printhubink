import {
  Package,
  Users,
  IndianRupee,
  Factory,
  FileCheck,
  CheckCircle2,
} from "lucide-react";

interface Props {
  totalOrders: number;
  customers: number;
  revenue: number;
  inProduction: number;
  awaitingProof: number;
  completed: number;
}

export default function AdminStats({
  totalOrders,
  customers,
  revenue,
  inProduction,
  awaitingProof,
  completed,
}: Props) {
  const stats = [
    {
      label: "Total Orders",
      value: totalOrders,
      icon: Package,
      color: "bg-green-50 text-green-800",
    },
    {
      label: "Customers",
      value: customers,
      icon: Users,
      color: "bg-blue-50 text-blue-800",
    },
    {
      label: "Paid Order Value",
      value: new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
      }).format(revenue),
      icon: IndianRupee,
      color: "bg-emerald-50 text-emerald-800",
    },
    {
      label: "Awaiting Proof Approval",
      value: awaitingProof,
      icon: FileCheck,
      color: "bg-purple-50 text-purple-800",
    },
    {
      label: "In Production",
      value: inProduction,
      icon: Factory,
      color: "bg-amber-50 text-amber-800",
    },
    {
      label: "Completed",
      value: completed,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-800",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <article
            key={stat.label}
            className="bg-white border border-gray-200 rounded-2xl p-5"
          >
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center ${stat.color}`}
            >
              <Icon size={22} aria-hidden="true" />
            </div>

            <p className="text-2xl font-bold mt-4 break-words">{stat.value}</p>

            <p className="text-sm text-gray-600 mt-2">{stat.label}</p>
          </article>
        );
      })}
    </div>
  );
}
