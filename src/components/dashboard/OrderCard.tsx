import Link from "next/link";
import { Package, ArrowRight, CalendarDays } from "lucide-react";

import type { Order } from "@/types/order";

import {
  formatCurrency,
  formatDate,
  getOrderStatus,
  getOrderStatusColor,
  getPaymentStatusColor,
} from "@/lib/order-status";

interface Props {
  order: Order;
}

export default function OrderCard({ order }: Props) {
  const item = order.order_items?.[0];

  return (
    <article className="bg-white border border-gray-200 rounded-2xl p-5 md:p-6">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex gap-4">
          <div className="w-14 h-14 shrink-0 rounded-xl bg-[#e7eee8] flex items-center justify-center">
            <Package size={28} className="text-[#285943]" aria-hidden="true" />
          </div>

          <div>
            <h3 className="text-lg font-semibold">
              {item?.configuration?.productName || "Custom Print Order"}
            </h3>

            <p className="text-sm text-gray-500 mt-1">
              #{order.id.slice(0, 8).toUpperCase()}
            </p>

            <div className="flex items-center gap-2 text-sm text-gray-500 mt-2">
              <CalendarDays size={14} aria-hidden="true" />

              {formatDate(order.created_at)}
            </div>
          </div>
        </div>

        <div className="sm:text-right">
          <p className="text-xl font-bold">
            {formatCurrency(Number(order.total))}
          </p>

          <p className="text-sm text-gray-500 mt-1">
            Quantity: {item?.quantity || 0}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mt-5">
        <span
          className={`text-xs font-medium px-3 py-1.5 rounded-full ${getOrderStatusColor(order.status)}`}
        >
          {getOrderStatus(order.status)}
        </span>

        <span
          className={`text-xs font-medium px-3 py-1.5 rounded-full capitalize ${getPaymentStatusColor(order.payment_status || "pending")}`}
        >
          Payment: {order.payment_status || "pending"}
        </span>
      </div>

      <div className="border-t border-gray-100 mt-5 pt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-600">
          {item?.configuration?.material || "Custom material"}

          {item?.configuration?.width && item?.configuration?.height && (
            <>
              {" · "}
              {item.configuration.width}
              {" × "}
              {item.configuration.height} mm
            </>
          )}
        </p>

        <Link
          href={`/dashboard/orders/${order.id}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#285943] hover:underline"
          aria-label={`View details for order ${order.id.slice(0, 8)}`}
        >
          View Details
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
