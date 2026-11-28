"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, MessageSquare, Loader2 } from "lucide-react";

import type { Proof } from "@/types/order";

interface Props {
  proof: Proof;
  previewUrl: string | null;
  canReview: boolean;
}

export default function ProofReview({ proof, previewUrl, canReview }: Props) {
  const router = useRouter();

  const [feedback, setFeedback] = useState("");
  const [showFeedback, setShowFeedback] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function submitReview(action: "approved" | "changes_requested") {
    setError("");
    setSuccess("");

    if (action === "changes_requested" && !feedback.trim()) {
      setError("Please describe the changes you need.");
      return;
    }

    if (
      action === "approved" &&
      !window.confirm("Are you sure you want to approve this print proof?")
    ) {
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/proofs/review", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          proofId: proof.id,
          action,
          feedback: action === "changes_requested" ? feedback.trim() : null,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to submit review");
      }

      setSuccess(
        action === "approved"
          ? "Print proof approved successfully."
          : "Your requested changes have been submitted.",
      );

      setShowFeedback(false);
      setFeedback("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  const statusColors: Record<string, string> = {
    pending: "bg-amber-100 text-amber-800",
    approved: "bg-green-100 text-green-800",
    changes_requested: "bg-orange-100 text-orange-800",
  };

  return (
    <article className="border border-gray-200 rounded-xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-semibold text-lg">Proof Version {proof.version}</h3>

        <span
          className={`text-sm px-3 py-1 rounded-full ${
            statusColors[proof.status] || "bg-gray-100 text-gray-800"
          }`}
        >
          {proof.status === "pending"
            ? "Awaiting Approval"
            : proof.status === "approved"
              ? "Approved"
              : "Changes Requested"}
        </span>
      </div>

      <div className="mt-5 bg-gray-50 rounded-xl min-h-48 flex items-center justify-center overflow-hidden">
        {previewUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={previewUrl}
            alt={`Print proof version ${proof.version}`}
            className="w-full max-h-96 object-contain"
          />
        ) : (
          <p className="text-gray-600 p-5">Proof preview unavailable.</p>
        )}
      </div>

      {proof.feedback && (
        <div className="mt-4 bg-orange-50 border border-orange-200 rounded-lg p-4">
          <p className="font-medium text-orange-900">Requested changes</p>
          <p className="text-sm text-orange-800 mt-2 whitespace-pre-wrap">
            {proof.feedback}
          </p>
        </div>
      )}

      {proof.status === "approved" && (
        <div className="flex items-center gap-2 mt-4 text-green-800">
          <CheckCircle2 size={20} aria-hidden="true" />
          <p>This print proof has been approved.</p>
        </div>
      )}

      {canReview && proof.status === "pending" && !success && (
        <div className="mt-5">
          <p className="text-sm text-gray-600">
            Please review your artwork carefully before approving it for
            production.
          </p>

          {!previewUrl && (
            <p className="text-sm text-amber-800 mt-2">
              Approval is unavailable until the preview can be loaded.
            </p>
          )}

          <div className="flex flex-col sm:flex-row gap-3 mt-4">
            <button
              type="button"
              disabled={loading || !previewUrl}
              onClick={() => submitReview("approved")}
              className="flex-1 flex items-center justify-center gap-2 bg-[#285943] text-white rounded-lg px-5 py-3 font-medium hover:bg-[#204b38] disabled:opacity-50"
            >
              {loading ? (
                <Loader2
                  size={18}
                  className="animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <CheckCircle2 size={18} aria-hidden="true" />
              )}
              Approve Print Proof
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => setShowFeedback(!showFeedback)}
              aria-expanded={showFeedback}
              className="flex-1 flex items-center justify-center gap-2 border border-[#285943] text-[#285943] rounded-lg px-5 py-3 font-medium hover:bg-green-50 disabled:opacity-50"
            >
              <MessageSquare size={18} aria-hidden="true" />
              Request Changes
            </button>
          </div>

          {showFeedback && (
            <div className="mt-5 space-y-3">
              <label
                htmlFor={`feedback-${proof.id}`}
                className="block font-medium"
              >
                Describe the required changes
              </label>

              <textarea
                id={`feedback-${proof.id}`}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                maxLength={2000}
                rows={4}
                disabled={loading}
                placeholder="Please describe the changes..."
                className="w-full border border-gray-300 rounded-lg p-3 text-gray-900 bg-white focus:ring-2 focus:ring-green-700 outline-none"
              />

              <p className="text-xs text-gray-500">
                {feedback.length}/2000 characters
              </p>

              <button
                type="button"
                disabled={loading || !feedback.trim()}
                onClick={() => submitReview("changes_requested")}
                className="bg-[#285943] text-white px-5 py-3 rounded-lg disabled:opacity-50"
              >
                {loading ? "Submitting..." : "Submit Change Request"}
              </button>
            </div>
          )}
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 bg-red-50 text-red-800 p-3 rounded-lg">
          {error}
        </p>
      )}

      {success && (
        <p
          role="status"
          className="mt-4 bg-green-50 text-green-800 p-3 rounded-lg"
        >
          {success}
        </p>
      )}
    </article>
  );
}
