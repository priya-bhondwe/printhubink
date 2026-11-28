"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileCheck, Loader2 } from "lucide-react";

interface Props {
  orderId: string;
  nextVersion: number;
}

export default function GenerateProofButton({ orderId, nextVersion }: Props) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function generateProof() {
    if (loading) return;

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/admin/proofs/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ orderId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to generate proof");
      }

      setSuccess("Print proof generated successfully.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-5">
      <button
        type="button"
        onClick={generateProof}
        disabled={loading || !!success}
        aria-busy={loading}
        className="w-full flex items-center justify-center gap-2 bg-[#285943] hover:bg-[#204936] text-white font-medium px-5 py-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? (
          <Loader2 size={20} className="animate-spin" aria-hidden="true" />
        ) : (
          <FileCheck size={20} aria-hidden="true" />
        )}

        {loading
          ? "Generating proof..."
          : `Generate Print Proof V${nextVersion}`}
      </button>

      {error && (
        <p
          role="alert"
          className="mt-3 text-sm text-red-700 bg-red-50 rounded-lg p-3"
        >
          {error}
        </p>
      )}

      {success && (
        <p
          role="status"
          className="mt-3 text-sm text-green-800 bg-green-50 rounded-lg p-3"
        >
          {success}
        </p>
      )}
    </div>
  );
}
