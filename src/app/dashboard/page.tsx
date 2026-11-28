import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import LogoutButton from "@/components/LogoutButton";
import Link from "next/link";

import { Package, Plus, Bell, FileCheck } from "lucide-react";

import DashboardStats from "@/components/dashboard/DashboardStats";
import OrderCard from "@/components/dashboard/OrderCard";

import type { Order } from "@/types/order";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    return <p role="alert">Unable to load your profile.</p>;
  }

  if (profile.role === "admin") {
    redirect("/admin");
  }

  const [ordersResult, designsResult, proofsResult, notificationsResult] =
    await Promise.all([
      supabase
        .from("orders")
        .select("*, order_items(*)")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),

      supabase
        .from("designs")
        .select("id", {
          count: "exact",
          head: true,
        })
        .eq("user_id", user.id),

      supabase
        .from("proofs")
        .select("id", {
          count: "exact",
          head: true,
        })
        .eq("status", "pending"),

      supabase
        .from("notifications")
        .select("id, title, message, created_at")
        .eq("user_id", user.id)
        .eq("is_read", false)
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

  const orders = (ordersResult.data || []) as Order[];

  const paidOrders = orders.filter(
    (order) => order.payment_status === "paid",
  ).length;

  const pendingOrders = orders.filter(
    (order) => order.payment_status === "pending",
  ).length;

  const notifications = notificationsResult.data || [];

  const hasError = [
    ordersResult.error,
    designsResult.error,
    proofsResult.error,
    notificationsResult.error,
  ].some(Boolean);

  return (
    <main className="min-h-screen bg-[#f5f4ef] text-[#182820]">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between gap-4">
          <Link href="/" className="text-2xl font-bold text-[#285943]">
            printforge.
          </Link>

          <div className="flex items-center gap-5">
            <div
              className="relative"
              aria-label={`${notifications.length} recent unread notifications`}
            >
              <Bell size={22} aria-hidden="true" />

              {notifications.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full text-xs w-5 h-5 flex items-center justify-center">
                  {notifications.length}
                </span>
              )}
            </div>

            <LogoutButton />
          </div>
        </div>
      </header>

      <section className="max-w-7xl mx-auto p-6 md:p-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-8">
          <div>
            <p className="text-xs font-semibold tracking-widest text-[#285943]">
              CUSTOMER DASHBOARD
            </p>

            <h1 className="text-3xl md:text-4xl font-bold mt-2">
              Welcome, {profile.full_name || "Customer"}
            </h1>

            <p className="text-gray-600 mt-2">
              Manage your orders, artwork and print proofs.
            </p>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center justify-center gap-2 bg-[#285943] hover:bg-[#1d4231] text-white rounded-xl px-5 py-3 font-medium"
          >
            <Plus size={20} aria-hidden="true" />
            New Order
          </Link>
        </div>

        {hasError && (
          <p
            role="alert"
            className="bg-red-50 text-red-800 rounded-xl p-4 mb-6"
          >
            Some dashboard information could not be loaded. Please refresh the
            page.
          </p>
        )}

        <DashboardStats
          totalOrders={orders.length}
          paidOrders={paidOrders}
          pendingOrders={pendingOrders}
          savedDesigns={designsResult.count || 0}
        />

        <div className="grid lg:grid-cols-3 gap-6 mt-10">
          <section className="lg:col-span-2">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-2xl font-bold">My Orders</h2>

              <span className="text-sm text-gray-500">
                {orders.length} orders
              </span>
            </div>

            <div className="space-y-4">
              {ordersResult.error ? (
                <p role="alert">Unable to load orders.</p>
              ) : orders.length === 0 ? (
                <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center">
                  <Package
                    size={48}
                    className="mx-auto text-gray-400"
                    aria-hidden="true"
                  />

                  <h3 className="font-semibold text-xl mt-4">No orders yet</h3>

                  <p className="text-gray-500 mt-2">
                    Create your first custom print order.
                  </p>

                  <Link
                    href="/products"
                    className="inline-block bg-[#285943] text-white px-5 py-3 rounded-lg mt-5"
                  >
                    Explore Products
                  </Link>
                </div>
              ) : (
                orders.map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))
              )}
            </div>
          </section>

          <aside className="space-y-6">
            <section className="bg-white border border-gray-200 rounded-2xl p-6">
              <FileCheck
                size={28}
                className="text-[#285943]"
                aria-hidden="true"
              />

              <h2 className="text-lg font-semibold mt-4">Active Proofs</h2>

              <p className="text-3xl font-bold mt-3">
                {proofsResult.count || 0}
              </p>

              <p className="text-sm text-gray-600 mt-2">
                Proofs awaiting your review.
              </p>
            </section>

            <section className="bg-white border border-gray-200 rounded-2xl p-6">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Bell size={20} aria-hidden="true" />
                Notifications
              </h2>

              {notifications.length === 0 ? (
                <p className="text-sm text-gray-500 mt-4">
                  No new notifications.
                </p>
              ) : (
                <div className="divide-y divide-gray-100">
                  {notifications.map((notification) => (
                    <div key={notification.id} className="py-4">
                      <h3 className="font-medium text-sm">
                        {notification.title}
                      </h3>

                      <p className="text-sm text-gray-600 mt-1">
                        {notification.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </aside>
        </div>
      </section>
    </main>
  );
}
