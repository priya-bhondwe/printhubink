import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    // 1. Verify authentication
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 2. Read request body
    const body = await request.json().catch(() => null);

    const proofId = body?.proofId;
    const action = body?.action;
    const feedback = body?.feedback;

    // 3. Validate proof ID
    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (typeof proofId !== "string" || !uuidPattern.test(proofId)) {
      return NextResponse.json(
        { error: "Valid proof ID is required" },
        { status: 400 },
      );
    }

    // 4. Validate action
    if (action !== "approved" && action !== "changes_requested") {
      return NextResponse.json(
        { error: "Invalid proof action" },
        { status: 400 },
      );
    }

    // 5. Validate feedback
    if (feedback != null && typeof feedback !== "string") {
      return NextResponse.json({ error: "Invalid feedback" }, { status: 400 });
    }

    const cleanFeedback = typeof feedback === "string" ? feedback.trim() : "";

    if (cleanFeedback.length > 2000) {
      return NextResponse.json(
        { error: "Feedback is too long" },
        { status: 400 },
      );
    }

    if (action === "changes_requested" && !cleanFeedback) {
      return NextResponse.json(
        { error: "Please provide your feedback" },
        { status: 400 },
      );
    }

    // 6. Execute database function
    const { data, error } = await supabase.rpc("review_order_proof", {
      p_proof_id: proofId,
      p_action: action,
      p_feedback: cleanFeedback || null,
    });

    if (error) {
      console.error("Proof review failed:", error);

      const knownErrors: Record<string, number> = {
        "Unauthorized access": 403,
        "Proof not found": 404,
        "Order not found": 404,
        "Invalid proof action": 400,
        "Invalid order status": 409,
        "Order payment is pending": 409,
        "Only latest proof can be reviewed": 409,
        "Proof has already been reviewed": 409,
        "Feedback is required": 400,
        "Feedback is too long": 400,
      };

      return NextResponse.json(
        {
          error: knownErrors[error.message]
            ? error.message
            : "Unable to review proof",
        },
        {
          status: knownErrors[error.message] || 500,
        },
      );
    }

    // 7. Return success response
    return NextResponse.json(
      {
        success: true,
        proofId: data,
        status: action,
        message:
          action === "approved"
            ? "Print proof approved successfully"
            : "Artwork changes requested successfully",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Proof review API error:", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
