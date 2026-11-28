import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 },
      );
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profileError || profile?.role !== "admin") {
      return NextResponse.json(
        { error: "Admin access required" },
        { status: 403 },
      );
    }

    const body = await request.json().catch(() => null);

    const orderId = body?.orderId;
    const newStatus = body?.newStatus;

    const allowedStatuses = ["artwork", "production", "completed"];

    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (
      typeof orderId !== "string" ||
      !uuidPattern.test(orderId) ||
      !allowedStatuses.includes(newStatus)
    ) {
      return NextResponse.json(
        { error: "Invalid order ID or status" },
        { status: 400 },
      );
    }

    const admin = createSupabaseClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SECRET_KEY!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      },
    );

    const { error } = await admin.rpc("update_print_order_status", {
      p_order_id: orderId,
      p_admin_id: user.id,
      p_new_status: newStatus,
    });

    if (error) {
      console.error("Order status update failed:", error);

      const allowedErrors = [
        "Order not found",
        "Order payment is not confirmed",
        "Invalid order status transition",
        "Latest proof must be approved",
        "Production files are not available",
        "Unauthorized administrator",
      ];

      const knownError = allowedErrors.includes(error.message);

      return NextResponse.json(
        {
          error: knownError ? error.message : "Unable to update order status",
        },
        { status: knownError ? 409 : 500 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Order status updated successfully",
    });
  } catch (error) {
    console.error("Admin status API error:", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
