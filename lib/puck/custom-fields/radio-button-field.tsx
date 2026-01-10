"use client";

import type { CustomField } from "@measured/puck";

type RadioOption = {
  label: string;
  value: string | boolean;
};

type RadioButtonFieldConfig = {
  options: RadioOption[];
};

export function createRadioButtonField(options: RadioOption[]): CustomField<string | boolean> {
  return {
    type: "custom",
    render: ({ value, onChange, field }) => {
      const currentValue = value ?? options[0]?.value;

      return (
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-gray-700">
            {field.label || "Optie"}
          </label>
          <div className="flex h-8 border border-gray-200 rounded overflow-hidden">
            {options.map((opt, index) => {
              const isSelected = currentValue === opt.value;
              const isFirst = index === 0;
              
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  onClick={() => onChange(opt.value)}
                  className={`flex-1 text-xs font-medium transition-colors ${
                    !isFirst ? "border-l border-gray-200" : ""
                  } ${
                    isSelected 
                      ? "bg-primary text-primary-foreground" 
                      : "bg-white text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      );
    },
  };
}

// Pre-made radio button fields for common use cases
export const AlignRadioField = createRadioButtonField([
  { label: "Links", value: "left" },
  { label: "Midden", value: "center" },
  { label: "Rechts", value: "right" },
]);

export const DirectionRadioField = createRadioButtonField([
  { label: "Horizontaal", value: "row" },
  { label: "Verticaal", value: "column" },
]);

export const BooleanRadioField = createRadioButtonField([
  { label: "Ja", value: true },
  { label: "Nee", value: false },
]);

export const ColumnsRadioField = createRadioButtonField([
  { label: "2", value: "2" },
  { label: "3", value: "3" },
  { label: "4", value: "4" },
]);

export const Columns2LayoutRadioField = createRadioButtonField([
  { label: "50/50", value: "1/1" },
  { label: "33/66", value: "1/2" },
  { label: "66/33", value: "2/1" },
]);

export const Columns3LayoutRadioField = createRadioButtonField([
  { label: "33/33/33", value: "1/1/1" },
  { label: "25/50/25", value: "1/2/1" },
  { label: "50/25/25", value: "2/1/1" },
  { label: "25/25/50", value: "1/1/2" },
]);

export const ListTypeRadioField = createRadioButtonField([
  { label: "•", value: "bullet" },
  { label: "1.", value: "number" },
  { label: "✓", value: "check" },
]);

export const DividerStyleRadioField = createRadioButtonField([
  { label: "─", value: "solid" },
  { label: "- -", value: "dashed" },
  { label: "···", value: "dotted" },
]);

export const ButtonSizeRadioField = createRadioButtonField([
  { label: "S", value: "sm" },
  { label: "M", value: "md" },
  { label: "L", value: "lg" },
]);
