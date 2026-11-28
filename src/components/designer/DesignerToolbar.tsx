"use client";

import { useRef } from "react";
import {
  Type,
  ImagePlus,
  Square,
  Circle,
  Trash2,
  Undo2,
  Redo2,
  Download,
  Save,
} from "lucide-react";

interface ToolbarProps {
  onAddText: () => void;
  onAddRectangle: () => void;
  onAddCircle: () => void;
  onUpload: (file: File) => void;
  onDelete: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onExport: () => void;
  onSave: () => void;
}

export default function DesignerToolbar(props: ToolbarProps) {
  const fileInput = useRef<HTMLInputElement>(null);

  const tools = [
    {
      label: "Text",
      icon: Type,
      action: props.onAddText,
    },
    {
      label: "Upload",
      icon: ImagePlus,
      action: () => fileInput.current?.click(),
    },
    {
      label: "Rectangle",
      icon: Square,
      action: props.onAddRectangle,
    },
    {
      label: "Circle",
      icon: Circle,
      action: props.onAddCircle,
    },
    {
      label: "Delete",
      icon: Trash2,
      action: props.onDelete,
    },
    {
      label: "Undo",
      icon: Undo2,
      action: props.onUndo,
    },
    {
      label: "Redo",
      icon: Redo2,
      action: props.onRedo,
    },
    {
      label: "Save",
      icon: Save,
      action: props.onSave,
    },
    {
      label: "Export",
      icon: Download,
      action: props.onExport,
    },
  ];

  return (
    <aside className="bg-white border rounded-xl p-3 flex flex-wrap lg:flex-col gap-2">
      {tools.map(({ label, icon: Icon, action }) => (
        <button
          key={label}
          type="button"
          onClick={action}
          className="flex flex-col items-center justify-center gap-1 p-3 rounded-lg hover:bg-[#e5ece2] text-[#285943]"
        >
          <Icon size={22} />
          <span className="text-xs">{label}</span>
        </button>
      ))}

      <input
        ref={fileInput}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];

          if (file) props.onUpload(file);

          event.target.value = "";
        }}
      />
    </aside>
  );
}
