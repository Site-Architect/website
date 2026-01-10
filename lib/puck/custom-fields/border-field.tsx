"use client";

import { useState } from "react";
import type { CustomField } from "@measured/puck";

export type BorderValue = {
  top: string;
  right: string;
  bottom: string;
  left: string;
  color: string;
  radius: string;
};

const borderWidthOptions = [
  { label: "0", value: "0" },
  { label: "1", value: "1" },
  { label: "2", value: "2" },
  { label: "4", value: "4" },
  { label: "8", value: "8" },
];

const borderRadiusOptions = [
  { label: "Geen", value: "none" },
  { label: "SM", value: "sm" },
  { label: "MD", value: "md" },
  { label: "LG", value: "lg" },
  { label: "XL", value: "xl" },
  { label: "2XL", value: "2xl" },
  { label: "Rond", value: "full" },
];

const presetColors = [
  "#000000", "#ffffff", "#e5e7eb", "#d1d5db", "#9ca3af",
  "#ef4444", "#f97316", "#22c55e", "#3b82f6", "#8b5cf6",
];

export const BorderField: CustomField<BorderValue> = {
  type: "custom",
  render: ({ value, onChange, field }) => {
    const [showColors, setShowColors] = useState(false);
    const currentValue: BorderValue = value || { 
      top: "0", right: "0", bottom: "0", left: "0", 
      color: "#e5e7eb", radius: "none" 
    };

    const handleChange = (key: keyof BorderValue, newValue: string) => {
      onChange({ ...currentValue, [key]: newValue });
    };

    return (
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-gray-700">
          {field.label || "Rand"}
        </label>
        
        {/* Border widths per side */}
        <div className="grid grid-cols-4 gap-1">
          <div className="flex flex-col">
            <span className="text-xs text-gray-500 mb-1">Boven</span>
            <select
              value={currentValue.top}
              onChange={(e) => handleChange("top", e.target.value)}
              className="h-8 px-1 text-xs border border-gray-200 rounded bg-white focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {borderWidthOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}px</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-gray-500 mb-1">Rechts</span>
            <select
              value={currentValue.right}
              onChange={(e) => handleChange("right", e.target.value)}
              className="h-8 px-1 text-xs border border-gray-200 rounded bg-white focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {borderWidthOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}px</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-gray-500 mb-1">Onder</span>
            <select
              value={currentValue.bottom}
              onChange={(e) => handleChange("bottom", e.target.value)}
              className="h-8 px-1 text-xs border border-gray-200 rounded bg-white focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {borderWidthOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}px</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-gray-500 mb-1">Links</span>
            <select
              value={currentValue.left}
              onChange={(e) => handleChange("left", e.target.value)}
              className="h-8 px-1 text-xs border border-gray-200 rounded bg-white focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {borderWidthOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}px</option>
              ))}
            </select>
          </div>
        </div>

        {/* Color + Radius row */}
        <div className="flex gap-2 items-end">
          <div className="flex flex-col flex-1">
            <span className="text-xs text-gray-500 mb-1">Kleur</span>
            <div className="flex items-center gap-1">
              <input
                type="color"
                value={currentValue.color?.startsWith("#") ? currentValue.color : "#e5e7eb"}
                onChange={(e) => handleChange("color", e.target.value)}
                className="w-8 h-8 rounded border border-gray-200 cursor-pointer p-0 overflow-hidden"
              />
              <input
                type="text"
                value={currentValue.color || "#e5e7eb"}
                onChange={(e) => handleChange("color", e.target.value)}
                className="flex-1 h-8 px-2 text-xs border border-gray-200 rounded bg-white focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="#e5e7eb"
              />
              <button
                type="button"
                onClick={() => setShowColors(!showColors)}
                className="h-8 px-2 text-xs border border-gray-200 rounded hover:bg-gray-50 bg-white"
              >
                {showColors ? "▲" : "▼"}
              </button>
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-gray-500 mb-1">Hoeken</span>
            <select
              value={currentValue.radius}
              onChange={(e) => handleChange("radius", e.target.value)}
              className="h-8 px-2 text-xs border border-gray-200 rounded bg-white focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {borderRadiusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Preset colors */}
        {showColors && (
          <div className="flex flex-wrap gap-1 p-2 bg-gray-50 rounded border border-gray-200">
            {presetColors.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => handleChange("color", color)}
                className="w-6 h-6 rounded border border-gray-300 hover:scale-110 transition-transform"
                style={{ backgroundColor: color }}
                title={color}
              />
            ))}
          </div>
        )}
      </div>
    );
  },
};
