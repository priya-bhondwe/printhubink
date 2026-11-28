import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";

import { ArrowLeft, Package, MapPin, FileCheck } from "lucide-react";

import OrderTimeline from "@/components/dashboard/OrderTimeline";
import ProofReview from "@/components/dashboard/ProofReview";

import type { Order, OrderLog, Proof } from "@/types/order";
import { getProofPreviewUrl } from "@/lib/proof-preview";

import {
  formatCurrency,
  formatDate,
  getOrderStatus,
  getPaymentStatusColor,
} from "@/lib/order-status";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function OrderDetailsPage({ params }: Props) {
  const { id } = await params;

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    return <p role="alert">Unable to load order.</p>;
  }

  if (!data) notFound();

  const order = data as Order;
  const item = order.order_items?.[0];

  const [logsResult, proofsResult] = await Promise.all([
    supabase
      .from("order_logs")
      .select("*")
      .eq("order_id", id)
      .order("created_at", { ascending: false }),

    supabase
      .from("proofs")
      .select("*")
      .eq("order_id", id)
      .order("version", { ascending: false }),
  ]);

  const logs = (logsResult.data || []) as OrderLog[];
  const proofs = (proofsResult.data || []) as Proof[];
  const proofsWithPreviews = await Promise.all(
    proofs.map(async (proof) => ({
      ...proof,
      signedPreviewUrl: await getProofPreviewUrl(
        supabase,
        proof,
        user.id,
        order.id,
      ),
    })),
  );

  // Generate temporary URL for private artwork
  let previewUrl: string | null = null;

  const previewPath = item?.artwork_snapshot?.preview_url;

  if (previewPath && previewPath.startsWith(`${user.id}/`)) {
    const { data: signedData } = await supabase.storage
      .from("artworks")
      .createSignedUrl(previewPath, 600);

    previewUrl = signedData?.signedUrl || null;
  }

  return (
    <main className="min-h-screen bg-[#f5f4ef] text-[#182820]">
      <div className="max-w-7xl mx-auto p-6 md:p-10">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-[#285943] font-medium"
        >
          <ArrowLeft size={18} aria-hidden="true" />
          Back to Dashboard
        </Link>

        <div className="mt-6 mb-8">
          <h1 className="text-3xl font-bold">Order Details</h1>

          <p className="text-sm text-gray-500 mt-2 break-all">
            Order #{order.id}
          </p>

          <p className="text-sm text-gray-500 mt-1">
            Placed on {formatDate(order.created_at)}
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <section className="bg-white border border-gray-200 rounded-2xl p-6">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Package size={22} aria-hidden="true" />
                Product Details
              </h2>

              <div className="grid md:grid-cols-2 gap-6 mt-6">
                <div className="bg-gray-50 rounded-xl min-h-48 flex items-center justify-center overflow-hidden">
                  {previewUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={previewUrl}
                      alt="Saved custom order artwork"
                      className="w-full max-h-72 object-contain"
                    />
                  ) : (
                    <p className="text-gray-500 text-sm p-4">
                      Artwork preview unavailable
                    </p>
                  )}
                </div>

                <div className="space-y-4">
                  <h3 className="text-xl font-bold">
                    {item?.configuration?.productName || "Custom Print Order"}
                  </h3>

                  <p>Material: {item?.configuration?.material || "—"}</p>

                  <p>
                    Dimensions: {item?.configuration?.width}
                    {" × "}
                    {item?.configuration?.height} mm
                  </p>

                  <p>Quantity: {item?.quantity}</p>

                  <p>
                    Unit price: {formatCurrency(Number(item?.unit_price || 0))}
                  </p>
                </div>
              </div>
            </section>

            <section className="bg-white border border-gray-200 rounded-2xl p-6">
              <h2 className="text-xl font-semibold mb-5">Payment Summary</h2>

              <div className="space-y-4">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatCurrency(Number(order.subtotal))}</span>
                </div>

                <div className="flex justify-between">
                  <span>Discount</span>
                  <span className="text-green-700">
                    -{formatCurrency(Number(order.discount))}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span>Tax</span>
                  <span>{formatCurrency(Number(order.tax))}</span>
                </div>

                <div className="border-t pt-4 flex justify-between text-xl font-bold">
                  <span>Total</span>
                  <span>{formatCurrency(Number(order.total))}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span>Payment status</span>

                  <span
                    className={`capitalize text-sm px-3 py-1.5 rounded-full ${getPaymentStatusColor(order.payment_status || "pending")}`}
                  >
                    {order.payment_status || "pending"}
                  </span>
                </div>
              </div>
            </section>

            <section className="bg-white border border-gray-200 rounded-2xl p-6">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <MapPin size={22} aria-hidden="true" />
                Shipping Address
              </h2>

              <div className="mt-4 text-gray-700 space-y-1">
                <p className="font-semibold">
                  {order.shipping_address?.fullName}
                </p>

                <p>{order.shipping_address?.address}</p>

                <p>
                  {order.shipping_address?.city},{" "}
                  {order.shipping_address?.state}{" "}
                  {order.shipping_address?.pincode}
                </p>

                <p>{order.shipping_address?.country}</p>
                <p>{order.shipping_address?.phone}</p>
                <p>{order.shipping_address?.email}</p>
              </div>
            </section>

            <section className="bg-white border border-gray-200 rounded-2xl p-6">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <FileCheck size={22} aria-hidden="true" />
                Print Proofs
              </h2>

              {proofsResult.error ? (
                <p role="alert" className="mt-4 text-red-700">
                  Unable to load proofs.
                </p>
              ) : proofsWithPreviews.length === 0 ? (
                <p className="text-gray-500 mt-4">
                  Your print proof will appear here after artwork review.
                </p>
              ) : (
                <div className="space-y-5 mt-5">
                  {proofsWithPreviews.map((proof, index) => (
                    <ProofReview
                      key={proof.id}
                      proof={proof}
                      previewUrl={proof.signedPreviewUrl}
                      canReview={
                        index === 0 &&
                        order.status === "proof" &&
                        order.payment_status === "paid"
                      }
                    />
                  ))}
                </div>
              )}
            </section>
          </div>

          <aside className="space-y-6">
            <OrderTimeline status={order.status} />

            <section className="bg-white border border-gray-200 rounded-2xl p-6">
              <h2 className="text-xl font-semibold">Order History</h2>

              {logsResult.error ? (
                <p role="alert" className="mt-4">
                  Unable to load order history.
                </p>
              ) : (
                <div className="divide-y divide-gray-100 mt-4">
                  {logs.map((log) => (
                    <div key={log.id} className="py-4">
                      <p className="font-medium">
                        {getOrderStatus(log.new_status)}
                      </p>

                      <p className="text-sm text-gray-500 mt-1">
                        {formatDate(log.created_at)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
