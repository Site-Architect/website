"use client";

import type { CustomField } from "@measured/puck";

export type SpacingValue = {
  top: string;
  right: string;
  bottom: string;
  left: string;
};

const spacingOptions = [
  { label: "0", value: "0" },
  { label: "4", value: "1" },
  { label: "8", value: "2" },
  { label: "12", value: "3" },
  { label: "16", value: "4" },
  { label: "20", value: "5" },
  { label: "24", value: "6" },
  { label: "32", value: "8" },
  { label: "40", value: "10" },
  { label: "48", value: "12" },
  { label: "64", value: "16" },
  { label: "80", value: "20" },
  { label: "96", value: "24" },
];

export const SpacingField: CustomField<SpacingValue> = {
  type: "custom",
  render: ({ value, onChange, field }) => {
    const currentValue: SpacingValue = value || { top: "0", right: "0", bottom: "0", left: "0" };

    const handleChange = (side: keyof SpacingValue, newValue: string) => {
      onChange({ ...currentValue, [side]: newValue });
    };

    return (
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-gray-700">
          {field.label || "Spacing"}
        </label>
        <div className="grid grid-cols-4 gap-1">
          <div className="flex flex-col">
            <span className="text-xs text-gray-500 mb-1">Boven</span>
            <select
              value={currentValue.top}
              onChange={(e) => handleChange("top", e.target.value)}
              className="h-8 px-1 text-xs border border-gray-200 rounded bg-white focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {spacingOptions.map((opt) => (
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
              {spacingOptions.map((opt) => (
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
              {spacingOptions.map((opt) => (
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
              {spacingOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}px</option>
              ))}
            </select>
          </div>
        </div>
      </div>
    );
  },
};
