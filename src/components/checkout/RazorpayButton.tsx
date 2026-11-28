"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Script from "next/script";

import { CreditCard, Loader2 } from "lucide-react";

interface RazorpayResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: RazorpayResponse) => void;
  theme: {
    color: string;
  };
  modal: {
    ondismiss: () => void;
  };
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => {
      open: () => void;
    };
  }
}

interface Props {
  orderId: string;
  total: number;
}

export default function RazorpayButton({ orderId, total }: Props) {
  const router = useRouter();
  const [scriptReady, setScriptReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handlePayment = async () => {
    if (loading || !scriptReady) return;

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/payments/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ orderId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Payment initialization failed.");
      }

      const key = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;

      if (!window.Razorpay || !key) {
        throw new Error("Razorpay is not configured.");
      }

      const options: RazorpayOptions = {
        key,
        amount: data.amount,
        currency: data.currency,
        name: "PrintHubInk",
        description: "Custom printing order",
        order_id: data.razorpayOrderId,

        handler: async (paymentResponse) => {
          setMessage("Verifying your payment...");
          setLoading(true);

          try {
            const verifyResponse = await fetch("/api/payments/verify", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                orderId,
                razorpay_order_id: paymentResponse.razorpay_order_id,
                razorpay_payment_id: paymentResponse.razorpay_payment_id,
                razorpay_signature: paymentResponse.razorpay_signature,
              }),
            });

            const result = await verifyResponse.json();

            if (!verifyResponse.ok) {
              throw new Error(result.error || "Payment verification failed.");
            }

            setMessage("Payment verified successfully.");

            sessionStorage.removeItem("printforge_artwork");

            sessionStorage.removeItem("printforge_configuration");

            router.push(
              `/checkout/success?orderId=${encodeURIComponent(orderId)}`,
            );
          } catch (err) {
            setError(
              err instanceof Error
                ? err.message
                : "Payment verification failed.",
            );

            setMessage("Payment confirmation pending. Do not pay again.");
          } finally {
            setLoading(false);
          }
        },

        theme: {
          color: "#285943",
        },

        modal: {
          ondismiss: () => {
            setLoading(false);
          },
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment failed.");

      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onReady={() => setScriptReady(true)}
        onError={() => setError("Unable to load Razorpay.")}
      />

      <button
        type="button"
        onClick={handlePayment}
        disabled={loading || !scriptReady || !!message}
        className="w-full flex items-center justify-center gap-2 bg-[#285943] hover:bg-[#1d4231] text-white py-4 rounded-lg font-semibold disabled:opacity-50"
      >
        {loading ? (
          <Loader2 className="animate-spin" size={20} />
        ) : (
          <CreditCard size={20} />
        )}

        {loading
          ? "Processing..."
          : !scriptReady
            ? "Loading payment..."
            : `Pay ₹${total.toFixed(2)}`}
      </button>

      {error && (
        <p role="alert" className="text-red-600 text-sm">
          {error}
        </p>
      )}

      {message && (
        <p role="status" className="text-amber-700 text-sm">
          {message}
        </p>
      )}

      <p className="text-center text-xs text-gray-500">
        Secure payments powered by Razorpay · Test Mode
      </p>
    </div>
  );
}
