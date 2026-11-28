import { Package, CheckCircle2, Clock, Palette } from "lucide-react";

interface Props {
  totalOrders: number;
  paidOrders: number;
  pendingOrders: number;
  savedDesigns: number;
}

export default function DashboardStats({
  totalOrders,
  paidOrders,
  pendingOrders,
  savedDesigns,
}: Props) {
  const stats = [
    {
      label: "Total Orders",
      value: totalOrders,
      icon: Package,
      color: "bg-green-50 text-green-800",
    },
    {
      label: "Paid Orders",
      value: paidOrders,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-800",
    },
    {
      label: "Pending Payments",
      value: pendingOrders,
      icon: Clock,
      color: "bg-amber-50 text-amber-800",
    },
    {
      label: "Saved Designs",
      value: savedDesigns,
      icon: Palette,
      color: "bg-purple-50 text-purple-800",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="bg-white border border-gray-200 rounded-2xl p-5 md:p-6"
          >
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}
            >
              <Icon size={24} aria-hidden="true" />
            </div>

            <p className="text-3xl font-bold mt-5">{stat.value}</p>

            <p className="text-sm text-gray-600 mt-1">{stat.label}</p>
          </div>
        );
      })}
    </div>
  );
}
