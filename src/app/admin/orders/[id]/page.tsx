import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { getProofPreviewUrl } from "@/lib/proof-preview";
import {
  ArrowLeft,
  Package,
  Download,
  MapPin,
  FileCheck,
  UserRound,
  CreditCard,
  Settings,
  History,
} from "lucide-react";

import OrderTimeline from "@/components/dashboard/OrderTimeline";
import OrderStatusActions from "@/components/admin/OrderStatusActions";
import GenerateProofButton from "@/components/admin/GenerateProofButton";

import type { Order, OrderLog, Proof } from "@/types/order";

import {
  formatCurrency,
  formatDate,
  getOrderStatus,
  getOrderStatusColor,
  getPaymentStatusColor,
} from "@/lib/order-status";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function AdminOrderDetailsPage({ params }: Props) {
  const { id } = await params;

  const supabase = await createClient();

  // 1. Authentication
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // 2. Admin authorization
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profileError || profile?.role !== "admin") {
    redirect("/dashboard");
  }

  // 3. Fetch order and product configuration
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Admin order error:", error);

    return (
      <p role="alert" className="p-8 text-red-700">
        Unable to load order details.
      </p>
    );
  }

  if (!data) notFound();

  const order = data as Order;
  const item = order.order_items?.[0];

  // 4. Fetch related information
  const [customerResult, logsResult, proofsResult, filesResult] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("full_name, email")
        .eq("id", order.user_id)
        .maybeSingle(),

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

      supabase
        .from("production_files")
        .select("id, file_name, file_type, proof_id")
        .eq("order_id", id),
    ]);

  const customer = customerResult.data;
  const logs = (logsResult.data || []) as OrderLog[];
  const proofs = (proofsResult.data || []) as Proof[];
  const proofsWithPreviews = await Promise.all(
    proofs.map(async (proof) => ({
      ...proof,
      signedPreviewUrl: await getProofPreviewUrl(
        supabase,
        proof,
        order.user_id,
        order.id,
      ),
    })),
  );
  const productionFiles = filesResult.data || [];

  const latestProof = proofs[0];
  const canGenerateProof =
    !proofsResult.error &&
    order.payment_status === "paid" &&
    ["artwork", "proof"].includes(order.status) &&
    order.order_items?.length === 1 &&
    !!item?.artwork_snapshot?.preview_url &&
    !latestProof;
  const canReviseProof =
    !proofsResult.error &&
    order.payment_status === "paid" &&
    order.status === "artwork" &&
    order.order_items?.length === 1 &&
    latestProof?.status === "changes_requested";
  const nextProofVersion = latestProof ? latestProof.version + 1 : 1;

  const hasProductionFiles =
    !filesResult.error &&
    !!latestProof &&
    productionFiles.some((file) => file.proof_id === latestProof.id);

  // 5. Generate private artwork preview URL
  let previewUrl: string | null = null;
  let downloadUrl: string | null = null;

  const previewPath = item?.artwork_snapshot?.preview_url;

  if (previewPath && previewPath.startsWith(`${order.user_id}/`)) {
    const [previewResult, downloadResult] = await Promise.all([
      supabase.storage.from("artworks").createSignedUrl(previewPath, 600),

      supabase.storage.from("artworks").createSignedUrl(previewPath, 600, {
        download: `artwork-${order.id.slice(0, 8)}.png`,
      }),
    ]);

    previewUrl = previewResult.data?.signedUrl || null;

    downloadUrl = downloadResult.data?.signedUrl || null;
  }

  const paymentStatus = order.payment_status || "pending";

  return (
    <main className="min-h-screen bg-[#f5f4ef] text-[#182820]">
      <div className="max-w-7xl mx-auto p-6 md:p-10">
        {/* Back navigation */}
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-[#285943] font-medium"
        >
          <ArrowLeft size={18} aria-hidden="true" />
          Back to Admin Dashboard
        </Link>

        {/* Page heading */}
        <div className="flex flex-wrap items-start justify-between gap-4 mt-6 mb-8">
          <div>
            <p className="text-sm font-semibold text-green-700">
              PRODUCTION CONSOLE
            </p>

            <h1 className="text-3xl font-bold mt-2">Manage Order</h1>

            <p className="text-sm text-gray-600 mt-2 break-all">
              Order #{order.id}
            </p>

            <p className="text-sm text-gray-500 mt-1">
              Placed on {formatDate(order.created_at)}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <span
              className={`px-4 py-2 rounded-full text-sm font-medium ${getOrderStatusColor(order.status)}`}
            >
              {getOrderStatus(order.status)}
            </span>

            <span
              className={`px-4 py-2 rounded-full text-sm font-medium capitalize ${getPaymentStatusColor(paymentStatus)}`}
            >
              {paymentStatus}
            </span>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Artwork */}
            <section className="bg-white border border-gray-200 rounded-2xl p-6">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Package size={22} aria-hidden="true" />
                Customer Artwork
              </h2>

              <div className="grid md:grid-cols-2 gap-6 mt-6">
                <div>
                  <div className="bg-gray-50 rounded-xl min-h-56 flex items-center justify-center overflow-hidden">
                    {previewUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={previewUrl}
                        alt="Customer submitted artwork"
                        className="w-full max-h-80 object-contain"
                      />
                    ) : (
                      <p className="text-sm text-gray-500 p-5">
                        Artwork preview unavailable
                      </p>
                    )}
                  </div>

                  {downloadUrl && (
                    <a
                      href={downloadUrl}
                      className="mt-4 flex items-center justify-center gap-2 border border-[#285943] text-[#285943] rounded-xl px-4 py-3 font-medium hover:bg-green-50"
                    >
                      <Download size={18} aria-hidden="true" />
                      Download Artwork
                    </a>
                  )}
                </div>

                <div className="space-y-4">
                  <h3 className="text-xl font-bold">
                    {item?.configuration?.productName || "Custom Print Order"}
                  </h3>

                  <div className="space-y-3 text-gray-700">
                    <p>Material: {item?.configuration?.material || "—"}</p>

                    <p>
                      Dimensions: {item?.configuration?.width || "—"}
                      {" × "}
                      {item?.configuration?.height || "—"} mm
                    </p>

                    <p>Quantity: {item?.quantity || 0}</p>

                    <p>
                      Unit price:{" "}
                      {formatCurrency(Number(item?.unit_price || 0))}
                    </p>
                  </div>

                  <div className="border-t pt-4">
                    <p className="text-sm text-gray-500">Order Total</p>

                    <p className="text-2xl font-bold text-[#285943] mt-1">
                      {formatCurrency(Number(order.total))}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Customer details */}
            <section className="bg-white border border-gray-200 rounded-2xl p-6">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <UserRound size={22} aria-hidden="true" />
                Customer Information
              </h2>

              {customerResult.error ? (
                <p role="alert" className="mt-4 text-red-700">
                  Unable to load customer profile.
                </p>
              ) : (
                <div className="mt-5 space-y-2">
                  <p className="font-semibold">
                    {customer?.full_name || "Customer"}
                  </p>

                  <p className="text-gray-600 break-all">
                    {customer?.email || "Email unavailable"}
                  </p>

                  <p className="text-sm text-gray-500 break-all">
                    Customer ID: {order.user_id}
                  </p>
                </div>
              )}
            </section>

            {/* Payment summary */}
            <section className="bg-white border border-gray-200 rounded-2xl p-6">
              <h2 className="text-xl font-semibold flex items-center gap-2 mb-5">
                <CreditCard size={22} aria-hidden="true" />
                Payment Summary
              </h2>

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
                    className={`capitalize px-3 py-1.5 rounded-full text-sm ${getPaymentStatusColor(paymentStatus)}`}
                  >
                    {paymentStatus}
                  </span>
                </div>
              </div>
            </section>

            {/* Shipping address */}
            <section className="bg-white border border-gray-200 rounded-2xl p-6">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <MapPin size={22} aria-hidden="true" />
                Shipping Address
              </h2>

              {order.shipping_address ? (
                <div className="mt-4 text-gray-700 space-y-1">
                  <p className="font-semibold">
                    {order.shipping_address.fullName}
                  </p>

                  <p>{order.shipping_address.address}</p>

                  <p>
                    {order.shipping_address.city},{" "}
                    {order.shipping_address.state}{" "}
                    {order.shipping_address.pincode}
                  </p>

                  <p>{order.shipping_address.country}</p>
                  <p>{order.shipping_address.phone}</p>
                  <p>{order.shipping_address.email}</p>
                </div>
              ) : (
                <p className="text-gray-500 mt-4">
                  Shipping address unavailable.
                </p>
              )}
            </section>

            {/* Proof management */}
            {/* Proof management */}
            <section className="bg-white border border-gray-200 rounded-2xl p-6">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <FileCheck size={22} aria-hidden="true" />
                Print Proofs
              </h2>

              {proofsResult.error ? (
                <p role="alert" className="mt-4 text-red-700">
                  Unable to load proofs.
                </p>
              ) : proofs.length === 0 ? (
                <div className="bg-gray-50 rounded-xl p-5 mt-5">
                  <p className="font-medium">No proofs generated yet</p>

                  <p className="text-sm text-gray-500 mt-2">
                    Print proofs will be created after artwork review.
                  </p>
                </div>
              ) : (
                <div className="space-y-4 mt-5">
                  {proofsWithPreviews.map((proof) => (
                    <div
                      key={proof.id}
                      className="border border-gray-200 rounded-xl p-4"
                    >
                      <div className="flex flex-wrap justify-between items-center gap-3">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">
                            Proof Version {proof.version}
                          </span>

                          {proof.id === latestProof?.id && (
                            <span className="bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded-full">
                              Latest
                            </span>
                          )}
                        </div>

                        <span
                          className={`capitalize text-sm font-medium px-3 py-1 rounded-full ${
                            proof.status === "approved"
                              ? "bg-green-100 text-green-800"
                              : proof.status === "changes_requested"
                                ? "bg-red-100 text-red-800"
                                : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {proof.status.replaceAll("_", " ")}
                        </span>
                      </div>

                      {proof.created_at && (
                        <p className="text-sm text-gray-500 mt-2">
                          Created on {formatDate(proof.created_at)}
                        </p>
                      )}

                      {proof.signedPreviewUrl ? (
                        <div className="bg-gray-50 rounded-xl mt-4 overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={proof.signedPreviewUrl}
                            alt={`Print proof version ${proof.version}`}
                            className="w-full max-h-64 object-contain"
                          />
                        </div>
                      ) : (
                        <p className="mt-4 text-sm text-gray-500">
                          Proof preview unavailable.
                        </p>
                      )}

                      {proof.feedback && (
                        <div className="bg-amber-50 text-amber-800 p-4 rounded-lg mt-4">
                          <p className="font-semibold text-sm">
                            Customer Feedback
                          </p>

                          <p className="text-sm mt-2">{proof.feedback}</p>
                        </div>
                      )}

                      {proof.approved_at && (
                        <p className="text-sm text-green-700 mt-3">
                          Approved on {formatDate(proof.approved_at)}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {canGenerateProof && (
                <GenerateProofButton
                  key={nextProofVersion}
                  orderId={order.id}
                  nextVersion={nextProofVersion}
                />
              )}

              {canReviseProof && (
                <Link
                  href={`/admin/orders/${order.id}/edit-artwork`}
                  className="mt-4 flex items-center justify-center gap-2 bg-[#285943] hover:bg-[#1d4231] text-white rounded-xl px-5 py-3 font-medium"
                >
                  Edit Artwork & Generate Revised Proof
                </Link>
              )}
              {latestProof?.status === "pending" && (
                <p className="bg-blue-50 text-blue-800 text-sm rounded-lg p-4 mt-4">
                  Waiting for customer proof approval.
                </p>
              )}

              {latestProof?.status === "approved" && (
                <p className="bg-green-50 text-green-800 text-sm rounded-lg p-4 mt-4">
                  Customer has approved the print proof.
                </p>
              )}
            </section>

            {/* Production files */}
            <section className="bg-white border border-gray-200 rounded-2xl p-6">
              <h2 className="text-xl font-semibold">Production Files</h2>

              {filesResult.error ? (
                <p role="alert" className="mt-4 text-red-700">
                  Unable to load production files.
                </p>
              ) : productionFiles.length === 0 ? (
                <p className="text-sm text-gray-500 mt-4">
                  Production files will be generated after proof approval.
                </p>
              ) : (
                <div className="space-y-3 mt-4">
                  {productionFiles.map((file) => (
                    <div
                      key={file.id}
                      className="border rounded-lg p-3 flex justify-between gap-3"
                    >
                      <span className="break-all">{file.file_name}</span>

                      <span className="uppercase text-sm font-medium">
                        {file.file_type}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right sidebar */}
          <aside className="space-y-6">
            {/* Status management */}
            <section className="bg-white border border-gray-200 rounded-2xl p-6">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Settings size={22} aria-hidden="true" />
                Order Management
              </h2>

              <div className="mt-5 mb-5">
                <p className="text-sm text-gray-500 mb-2">Current status</p>

                <span
                  className={`inline-block px-4 py-2 rounded-lg text-sm font-medium ${getOrderStatusColor(order.status)}`}
                >
                  {getOrderStatus(order.status)}
                </span>
              </div>

              <OrderStatusActions
                orderId={order.id}
                status={order.status}
                paymentStatus={paymentStatus}
                latestProofStatus={
                  proofsResult.error ? null : latestProof?.status
                }
                hasProductionFiles={hasProductionFiles}
              />
            </section>

            {/* Timeline */}
            <OrderTimeline status={order.status} />

            {/* Order history */}
            <section className="bg-white border border-gray-200 rounded-2xl p-6">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <History size={22} aria-hidden="true" />
                Order History
              </h2>

              {logsResult.error ? (
                <p role="alert" className="mt-4 text-red-700">
                  Unable to load order history.
                </p>
              ) : (
                <div className="divide-y divide-gray-100 mt-4">
                  {logs.map((log) => (
                    <div key={log.id} className="py-4">
                      <p className="font-medium">
                        {getOrderStatus(log.new_status)}
                      </p>

                      {log.previous_status && (
                        <p className="text-xs text-gray-500 mt-1">
                          From: {getOrderStatus(log.previous_status)}
                        </p>
                      )}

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
