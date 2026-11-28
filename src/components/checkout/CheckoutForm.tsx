"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import RazorpayButton from "./RazorpayButton";

interface CheckoutFormProps {
  designId: string;
  estimatedTotal: number;
}

const fields = [
  { name: "fullName", label: "Full name", type: "text" },
  { name: "email", label: "Email address", type: "email" },
  { name: "phone", label: "Phone number", type: "tel" },
  { name: "address", label: "Street address", type: "text" },
  { name: "city", label: "City", type: "text" },
  { name: "state", label: "State", type: "text" },
  { name: "pincode", label: "PIN code", type: "text" },
];

export default function CheckoutForm({
  designId,
  estimatedTotal,
}: CheckoutFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [orderId, setOrderId] = useState("");
  const [verifiedTotal, setVerifiedTotal] = useState(estimatedTotal);

  const [shippingAddress, setShippingAddress] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (loading || orderId) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/orders/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          designId,
          shippingAddress,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Order creation failed.");
      }

      setOrderId(data.orderId);
      setVerifiedTotal(data.pricing.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 space-y-6"
    >
      <div>
        <h2 className="text-2xl font-bold">Shipping details</h2>

        <p className="text-gray-500 mt-1">
          Enter your delivery and contact information.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {fields.map((field) => (
          <div
            key={field.name}
            className={field.name === "address" ? "md:col-span-2" : ""}
          >
            <label
              htmlFor={field.name}
              className="block text-sm font-medium mb-2"
            >
              {field.label}
            </label>

            <input
              id={field.name}
              name={field.name}
              type={field.type}
              required
              disabled={loading || !!orderId}
              value={
                shippingAddress[field.name as keyof typeof shippingAddress]
              }
              onChange={(event) =>
                setShippingAddress((previous) => ({
                  ...previous,
                  [field.name]: event.target.value,
                }))
              }
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#285943]"
            />
          </div>
        ))}
      </div>

      <hr className="border-gray-200" />

      <div className="flex justify-between items-center">
        <span className="font-medium">
          {orderId ? "Verified total" : "Estimated total"}
        </span>

        <strong className="text-2xl text-[#285943]">
          ₹{verifiedTotal.toFixed(2)}
        </strong>
      </div>

      {error && (
        <p role="alert" className="text-red-600 text-sm">
          {error}
        </p>
      )}

      {orderId ? (
        <div
          role="status"
          className="bg-green-50 text-green-800 p-4 rounded-lg"
        >
          <p className="font-semibold">Order created successfully</p>

          <p className="text-sm break-all mt-2">Order ID: {orderId}</p>

          <div className="mt-4">
            <RazorpayButton orderId={orderId} total={verifiedTotal} />
          </div>
        </div>
      ) : (
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#285943] hover:bg-[#1d4231] text-white py-4 rounded-lg font-semibold disabled:opacity-50"
        >
          {loading ? "Creating order..." : "Create Order"}
        </button>
      )}
    </form>
  );
}
