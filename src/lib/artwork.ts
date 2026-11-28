import { createClient } from "@/lib/supabase/client";
import type { ProductConfiguration } from "@/types/design";

interface UploadArtworkInput {
  pngDataUrl: string;
  canvasJson: string;
  configuration: ProductConfiguration;
}

export async function uploadArtwork({
  pngDataUrl,
  canvasJson,
  configuration,
}: UploadArtworkInput) {
  const supabase = createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Please log in to save your artwork.");
  }

  const designId = crypto.randomUUID();

  const folder = `${user.id}/${designId}`;

  const pngPath = `${folder}/artwork.png`;
  const jsonPath = `${folder}/design.json`;

  const designData = JSON.parse(canvasJson);

  const pngResponse = await fetch(pngDataUrl);
  const pngBlob = await pngResponse.blob();

  const jsonBlob = new Blob([canvasJson], {
    type: "application/json",
  });

  const uploadedPaths: string[] = [];

  try {
    // Upload artwork PNG
    const { error: pngError } = await supabase.storage
      .from("artworks")
      .upload(pngPath, pngBlob, {
        contentType: "image/png",
        upsert: false,
      });

    if (pngError) {
      throw new Error(pngError.message);
    }

    uploadedPaths.push(pngPath);

    // Upload editable JSON
    const { error: jsonError } = await supabase.storage
      .from("artworks")
      .upload(jsonPath, jsonBlob, {
        contentType: "application/json",
        upsert: false,
      });

    if (jsonError) {
      throw new Error(jsonError.message);
    }

    uploadedPaths.push(jsonPath);

    // Save design record in database
    const { error: designError } = await supabase.from("designs").insert({
      id: designId,
      user_id: user.id,
      product_id: configuration.productId,
      name: `${configuration.productName} Design`,
      design_data: designData,
      configuration: configuration,
      preview_url: pngPath,
    });

    if (designError) {
      throw new Error(designError.message);
    }

    return {
      designId,
      userId: user.id,
      pngPath,
      jsonPath,
    };
  } catch (error) {
    // Remove uploaded files if saving fails
    if (uploadedPaths.length > 0) {
      await supabase.storage.from("artworks").remove(uploadedPaths);
    }

    throw error;
  }
}
