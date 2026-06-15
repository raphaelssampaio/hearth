"use client";

import { useState } from "react";
import { IconCheck } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

export const PRESET_COLORS = [
  { hex: "#FAC775", label: "Bíblia" },
  { hex: "#85B7EB", label: "Inglês" },
  { hex: "#7EC87E", label: "Matemática" },
  { hex: "#F0997B", label: "Ciências" },
  { hex: "#E48BB5", label: "História" },
  { hex: "#C4C0B5", label: "Português" },
  { hex: "#9B93E8", label: "Programação" },
  { hex: "#5DCAA5", label: "Judô" },
  { hex: "#E87070", label: "APs" },
];

interface ColorSwatchPickerProps {
  value: string;
  onChange: (color: string) => void;
  name?: string;
}

export function ColorSwatchPicker({
  value,
  onChange,
  name = "color",
}: ColorSwatchPickerProps) {
  const isCustom = !PRESET_COLORS.some((c) => c.hex === value);

  return (
    <div>
      <input type="hidden" name={name} value={value} />
      <div className="flex flex-wrap gap-2 items-center">
        {PRESET_COLORS.map((c) => {
          const selected = value === c.hex;
          return (
            <button
              key={c.hex}
              type="button"
              title={c.label}
              onClick={() => onChange(c.hex)}
              className={cn(
                "w-6 h-6 rounded-full transition-all duration-150 flex items-center justify-center",
                selected
                  ? "ring-2 ring-offset-1 ring-stone-400 scale-110"
                  : "hover:scale-110",
              )}
              style={{ backgroundColor: c.hex }}
            >
              {selected && <IconCheck size={12} className="text-white drop-shadow" />}
            </button>
          );
        })}

        {/* Custom color input */}
        <label
          className={cn(
            "w-6 h-6 rounded-full cursor-pointer flex items-center justify-center overflow-hidden border-2",
            isCustom
              ? "ring-2 ring-offset-1 ring-stone-400 scale-110"
              : "border-stone-200 dark:border-stone-700 hover:scale-110",
            "transition-all duration-150",
          )}
          title="Cor personalizada"
          style={isCustom ? { backgroundColor: value } : {}}
        >
          {!isCustom && (
            <span className="text-[9px] font-bold text-stone-400 leading-none select-none">
              +
            </span>
          )}
          <input
            type="color"
            value={isCustom ? value : "#000000"}
            onChange={(e) => onChange(e.target.value)}
            className="absolute opacity-0 w-px h-px"
          />
        </label>
      </div>
    </div>
  );
}
