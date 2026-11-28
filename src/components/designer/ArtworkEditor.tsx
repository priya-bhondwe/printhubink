"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, Rect, Circle, IText, FabricImage } from "fabric";
import { uploadArtwork } from "@/lib/artwork";
import { useRouter } from "next/navigation";
import DesignerToolbar from "./DesignerToolbar";
import type { ProductConfiguration } from "@/types/design";

interface Props {
  configuration: ProductConfiguration;
  mode?: "customer" | "admin";
  initialArtwork?: string;
  orderId?: string;
  previousProofId?: string;
  nextProofVersion?: number;
}

export default function ArtworkEditor({
  configuration,
  mode = "customer",
  initialArtwork,
  orderId,
  previousProofId,
  nextProofVersion,
}: Props) {
  const canvasElement = useRef<HTMLCanvasElement>(null);
  const fabricRef = useRef<Canvas | null>(null);
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const history = useRef<string[]>([]);
  const historyIndex = useRef(-1);
  const restoring = useRef(false);

  const [color, setColor] = useState("#285943");
  const [fontSize, setFontSize] = useState(32);
  const [message, setMessage] = useState("");
  const [ready, setReady] = useState(false);

  const saveHistory = () => {
    const canvas = fabricRef.current;

    if (!canvas || restoring.current) return;

    const snapshot = JSON.stringify(canvas.toJSON());

    if (history.current[historyIndex.current] === snapshot) {
      return;
    }

    history.current = history.current.slice(0, historyIndex.current + 1);

    history.current.push(snapshot);
    historyIndex.current = history.current.length - 1;
  };

  useEffect(() => {
    if (!canvasElement.current) return;

    const longestSide = 440;

    const scale =
      longestSide / Math.max(configuration.width, configuration.height);

    const canvas = new Canvas(canvasElement.current, {
      width: Math.round(configuration.width * scale),
      height: Math.round(configuration.height * scale),
      backgroundColor: "#ffffff",
      preserveObjectStacking: true,
      selection: true,
    });

    fabricRef.current = canvas;

    let cancelled = false;

    history.current = [];
    historyIndex.current = -1;

    const initialize = async () => {
      restoring.current = true;

      try {
        const saved =
          mode === "admin"
            ? initialArtwork
            : localStorage.getItem(
                `printforge_design_${configuration.productId}_${configuration.width}_${configuration.height}`,
              );

        if (saved) {
          await canvas.loadFromJSON(JSON.parse(saved));
        } else if (mode === "admin") {
          throw new Error("Previous proof artwork is unavailable.");
        }
      } catch {
        if (!cancelled) {
          setMessage("Previous design could not be restored.");
        }
      } finally {
        if (!cancelled) {
          restoring.current = false;

          canvas.requestRenderAll();

          saveHistory();

          canvas.on("object:added", saveHistory);
          canvas.on("object:modified", saveHistory);
          canvas.on("object:removed", saveHistory);
          canvas.on("text:changed", saveHistory);

          setReady(true);
        }
      }
    };

    void initialize();

    return () => {
      cancelled = true;
      fabricRef.current = null;
      void canvas.dispose();
    };
  }, [
    configuration.productId,
    configuration.width,
    configuration.height,
    mode,
    initialArtwork,
  ]);

  const addText = () => {
    const canvas = fabricRef.current;

    if (!canvas || !ready) return;

    const text = new IText("Your Text", {
      left: 20,
      top: 20,
      fontSize,
      fontFamily: "Arial",
      fill: color,
    });

    canvas.add(text);
    canvas.setActiveObject(text);
    canvas.requestRenderAll();
  };

  const addRectangle = () => {
    const canvas = fabricRef.current;

    if (!canvas || !ready) return;

    const rectangle = new Rect({
      left: 20,
      top: 20,
      width: 100,
      height: 70,
      fill: color,
      rx: 4,
      ry: 4,
    });

    canvas.add(rectangle);
    canvas.setActiveObject(rectangle);
    canvas.requestRenderAll();
  };

  const addCircle = () => {
    const canvas = fabricRef.current;

    if (!canvas || !ready) return;

    const circle = new Circle({
      left: 20,
      top: 20,
      radius: 45,
      fill: color,
    });

    canvas.add(circle);
    canvas.setActiveObject(circle);
    canvas.requestRenderAll();
  };

  const uploadImage = async (file: File) => {
    const canvas = fabricRef.current;

    if (!canvas || !ready) return;

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image must be smaller than 5 MB.");
      return;
    }

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setMessage("Unsupported image format.");
      return;
    }

    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => resolve(String(reader.result));

        reader.onerror = reject;

        reader.readAsDataURL(file);
      });

      const image = await FabricImage.fromURL(dataUrl);

      if (fabricRef.current !== canvas) return;

      const scale = Math.min(
        1,
        (canvas.getWidth() * 0.8) / image.width,
        (canvas.getHeight() * 0.8) / image.height,
      );

      image.scale(scale);

      image.set({
        left: 20,
        top: 20,
      });

      canvas.add(image);
      canvas.setActiveObject(image);
      canvas.requestRenderAll();

      setMessage("Image uploaded.");
    } catch {
      setMessage("Unable to upload image.");
    }
  };

  const deleteSelected = () => {
    const canvas = fabricRef.current;

    if (!canvas || !ready) return;

    const objects = canvas.getActiveObjects();

    canvas.discardActiveObject();

    objects.forEach((object) => canvas.remove(object));

    canvas.requestRenderAll();
  };

  const restoreHistory = async (index: number) => {
    const canvas = fabricRef.current;

    if (!canvas || !ready || restoring.current) return;

    if (index < 0 || index >= history.current.length) {
      return;
    }

    restoring.current = true;

    try {
      await canvas.loadFromJSON(JSON.parse(history.current[index]));

      historyIndex.current = index;

      canvas.requestRenderAll();
    } catch {
      setMessage("Unable to restore design.");
    } finally {
      restoring.current = false;
    }
  };

  const undo = () => {
    void restoreHistory(historyIndex.current - 1);
  };

  const redo = () => {
    void restoreHistory(historyIndex.current + 1);
  };

  const changeColor = (value: string) => {
    setColor(value);

    const canvas = fabricRef.current;

    if (!canvas || !ready) return;

    canvas.getActiveObjects().forEach((object) => {
      object.set("fill", value);
    });

    canvas.requestRenderAll();

    saveHistory();
  };

  const changeFontSize = (value: number) => {
    setFontSize(value);

    const canvas = fabricRef.current;

    if (!canvas || !ready) return;

    canvas.getActiveObjects().forEach((object) => {
      if (object instanceof IText) {
        object.set("fontSize", value);
        object.setCoords();
      }
    });

    canvas.requestRenderAll();

    saveHistory();
  };

  const toggleBold = () => {
    const canvas = fabricRef.current;

    if (!canvas || !ready) return;

    canvas.getActiveObjects().forEach((object) => {
      if (object instanceof IText) {
        const isBold =
          object.fontWeight === "bold" || Number(object.fontWeight) >= 700;

        object.set("fontWeight", isBold ? "normal" : "bold");

        object.setCoords();
      }
    });

    canvas.requestRenderAll();
    saveHistory();
  };

  const makeUppercase = () => {
    const canvas = fabricRef.current;

    if (!canvas || !ready) return;

    canvas.getActiveObjects().forEach((object) => {
      if (object instanceof IText) {
        object.set("text", object.text.toUpperCase());
        object.setCoords();
      }
    });

    canvas.requestRenderAll();
    saveHistory();
  };

  const saveDesign = () => {
    if (mode === "admin") {
      setMessage("Use Generate Proof to save revised artwork.");
      return;
    }
    const canvas = fabricRef.current;

    if (!canvas || !ready) return;

    try {
      localStorage.setItem(
        `printforge_design_${configuration.productId}_${configuration.width}_${configuration.height}`,
        JSON.stringify(canvas.toJSON()),
      );

      setMessage("Design saved successfully on this device.");
    } catch {
      setMessage("Unable to save. Browser storage may be full.");
    }
  };

  const exportDesign = () => {
    const canvas = fabricRef.current;

    if (!canvas || !ready) return;

    canvas.discardActiveObject();
    canvas.requestRenderAll();

    const dataUrl = canvas.toDataURL({
      format: "png",
      multiplier: 2,
    });

    const link = document.createElement("a");

    link.href = dataUrl;
    link.download = `${configuration.slug}-artwork.png`;

    link.click();

    setMessage("Artwork exported.");
  };

  const saveArtworkToCloud = async () => {
    const canvas = fabricRef.current;

    if (!canvas || !ready || saving) return;

    if (canvas.getObjects().length === 0) {
      setMessage("Please create artwork before continuing.");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      canvas.discardActiveObject();
      canvas.requestRenderAll();

      const canvasJson = JSON.stringify(canvas.toJSON());

      const pngDataUrl = canvas.toDataURL({
        format: "png",
        multiplier: 2,
      });

      const artwork = await uploadArtwork({
        pngDataUrl,
        canvasJson,
        configuration,
      });

      sessionStorage.setItem("printforge_artwork", JSON.stringify(artwork));

      setMessage("Artwork saved successfully.");

      router.push("/checkout");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to save artwork.",
      );
    } finally {
      setSaving(false);
    }
  };

  const submitRevisedProof = async () => {
    const canvas = fabricRef.current;

    if (!canvas || !ready || saving) return;

    if (!orderId || !previousProofId) {
      setMessage("Missing order or proof information.");
      return;
    }

    if (canvas.getObjects().length === 0) {
      setMessage("Artwork cannot be empty.");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      canvas.discardActiveObject();
      canvas.requestRenderAll();

      const canvasJson = JSON.stringify(canvas.toJSON());

      const pngDataUrl = canvas.toDataURL({
        format: "png",
        multiplier: 2,
      });

      const pngBlob = await fetch(pngDataUrl).then((response) =>
        response.blob(),
      );

      const formData = new FormData();

      formData.append("orderId", orderId);
      formData.append("previousProofId", previousProofId);
      formData.append("canvasJson", canvasJson);
      formData.append("artwork", pngBlob, "artwork.png");

      const response = await fetch("/api/admin/proofs/revise", {
        method: "POST",
        body: formData,
      });

      const contentType = response.headers.get("content-type");

      if (!contentType?.includes("application/json")) {
        throw new Error(`API returned HTTP ${response.status}`);
      }

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to generate revised proof.");
      }

      setMessage("Revised proof generated successfully.");

      router.push(`/admin/orders/${orderId}`);
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to submit revised artwork.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Artwork Studio</h2>

          <p className="text-sm text-gray-500">
            Customize your {configuration.productName}
          </p>
        </div>

        <button
          onClick={saveDesign}
          disabled={!ready}
          className="bg-[#285943] text-white px-5 py-3 rounded-lg disabled:opacity-50"
        >
          Save design
        </button>
      </div>

      <div className="grid lg:grid-cols-[90px_minmax(0,1fr)_250px] gap-4">
        <DesignerToolbar
          onAddText={addText}
          onAddRectangle={addRectangle}
          onAddCircle={addCircle}
          onUpload={uploadImage}
          onDelete={deleteSelected}
          onUndo={undo}
          onRedo={redo}
          onExport={exportDesign}
          onSave={saveDesign}
        />

        <section className="bg-[#e1e5e0] rounded-xl p-6 min-h-[520px] flex flex-col justify-center items-center overflow-auto">
          {!ready && <p className="mb-4">Loading editor...</p>}

          <div className="relative shadow-xl shrink-0">
            <canvas ref={canvasElement} />

            <div
              aria-hidden="true"
              className="absolute inset-[6px] border border-dashed border-red-400 pointer-events-none"
            />

            <div
              aria-hidden="true"
              className="absolute inset-[14px] border border-dashed border-green-500 pointer-events-none"
            />
          </div>

          <p className="text-xs text-gray-600 mt-6">
            {configuration.width} × {configuration.height} mm
          </p>

          <p className="text-xs text-gray-500 mt-2">
            Double-click text to edit. Drag handles to resize or rotate objects.
          </p>
        </section>

        <aside className="bg-white border rounded-xl p-5 space-y-5">
          <h3 className="font-semibold text-lg">Properties</h3>

          <div>
            <label htmlFor="fill-color" className="text-sm font-medium">
              Fill color
            </label>

            <input
              id="fill-color"
              type="color"
              value={color}
              onChange={(e) => changeColor(e.target.value)}
              className="w-full h-10 mt-2 cursor-pointer"
            />
          </div>

          <div>
            <label htmlFor="font-size" className="text-sm font-medium">
              Font size
            </label>

            <input
              id="font-size"
              type="number"
              min={8}
              max={150}
              value={fontSize}
              onChange={(e) => {
                const value = Number(e.target.value);

                if (value >= 8 && value <= 150) {
                  changeFontSize(value);
                }
              }}
              className="w-full border rounded-lg p-3 mt-2"
            />
            <div className="space-y-2">
              <p className="text-sm font-medium">Text formatting</p>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={toggleBold}
                  disabled={!ready}
                  className="border rounded-lg p-3 font-bold hover:bg-gray-100 disabled:opacity-50"
                >
                  Bold
                </button>

                <button
                  type="button"
                  onClick={makeUppercase}
                  disabled={!ready}
                  className="border rounded-lg p-3 hover:bg-gray-100 disabled:opacity-50"
                >
                  AA
                </button>
              </div>
            </div>
          </div>

          <hr />

          <h3 className="font-semibold">Product details</h3>

          <div className="text-sm space-y-3">
            <p>{configuration.productName}</p>

            <p>Material: {configuration.material}</p>

            <p>
              Size: {configuration.width} × {configuration.height} mm
            </p>

            <p>Quantity: {configuration.quantity}</p>
          </div>

          <hr />

          <p className="text-sm text-gray-500">Estimated total</p>

          <p className="text-3xl font-bold text-[#285943]">
            ₹{configuration.pricing.total.toFixed(2)}
          </p>

          <button
            onClick={exportDesign}
            disabled={!ready}
            className="w-full border border-[#285943] text-[#285943] py-3 rounded-lg disabled:opacity-50"
          >
            Export PNG
          </button>
          <button
            type="button"
            onClick={mode === "admin" ? submitRevisedProof : saveArtworkToCloud}
            disabled={!ready || saving}
            className="w-full bg-[#285943] hover:bg-[#1d4231] text-white py-3 rounded-lg disabled:opacity-50"
          >
            {saving
              ? "Saving artwork..."
              : mode === "admin"
                ? `Generate Proof V${nextProofVersion}`
                : "Continue to Checkout"}
          </button>
        </aside>
      </div>

      {message && (
        <p role="status" className="bg-white border rounded-lg p-4 text-sm">
          {message}
        </p>
      )}
    </div>
  );
}
