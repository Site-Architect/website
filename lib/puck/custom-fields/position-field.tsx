"use client";

import type { CustomField } from "@measured/puck";

export type PositionValue = {
  align: "left" | "center" | "right";
  maxWidth: string;
};

const maxWidthOptions = [
  { label: "Geen", value: "none" },
  { label: "320px", value: "320" },
  { label: "480px", value: "480" },
  { label: "640px", value: "640" },
  { label: "768px", value: "768" },
  { label: "960px", value: "960" },
  { label: "1024px", value: "1024" },
  { label: "1280px", value: "1280" },
  { label: "1440px", value: "1440" },
  { label: "100%", value: "full" },
];

export const PositionField: CustomField<PositionValue> = {
  type: "custom",
  render: ({ value, onChange, field }) => {
    const currentValue: PositionValue = value || { align: "left", maxWidth: "none" };

    const handleChange = (key: keyof PositionValue, newValue: string) => {
      onChange({ ...currentValue, [key]: newValue });
    };

    return (
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-gray-700">
          {field.label || "Positie"}
        </label>
        <div className="flex gap-2">
          {/* Alignment buttons */}
          <div className="flex flex-col flex-1">
            <span className="text-xs text-gray-500 mb-1">Uitlijning</span>
            <div className="flex h-8 border border-gray-200 rounded overflow-hidden">
              <button
                type="button"
                onClick={() => handleChange("align", "left")}
                className={`flex-1 text-xs font-medium transition-colors ${
                  currentValue.align === "left" 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                Links
              </button>
              <button
                type="button"
                onClick={() => handleChange("align", "center")}
                className={`flex-1 text-xs font-medium border-x border-gray-200 transition-colors ${
                  currentValue.align === "center" 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                Midden
              </button>
              <button
                type="button"
                onClick={() => handleChange("align", "right")}
                className={`flex-1 text-xs font-medium transition-colors ${
                  currentValue.align === "right" 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                Rechts
              </button>
            </div>
          </div>

          {/* Max width */}
          <div className="flex flex-col">
            <span className="text-xs text-gray-500 mb-1">Max breedte</span>
            <select
              value={currentValue.maxWidth}
              onChange={(e) => handleChange("maxWidth", e.target.value)}
              className="h-8 px-2 text-xs border border-gray-200 rounded bg-white focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {maxWidthOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>
    );
  },
};
