"use client";

import { useState } from "react";
import type { ChangeEvent, CSSProperties } from "react";
import type { CustomField } from "@measured/puck";

export const ColorField: CustomField<string | undefined> = {
  type: "custom",
  render: ({ value, onChange, field }) => {
    const [isOpen, setIsOpen] = useState(false);
    
    // Ensure value is always a valid color string
    const currentValue = value && value.trim() !== "" ? value : "#000000";
    const isTransparent = currentValue === "transparent";

    const transparentSwatchStyle: CSSProperties = {
      background:
        "linear-gradient(45deg, #ccc 25%, transparent 25%), linear-gradient(-45deg, #ccc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ccc 75%), linear-gradient(-45deg, transparent 75%, #ccc 75%)",
      backgroundSize: "8px 8px",
      backgroundPosition: "0 0, 0 4px, 4px -4px, -4px 0px",
    };

    const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value;
      onChange(newValue || "#000000");
    };

    const handleColorPickerChange = (e: ChangeEvent<HTMLInputElement>) => {
      onChange(e.target.value);
    };

    // Preset colors for quick selection
    const presetColors = [
      "#000000", "#ffffff", "#f3f4f6", "#e5e7eb", "#d1d5db",
      "#ef4444", "#f97316", "#eab308", "#22c55e", "#14b8a6",
      "#3b82f6", "#6366f1", "#8b5cf6", "#ec4899", "#f43f5e",
    ];

    return (
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-gray-700">
          {field.label || "Kleur"}
        </label>
        
        <div className="flex items-center gap-2">
          {/* Native color picker */}
          <div className="relative">
            <input
              type="color"
              value={currentValue.startsWith("#") ? currentValue : "#000000"}
              onChange={handleColorPickerChange}
              className="w-10 h-10 rounded-md border-2 border-gray-200 cursor-pointer p-0 overflow-hidden"
              style={isTransparent ? transparentSwatchStyle : { backgroundColor: currentValue }}
            />
          </div>

          {/* Transparent quick option (always visible) */}
          <button
            type="button"
            onClick={() => onChange("transparent")}
            className="w-10 h-10 rounded-md border-2 border-gray-200 hover:scale-[1.02] transition-transform"
            style={transparentSwatchStyle}
            title="Transparant"
            aria-label="Transparant"
          />
          
          {/* Text input */}
          <input
            type="text"
            value={currentValue}
            onChange={handleInputChange}
            placeholder="#000000"
            className="flex-1 h-10 px-3 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
          />
          
          {/* Toggle presets */}
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="h-10 px-3 text-sm border border-gray-200 rounded-md hover:bg-gray-50 transition-colors bg-white"
          >
            {isOpen ? "▲" : "▼"}
          </button>
        </div>

        {/* Preset colors */}
        {isOpen && (
          <div className="flex flex-wrap gap-1 p-2 bg-gray-50 rounded-md border border-gray-200">
            {presetColors.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => onChange(color)}
                className="w-6 h-6 rounded border border-gray-300 hover:scale-110 transition-transform"
                style={{ backgroundColor: color }}
                title={color}
              />
            ))}
            <button
              type="button"
              onClick={() => onChange("transparent")}
              className="w-6 h-6 rounded border border-gray-300 hover:scale-110 transition-transform text-xs"
              style={transparentSwatchStyle}
              title="transparent"
            />
          </div>
        )}
      </div>
    );
  },
};
