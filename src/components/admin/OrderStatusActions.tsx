"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Lock } from "lucide-react";

interface Props {
  orderId: string;
  status: string;
  paymentStatus: string;
  latestProofStatus?: string | null;
  hasProductionFiles?: boolean;
}

export default function OrderStatusActions({
  orderId,
  status,
  paymentStatus,
  latestProofStatus,
  hasProductionFiles = false,
}: Props) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function updateStatus(newStatus: string) {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/orders/status", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderId,
          newStatus,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to update status");
      }

      setMessage("Order status updated successfully.");

      router.refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  if (paymentStatus !== "paid") {
    return (
      <div className="bg-amber-50 text-amber-800 p-4 rounded-xl flex gap-3">
        <Lock size={20} aria-hidden="true" />
        <p className="text-sm">
          Payment must be confirmed before artwork review.
        </p>
      </div>
    );
  }

  let action: {
    label: string;
    nextStatus: string;
  } | null = null;

  let information = "";

  switch (status) {
    case "order":
      action = {
        label: "Start Artwork Review",
        nextStatus: "artwork",
      };
      break;

    case "artwork":
      information = "Review the artwork and generate a print proof.";
      break;

    case "proof":
      if (latestProofStatus === "approved") {
        action = {
          label: "Start Production",
          nextStatus: "production",
        };
      } else if (latestProofStatus === "changes_requested") {
        information = "Customer requested changes. Create a revised proof.";
      } else {
        information = "Waiting for customer proof approval.";
      }
      break;

    case "production":
      if (hasProductionFiles) {
        action = {
          label: "Mark as Completed",
          nextStatus: "completed",
        };
      } else {
        information = "Generate production files before completing the order.";
      }
      break;

    case "completed":
      information = "This order has been completed.";
      break;

    default:
      information = "No status action is currently available.";
  }

  return (
    <div className="space-y-3">
      {action && (
        <button
          type="button"
          disabled={loading}
          onClick={() => updateStatus(action.nextStatus)}
          className="w-full bg-[#285943] text-white px-4 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#285943]"
        >
          {loading ? (
            <Loader2 size={18} className="animate-spin" aria-hidden="true" />
          ) : (
            <ArrowRight size={18} aria-hidden="true" />
          )}

          {loading ? "Updating..." : action.label}
        </button>
      )}

      {information && (
        <p className="text-sm bg-gray-50 text-gray-700 p-4 rounded-xl">
          {information}
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="text-sm text-red-700 bg-red-50 p-3 rounded-lg"
        >
          {error}
        </p>
      )}

      {message && (
        <p
          role="status"
          className="text-sm text-green-800 bg-green-50 p-3 rounded-lg"
        >
          {message}
        </p>
      )}
    </div>
  );
}
