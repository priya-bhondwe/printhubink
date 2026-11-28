import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Proof } from "@/types/order";

export async function getProofPreviewUrl(
  supabase: Awaited<ReturnType<typeof createClient>>,
  proof: Proof,
  customerId: string,
  orderId: string,
): Promise<string | null> {
  if (!proof.preview_url) {
    return null;
  }

  const bucket = proof.storage_bucket || "artworks";

  // Validate original artwork path
  if (bucket === "artworks") {
    if (!proof.preview_url.startsWith(`${customerId}/`)) {
      return null;
    }
  }

  // Validate revised artwork path
  else if (bucket === "proof-artworks") {
    if (!proof.preview_url.startsWith(`${orderId}/`)) {
      return null;
    }
  } else {
    return null;
  }

  // Generate private signed URL
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(proof.preview_url, 600);

  if (error) {
    console.error("Proof preview error:", error);
    return null;
  }

  return data?.signedUrl || null;
}
