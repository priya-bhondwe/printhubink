import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { calculatePrice } from "@/lib/pricing";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const admin = createAdminClient();

    // Verify logged-in customer
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Please log in to continue." },
        { status: 401 },
      );
    }

    const body = await request.json();

    const { designId, shippingAddress } = body;

    if (typeof designId !== "string" || !shippingAddress) {
      return NextResponse.json(
        { error: "Missing checkout details." },
        { status: 400 },
      );
    }

    // Validate shipping information
    const requiredFields = [
      "fullName",
      "email",
      "phone",
      "address",
      "city",
      "state",
      "pincode",
    ];

    for (const field of requiredFields) {
      if (
        typeof shippingAddress[field] !== "string" ||
        !shippingAddress[field].trim()
      ) {
        return NextResponse.json(
          { error: `Please provide ${field}.` },
          { status: 400 },
        );
      }
    }

    if (!/^[1-9]\d{5}$/.test(shippingAddress.pincode)) {
      return NextResponse.json({ error: "Invalid PIN code." }, { status: 400 });
    }

    // Fetch artwork belonging to this customer
    const { data: design, error: designError } = await admin
      .from("designs")
      .select("*")
      .eq("id", designId)
      .eq("user_id", user.id)
      .single();

    if (designError || !design) {
      console.error("Design lookup failed:", {
        designId,
        userId: user.id,
        error: designError?.message,
        code: designError?.code,
        details: designError?.details,
      });

      return NextResponse.json({ error: "Design not found." }, { status: 404 });
    }

    // Retrieve actual product price from database
    const { data: product, error: productError } = await admin
      .from("products")
      .select("*")
      .eq("id", design.product_id)
      .eq("active", true)
      .single();

    if (productError || !product) {
      return NextResponse.json(
        { error: "Product is unavailable." },
        { status: 404 },
      );
    }

    const config = design.configuration;

    const quantity = Number(config.quantity);
    const width = Number(config.width);
    const height = Number(config.height);
    const material = config.material;
    const basePrice = Number(product.base_price);

    // Validate product configuration
    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 10000 ||
      !Number.isFinite(width) ||
      !Number.isFinite(height) ||
      width <= 0 ||
      height <= 0 ||
      width > 2000 ||
      height > 2000 ||
      !Number.isFinite(basePrice) ||
      basePrice <= 0 ||
      typeof material !== "string"
    ) {
      return NextResponse.json(
        { error: "Invalid product configuration." },
        { status: 400 },
      );
    }

    if (
      !Array.isArray(product.materials) ||
      !product.materials.includes(material)
    ) {
      return NextResponse.json(
        { error: "Invalid product material." },
        { status: 400 },
      );
    }

    // Recalculate price securely on the server
    const pricing = calculatePrice({
      basePrice,
      quantity,
      width,
      height,
      material,
    });

    if (!Number.isFinite(pricing.total) || pricing.total <= 0) {
      return NextResponse.json(
        { error: "Invalid order amount." },
        { status: 400 },
      );
    }

    const verifiedConfiguration = {
      ...config,
      productId: product.id,
      productName: product.name,
      quantity,
      width,
      height,
      material,
      pricing,
    };

    // Create order, order item and history atomically
    const { data: orderId, error: orderError } = await admin.rpc(
      "create_print_order",
      {
        p_user_id: user.id,
        p_product_id: product.id,
        p_design_id: design.id,
        p_configuration: verifiedConfiguration,
        p_artwork_snapshot: {
          design_data: design.design_data,
          preview_url: design.preview_url,
        },
        p_quantity: quantity,
        p_unit_price: pricing.unitPrice,
        p_subtotal: pricing.subtotal,
        p_discount: pricing.discount,
        p_total: pricing.total,
        p_shipping_address: {
          fullName: shippingAddress.fullName.trim(),
          email: shippingAddress.email.trim(),
          phone: shippingAddress.phone.trim(),
          address: shippingAddress.address.trim(),
          city: shippingAddress.city.trim(),
          state: shippingAddress.state.trim(),
          pincode: shippingAddress.pincode.trim(),
          country: "India",
        },
      },
    );

    if (orderError) {
      console.error("Order creation:", orderError);

      return NextResponse.json(
        { error: "Unable to create order." },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      orderId,
      pricing,
    });
  } catch (error) {
    console.error("Checkout error:", error);

    return NextResponse.json(
      { error: "Unable to process checkout." },
      { status: 500 },
    );
  }
}
