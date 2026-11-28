import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify admin role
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

    // Validate request
    const body = await request.json().catch(() => null);
    const orderId = body?.orderId;

    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (typeof orderId !== "string" || !uuidPattern.test(orderId)) {
      return NextResponse.json(
        { error: "Valid order ID is required" },
        { status: 400 },
      );
    }

    // Execute proof generation function
    const { data: proofId, error } = await supabase.rpc("create_order_proof", {
      p_order_id: orderId,
    });

    if (error) {
      console.error("Proof creation failed:", error);

      const knownErrors: Record<string, number> = {
        "Unauthorized access": 403,
        "Order not found": 404,
        "Order payment is pending": 409,
        "Invalid order status": 409,
        "Existing proof must be reviewed first": 409,
        "Expected one order item": 409,
        "Artwork preview not found": 409,
      };

      return NextResponse.json(
        {
          error: knownErrors[error.message]
            ? error.message
            : "Unable to generate proof",
        },
        {
          status: knownErrors[error.message] || 500,
        },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Print proof generated successfully",
        proofId,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Proof API error:", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
