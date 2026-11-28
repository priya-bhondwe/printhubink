import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";

import { requireAdmin } from "@/lib/auth/admin";

import AdminStats from "@/components/admin/Adminstats";
import ProductionPipeline from "@/components/admin/ProductionPipeline";

import AdminOrdersTable, {
  type AdminOrder,
} from "@/components/admin/AdminOrderTable";

interface Props {
  searchParams: Promise<{
    status?: string;
  }>;
}

export default async function AdminPage({ searchParams }: Props) {
  const { supabase, profile } = await requireAdmin();

  const params = await searchParams;

  const filters = [
    { value: "all", label: "All Orders" },
    { value: "quote", label: "Awaiting Payment" },
    { value: "order", label: "Confirmed" },
    { value: "artwork", label: "Artwork" },
    { value: "proof", label: "Proof" },
    { value: "production", label: "Production" },
    { value: "completed", label: "Completed" },
  ];

  const selectedStatus = filters.some(
    (filter) => filter.value === params.status,
  )
    ? params.status
    : "all";

  const [ordersResult, customersResult] = await Promise.all([
    supabase
      .from("orders")
      .select(
        `
          *,
          order_items(*),
          profiles!orders_user_id_fkey(
            full_name,
            email
          )
        `,
      )
      .order("created_at", {
        ascending: false,
      }),

    supabase
      .from("profiles")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("role", "customer"),
  ]);

  if (ordersResult.error) {
    console.error("Admin orders error:", ordersResult.error);
  }

  if (customersResult.error) {
    console.error("Admin customers error:", customersResult.error);
  }

  const orders = (ordersResult.data || []) as AdminOrder[];

  const paidOrders = orders.filter((order) => order.payment_status === "paid");

  const revenue = paidOrders.reduce(
    (sum, order) => sum + Number(order.total),
    0,
  );

  const filteredOrders =
    selectedStatus === "all"
      ? orders
      : orders.filter((order) => order.status === selectedStatus);

  return (
    <main className="min-h-screen bg-[#f5f4ef] text-[#182820]">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-[1500px] mx-auto px-6 py-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-2xl font-bold text-[#285943]">
              printforge.
            </Link>

            <span className="hidden sm:inline-block text-xs bg-green-100 text-green-800 px-3 py-1.5 rounded-full font-medium">
              Admin Portal
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden md:block text-sm text-gray-600">
              {profile.full_name || "Administrator"}
            </span>

            <LogoutButton />
          </div>
        </div>
      </header>

      <section className="max-w-[1500px] mx-auto p-6 md:p-10">
        <div className="mb-8">
          <p className="text-xs font-semibold tracking-widest text-[#285943]">
            PRODUCTION CONSOLE
          </p>

          <h1 className="text-3xl md:text-4xl font-bold mt-2">
            Production Dashboard
          </h1>

          <p className="text-gray-600 mt-2">
            Manage customer orders, print proofs and production.
          </p>
        </div>

        {(ordersResult.error || customersResult.error) && (
          <p
            role="alert"
            className="bg-red-50 text-red-800 rounded-xl p-4 mb-6"
          >
            Some dashboard data could not be loaded. Check the server logs.
          </p>
        )}

        <AdminStats
          totalOrders={orders.length}
          customers={customersResult.count || 0}
          revenue={revenue}
          awaitingProof={
            paidOrders.filter((order) => order.status === "proof").length
          }
          inProduction={
            paidOrders.filter((order) => order.status === "production").length
          }
          completed={
            paidOrders.filter((order) => order.status === "completed").length
          }
        />

        <div className="mt-8">
          <ProductionPipeline orders={orders} />
        </div>

        <section
          id="orders"
          className="bg-white border border-gray-200 rounded-2xl mt-8 overflow-hidden"
        >
          <div className="p-6">
            <h2 className="text-2xl font-bold">Customer Orders</h2>

            <p className="text-sm text-gray-500 mt-1">
              Showing {filteredOrders.length} of {orders.length} orders
            </p>

            <nav
              aria-label="Filter orders by status"
              className="flex flex-wrap gap-2 mt-5"
            >
              {filters.map((filter) => (
                <Link
                  key={filter.value}
                  href={`/admin?status=${filter.value}#orders`}
                  aria-current={
                    selectedStatus === filter.value ? "page" : undefined
                  }
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    selectedStatus === filter.value
                      ? "bg-[#285943] text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {filter.label}
                </Link>
              ))}
            </nav>
          </div>

          {ordersResult.error ? (
            <p role="alert" className="p-6 text-red-700">
              Unable to load customer orders.
            </p>
          ) : (
            <AdminOrdersTable orders={filteredOrders} />
          )}
        </section>
      </section>
    </main>
  );
}
