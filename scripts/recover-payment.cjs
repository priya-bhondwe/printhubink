const Razorpay = require("razorpay");
const { createClient } = require("@supabase/supabase-js");

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  },
);

async function recoverPayment() {
  const paymentId = process.argv[2];

  if (!paymentId) {
    throw new Error("Payment ID is required.");
  }

  // Verify actual payment with Razorpay
  const payment = await razorpay.payments.fetch(paymentId);

  if (
    payment.status !== "captured" ||
    payment.currency !== "INR" ||
    !payment.order_id
  ) {
    throw new Error("Payment is not eligible for recovery.");
  }

  console.log("Razorpay payment verified:", {
    paymentId: payment.id,
    razorpayOrderId: payment.order_id,
    status: payment.status,
    amount: Number(payment.amount) / 100,
  });

  // Find matching Supabase payment
  const { data: savedPayment, error: paymentError } = await supabase
    .from("payments")
    .select("*")
    .eq("provider", "razorpay")
    .eq("provider_order_id", payment.order_id)
    .single();

  if (paymentError || !savedPayment) {
    throw new Error("Matching payment not found.");
  }

  // Find associated PrintHubInk order
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("*")
    .eq("id", savedPayment.order_id)
    .single();

  if (orderError || !order) {
    throw new Error("PrintHubInk order not found.");
  }

  // Validate payment amount and currency
  const expectedAmount = Math.round(Number(order.total) * 100);

  if (Number(payment.amount) !== expectedAmount || order.currency !== "INR") {
    throw new Error("Payment amount mismatch.");
  }

  // Reuse existing secure confirmation function
  const { error } = await supabase.rpc("confirm_print_payment", {
    p_order_id: order.id,
    p_user_id: order.user_id,
    p_provider_order_id: payment.order_id,
    p_transaction_id: payment.id,
    p_amount: Number(payment.amount) / 100,
  });

  if (error) {
    throw error;
  }

  console.log("Payment recovered successfully.");
  console.log("Order ID:", order.id);
  console.log("Payment status: paid");
}

recoverPayment().catch((error) => {
  console.error("Recovery failed:", error.message);
  process.exitCode = 1;
});
