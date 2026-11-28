import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ArtworkEditor from "@/components/designer/ArtworkEditor";
import type { ProductConfiguration } from "@/types/design";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditArtworkPage({ params }: Props) {
  const { id } = await params;

  const supabase = await createClient();

  // 1. Authenticate user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // 2. Verify admin role
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    redirect("/dashboard");
  }

  // 3. Fetch order
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("id", id)
    .maybeSingle();

  if (orderError || !order) notFound();

  // 4. Validate order status
  if (order.payment_status !== "paid" || order.status !== "artwork") {
    redirect(`/admin/orders/${id}`);
  }

  // 5. Fetch latest proof
  const { data: proof, error: proofError } = await supabase
    .from("proofs")
    .select("*")
    .eq("order_id", id)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (proofError || !proof || proof.status !== "changes_requested") {
    redirect(`/admin/orders/${id}`);
  }

  const item = order.order_items?.[0];

  if (
    order.order_items?.length !== 1 ||
    !item?.configuration ||
    !Array.isArray(proof.artwork_data?.objects)
  ) {
    return (
      <p role="alert" className="p-8 text-red-700">
        Artwork configuration is unavailable.
      </p>
    );
  }

  const configuration = item.configuration as ProductConfiguration;

  if (
    !Number.isFinite(configuration.width) ||
    !Number.isFinite(configuration.height) ||
    configuration.width <= 0 ||
    configuration.height <= 0
  ) {
    return (
      <p role="alert" className="p-8 text-red-700">
        Invalid artwork dimensions.
      </p>
    );
  }

  // 6. Display editor
  return (
    <main className="min-h-screen bg-[#f5f4ef] text-[#182820]">
      <div className="max-w-7xl mx-auto p-6 md:p-10">
        <Link
          href={`/admin/orders/${id}`}
          className="inline-flex items-center gap-2 text-[#285943] font-medium"
        >
          <ArrowLeft size={18} aria-hidden="true" />
          Back to Order
        </Link>

        <div className="mt-6 mb-6">
          <p className="text-sm font-semibold text-green-700">
            PRODUCTION CONSOLE
          </p>

          <h1 className="text-3xl font-bold mt-2">Revise Customer Artwork</h1>

          <p className="text-gray-600 mt-2">
            Editing Proof Version {proof.version}
          </p>
        </div>

        <section className="bg-amber-50 border border-amber-200 rounded-xl p-5 mb-6">
          <h2 className="font-semibold text-amber-900">Customer Feedback</h2>

          <p className="text-amber-800 mt-2">
            {proof.feedback || "Artwork revision required."}
          </p>
        </section>

        <ArtworkEditor
          configuration={configuration}
          mode="admin"
          initialArtwork={JSON.stringify(proof.artwork_data)}
          orderId={order.id}
          previousProofId={proof.id}
          nextProofVersion={proof.version + 1}
        />
      </div>
    </main>
  );
}
