import Link from "next/link";
import { ArrowRight, Package } from "lucide-react";

import type { Order } from "@/types/order";

import {
  formatCurrency,
  formatDate,
  getOrderStatus,
  getOrderStatusColor,
  getPaymentStatusColor,
} from "@/lib/order-status";

export type AdminOrder = Order & {
  profiles?: {
    full_name: string | null;
    email: string | null;
  } | null;
};

interface Props {
  orders: AdminOrder[];
}

export default function AdminOrdersTable({ orders }: Props) {
  if (orders.length === 0) {
    return (
      <div className="p-12 text-center">
        <Package
          size={42}
          className="mx-auto text-gray-400"
          aria-hidden="true"
        />
        <h3 className="font-semibold mt-4">No orders found</h3>
        <p className="text-sm text-gray-500 mt-2">
          Orders matching your selected filter will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left">
        <caption className="sr-only">
          Customer print orders and payment statuses
        </caption>

        <thead className="bg-gray-50 text-gray-600">
          <tr>
            {[
              "Order",
              "Customer",
              "Product",
              "Amount",
              "Payment",
              "Status",
              "Action",
            ].map((heading) => (
              <th
                key={heading}
                scope="col"
                className="px-5 py-4 font-semibold whitespace-nowrap"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100">
          {orders.map((order) => {
            const item = order.order_items?.[0];

            return (
              <tr key={order.id} className="hover:bg-gray-50">
                <td className="px-5 py-5 whitespace-nowrap">
                  <p className="font-semibold">
                    #{order.id.slice(0, 8).toUpperCase()}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {formatDate(order.created_at)}
                  </p>
                </td>

                <td className="px-5 py-5">
                  <p className="font-medium">
                    {order.profiles?.full_name || "Customer"}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {order.profiles?.email || ""}
                  </p>
                </td>

                <td className="px-5 py-5 whitespace-nowrap">
                  <p>
                    {item?.configuration?.productName || "Custom Print Order"}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Qty: {item?.quantity || 0}
                  </p>
                </td>

                <td className="px-5 py-5 font-semibold whitespace-nowrap">
                  {formatCurrency(Number(order.total))}
                </td>

                <td className="px-5 py-5">
                  <span
                    className={`px-3 py-1.5 rounded-full text-xs capitalize font-medium ${getPaymentStatusColor(order.payment_status || "pending")}`}
                  >
                    {order.payment_status || "pending"}
                  </span>
                </td>

                <td className="px-5 py-5 whitespace-nowrap">
                  <span
                    className={`px-3 py-1.5 rounded-full text-xs font-medium ${getOrderStatusColor(order.status)}`}
                  >
                    {getOrderStatus(order.status)}
                  </span>
                </td>

                <td className="px-5 py-5 whitespace-nowrap">
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="inline-flex items-center gap-2 text-[#285943] font-semibold hover:underline"
                    aria-label={`Manage order ${order.id.slice(0, 8)}`}
                  >
                    Manage
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
