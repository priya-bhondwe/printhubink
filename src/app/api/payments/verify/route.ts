import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getRazorpay } from "@/lib/razorpay";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const admin = createAdminClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Please log in." }, { status: 401 });
    }

    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = await request.json();

    if (
      typeof orderId !== "string" ||
      typeof razorpay_order_id !== "string" ||
      typeof razorpay_payment_id !== "string" ||
      typeof razorpay_signature !== "string" ||
      !/^[a-f0-9]{64}$/i.test(razorpay_signature)
    ) {
      return NextResponse.json(
        { error: "Invalid payment details." },
        { status: 400 },
      );
    }

    // Verify order ownership
    const { data: order, error: orderError } = await admin
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .eq("user_id", user.id)
      .single();

    if (orderError || !order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    // Fetch stored Razorpay order
    const { data: payment, error: paymentError } = await admin
      .from("payments")
      .select("*")
      .eq("order_id", orderId)
      .eq("provider", "razorpay")
      .single();

    if (
      paymentError ||
      !payment ||
      payment.provider_order_id !== razorpay_order_id
    ) {
      return NextResponse.json(
        { error: "Payment order mismatch." },
        { status: 400 },
      );
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;

    if (!secret) {
      throw new Error("Missing Razorpay secret.");
    }

    // Generate expected signature using stored order ID
    const expectedSignature = createHmac("sha256", secret)
      .update(`${payment.provider_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const validSignature = timingSafeEqual(
      Buffer.from(expectedSignature, "hex"),
      Buffer.from(razorpay_signature, "hex"),
    );

    if (!validSignature) {
      return NextResponse.json(
        { error: "Payment signature verification failed." },
        { status: 400 },
      );
    }

    // Verify actual payment with Razorpay
    const razorpay = getRazorpay();

    const gatewayPayment = await razorpay.payments.fetch(razorpay_payment_id);

    const expectedAmount = Math.round(Number(order.total) * 100);

    if (
      gatewayPayment.order_id !== payment.provider_order_id ||
      Number(gatewayPayment.amount) !== expectedAmount ||
      gatewayPayment.currency !== "INR"
    ) {
      return NextResponse.json(
        { error: "Payment amount or order mismatch." },
        { status: 400 },
      );
    }

    if (gatewayPayment.status !== "captured") {
      return NextResponse.json(
        {
          error: "Payment capture is pending. Please do not pay again.",
        },
        { status: 409 },
      );
    }

    // Confirm payment atomically
    const { error: confirmError } = await admin.rpc("confirm_print_payment", {
      p_order_id: orderId,
      p_user_id: user.id,
      p_provider_order_id: payment.provider_order_id,
      p_transaction_id: razorpay_payment_id,
      p_amount: expectedAmount / 100,
    });

    if (confirmError) {
      console.error("Payment confirmation:", confirmError);

      return NextResponse.json(
        { error: "Unable to confirm payment." },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      orderId,
      paymentId: razorpay_payment_id,
      message: "Payment verified successfully.",
    });
  } catch (error) {
    console.error("Payment verification error:", error);

    return NextResponse.json(
      { error: "Payment verification failed." },
      { status: 500 },
    );
  }
}
