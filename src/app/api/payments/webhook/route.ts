import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!secret) {
      throw new Error("Webhook secret is missing.");
    }

    const rawBody = await request.text();

    const signature = request.headers.get("x-razorpay-signature");

    if (!signature || !/^[a-f0-9]{64}$/i.test(signature)) {
      return NextResponse.json(
        { error: "Invalid webhook signature." },
        { status: 400 },
      );
    }

    const expectedSignature = createHmac("sha256", secret)
      .update(rawBody)
      .digest("hex");

    const validSignature = timingSafeEqual(
      Buffer.from(expectedSignature, "hex"),
      Buffer.from(signature, "hex"),
    );

    if (!validSignature) {
      return NextResponse.json(
        { error: "Webhook verification failed." },
        { status: 400 },
      );
    }

    const event = JSON.parse(rawBody);

    // Process captured payments only
    if (event.event !== "payment.captured") {
      return NextResponse.json({
        received: true,
      });
    }

    const payment = event.payload?.payment?.entity;

    if (
      !payment?.id ||
      !payment?.order_id ||
      payment.status !== "captured" ||
      payment.currency !== "INR" ||
      !Number.isSafeInteger(payment.amount) ||
      payment.amount <= 0
    ) {
      return NextResponse.json(
        { error: "Invalid payment data." },
        { status: 400 },
      );
    }

    const admin = createAdminClient();

    // Find the matching PrintHubInk payment
    const { data: savedPayment, error: paymentError } = await admin
      .from("payments")
      .select("*")
      .eq("provider", "razorpay")
      .eq("provider_order_id", payment.order_id)
      .single();

    if (paymentError || !savedPayment) {
      console.error("Webhook payment lookup:", paymentError);

      return NextResponse.json(
        { error: "Payment record unavailable." },
        { status: 500 },
      );
    }

    const { data: order, error: orderError } = await admin
      .from("orders")
      .select("*")
      .eq("id", savedPayment.order_id)
      .single();

    if (orderError || !order) {
      return NextResponse.json(
        { error: "Order unavailable." },
        { status: 500 },
      );
    }

    const expectedAmount = Math.round(Number(order.total) * 100);

    if (payment.amount !== expectedAmount || order.currency !== "INR") {
      return NextResponse.json(
        { error: "Payment amount mismatch." },
        { status: 400 },
      );
    }

    // Reuse the secure database confirmation function
    const { error: confirmError } = await admin.rpc("confirm_print_payment", {
      p_order_id: order.id,
      p_user_id: order.user_id,
      p_provider_order_id: payment.order_id,
      p_transaction_id: payment.id,
      p_amount: payment.amount / 100,
    });

    if (confirmError) {
      console.error("Webhook confirmation:", confirmError);

      return NextResponse.json(
        { error: "Payment confirmation failed." },
        { status: 500 },
      );
    }

    return NextResponse.json({
      received: true,
      success: true,
    });
  } catch (error) {
    console.error("Webhook error:", error);

    return NextResponse.json(
      { error: "Webhook processing failed." },
      { status: 500 },
    );
  }
}
