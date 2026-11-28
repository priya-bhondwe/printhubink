import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2, Package } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

interface Props {
  searchParams: Promise<{
    orderId?: string;
  }>;
}

export default async function SuccessPage({ searchParams }: Props) {
  const { orderId } = await searchParams;

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  if (!orderId) {
    redirect("/dashboard");
  }

  const { data: order } = await supabase
    .from("orders")
    .select("*")
    .eq("id", orderId)
    .eq("user_id", user.id)
    .single();

  if (!order) {
    redirect("/dashboard");
  }

  if (order.payment_status !== "paid") {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Payment confirmation pending</h1>

          <p className="mt-3 text-gray-600">
            Please do not make another payment.
          </p>

          <Link href="/dashboard" className="inline-block mt-6 underline">
            Go to Dashboard
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f4ef] flex items-center justify-center p-6">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-sm border p-8 md:p-12 text-center">
        <CheckCircle2 size={80} className="text-[#285943] mx-auto mb-6" />

        <h1 className="text-3xl font-bold text-[#285943]">Order Confirmed!</h1>

        <p className="text-gray-600 mt-3">
          Thank you for choosing PrintHubInk. Your payment has been successfully
          verified.
        </p>

        <div className="bg-gray-50 text-gray-800 rounded-xl p-5 mt-8 text-left space-y-4">
          <div>
            <p className="text-sm text-gray-500">Order ID</p>

            <p className="font-medium break-all">{order.id}</p>
          </div>

          <div className="flex justify-between">
            <span>Amount paid</span>

            <strong>₹{Number(order.total).toFixed(2)}</strong>
          </div>

          <div className="flex justify-between">
            <span>Payment status</span>

            <span className="text-green-700 font-semibold">Paid</span>
          </div>

          <div className="flex justify-between">
            <span>Order status</span>

            <span className="font-semibold">Confirmed</span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 text-gray-600 mt-6">
          <Package size={20} />

          <p className="text-sm">Your artwork will be reviewed next.</p>
        </div>

        <Link
          href="/dashboard"
          className="block bg-[#285943] text-white rounded-lg py-4 mt-8 font-semibold"
        >
          View My Orders
        </Link>

        <Link href="/products" className="block text-[#285943] mt-4">
          Continue Shopping
        </Link>
      </div>
    </main>
  );
}
