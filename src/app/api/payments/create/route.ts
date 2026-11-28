import { NextResponse } from "next/server";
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

    const { orderId } = await request.json();

    if (typeof orderId !== "string" || !orderId) {
      return NextResponse.json(
        { error: "Order ID is required." },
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

    if (order.payment_status !== "pending" || order.status !== "quote") {
      return NextResponse.json(
        { error: "Order is not awaiting payment." },
        { status: 409 },
      );
    }

    const amount = Math.round(Number(order.total) * 100);

    if (
      !Number.isSafeInteger(amount) ||
      amount <= 0 ||
      order.currency !== "INR"
    ) {
      return NextResponse.json(
        { error: "Invalid payment amount." },
        { status: 400 },
      );
    }

    // Reuse an existing payment order
    const { data: existingPayment, error: lookupError } = await admin
      .from("payments")
      .select("*")
      .eq("order_id", order.id)
      .eq("provider", "razorpay")
      .maybeSingle();

    if (lookupError) {
      throw lookupError;
    }

    if (existingPayment?.provider_order_id) {
      return NextResponse.json({
        success: true,
        orderId: order.id,
        razorpayOrderId: existingPayment.provider_order_id,
        amount,
        currency: "INR",
      });
    }

    const razorpay = getRazorpay();

    // Create Razorpay order
    const razorpayOrder = await razorpay.orders.create({
      amount,
      currency: "INR",
      receipt: order.id,
      notes: {
        printforge_order_id: order.id,
      },
    });

    // Save payment record
    const { error: paymentError } = await admin.from("payments").insert({
      order_id: order.id,
      provider: "razorpay",
      provider_order_id: razorpayOrder.id,
      amount: order.total,
      currency: "INR",
      status: "pending",
    });

    if (paymentError) {
      throw paymentError;
    }

    return NextResponse.json({
      success: true,
      orderId: order.id,
      razorpayOrderId: razorpayOrder.id,
      amount,
      currency: "INR",
    });
  } catch (error) {
    console.error("Razorpay creation error:", error);

    return NextResponse.json(
      { error: "Unable to initialize payment." },
      { status: 500 },
    );
  }
}
