import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { randomUUID } from "node:crypto";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    // 1. Authenticate user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 2. Verify admin role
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

    // 3. Read request data
    const formData = await request.formData();

    const orderId = formData.get("orderId");
    const previousProofId = formData.get("previousProofId");
    const artwork = formData.get("artwork");
    const canvasJson = formData.get("canvasJson");

    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (
      typeof orderId !== "string" ||
      !uuidPattern.test(orderId) ||
      typeof previousProofId !== "string" ||
      !uuidPattern.test(previousProofId)
    ) {
      return NextResponse.json(
        { error: "Invalid order or proof ID" },
        { status: 400 },
      );
    }

    // 4. Validate artwork file
    if (
      !(artwork instanceof File) ||
      artwork.type !== "image/png" ||
      artwork.size === 0 ||
      artwork.size > 10 * 1024 * 1024
    ) {
      return NextResponse.json(
        { error: "Valid PNG artwork under 10 MB is required" },
        { status: 400 },
      );
    }

    const pngBuffer = Buffer.from(await artwork.arrayBuffer());

    const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

    if (!pngBuffer.subarray(0, 8).equals(pngSignature)) {
      return NextResponse.json({ error: "Invalid PNG file" }, { status: 400 });
    }

    // 5. Validate Fabric.js JSON
    if (
      typeof canvasJson !== "string" ||
      Buffer.byteLength(canvasJson, "utf8") > 10 * 1024 * 1024
    ) {
      return NextResponse.json(
        { error: "Invalid canvas data" },
        { status: 400 },
      );
    }

    let artworkData;

    try {
      artworkData = JSON.parse(canvasJson);
    } catch {
      return NextResponse.json(
        { error: "Invalid artwork JSON" },
        { status: 400 },
      );
    }

    if (
      !artworkData ||
      !Array.isArray(artworkData.objects) ||
      artworkData.objects.length === 0
    ) {
      return NextResponse.json(
        { error: "Artwork cannot be empty" },
        { status: 400 },
      );
    }

    // 6. Verify order
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .select("id, status, payment_status")
      .eq("id", orderId)
      .maybeSingle();

    if (orderError || !order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (order.payment_status !== "paid" || order.status !== "artwork") {
      return NextResponse.json(
        { error: "Order is not ready for artwork revision" },
        { status: 409 },
      );
    }

    // 7. Verify latest proof
    const { data: latestProof, error: proofError } = await supabase
      .from("proofs")
      .select("id, version, status")
      .eq("order_id", orderId)
      .order("version", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (
      proofError ||
      !latestProof ||
      latestProof.id !== previousProofId ||
      latestProof.status !== "changes_requested"
    ) {
      return NextResponse.json(
        { error: "Proof revision is not allowed" },
        { status: 409 },
      );
    }

    // 8. Generate unique storage paths
    const revisionId = randomUUID();

    const folderPath = `${orderId}/${revisionId}`;
    const pngPath = `${folderPath}/artwork.png`;
    const jsonPath = `${folderPath}/design.json`;

    const adminClient = createAdminClient();

    const cleanup = async (paths: string[]) => {
      const { error } = await adminClient.storage
        .from("proof-artworks")
        .remove(paths);

      if (error) {
        console.error("Artwork cleanup failed:", error);
      }
    };

    // 9. Upload revised PNG
    const { error: pngError } = await supabase.storage
      .from("proof-artworks")
      .upload(pngPath, pngBuffer, {
        contentType: "image/png",
        upsert: false,
      });

    if (pngError) {
      console.error("PNG upload failed:", pngError);

      return NextResponse.json(
        { error: "Unable to upload revised artwork" },
        { status: 500 },
      );
    }

    // 10. Upload Fabric.js JSON
    const { error: jsonError } = await supabase.storage
      .from("proof-artworks")
      .upload(jsonPath, Buffer.from(canvasJson, "utf8"), {
        contentType: "application/json",
        upsert: false,
      });

    if (jsonError) {
      await cleanup([pngPath]);

      console.error("JSON upload failed:", jsonError);

      return NextResponse.json(
        { error: "Unable to save revised design data" },
        { status: 500 },
      );
    }

    // 11. Create revised proof
    const { data: proofId, error: revisionError } = await supabase.rpc(
      "create_revised_proof",
      {
        p_order_id: orderId,
        p_previous_proof_id: previousProofId,
        p_preview_path: pngPath,
        p_artwork_data: artworkData,
      },
    );

    if (revisionError) {
      console.error("Proof revision failed:", revisionError);

      const knownErrors: Record<string, number> = {
        "Unauthorized access": 403,
        "Order not found": 404,
        "Order payment is pending": 409,
        "Invalid order status": 409,
        "Previous proof not found": 404,
        "Proof version has changed": 409,
        "Proof revision is not allowed": 409,
        "Invalid artwork data": 400,
        "Invalid artwork objects": 400,
        "Artwork cannot be empty": 400,
        "Artwork has not been revised": 409,
        "Invalid artwork storage path": 400,
        "Revised artwork file not found": 409,
        "Artwork path already used": 409,
      };

      // Clean up only confirmed database rejections.
      // Unknown failures may have an uncertain commit result.
      if (knownErrors[revisionError.message]) {
        await cleanup([pngPath, jsonPath]);
      }

      return NextResponse.json(
        {
          error: knownErrors[revisionError.message]
            ? revisionError.message
            : "Unable to generate revised proof",
        },
        {
          status: knownErrors[revisionError.message] || 500,
        },
      );
    }

    // 12. Return success
    return NextResponse.json(
      {
        success: true,
        message: "Revised proof generated successfully",
        proofId,
        version: latestProof.version + 1,
        previewPath: pngPath,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Artwork revision API error:", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
