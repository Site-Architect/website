import type { SpacingSize, BorderWidth, BorderRadius, FontSize, FontWeight, Alignment } from "./types";

// Spacing classes (Tailwind)
export const spacingClasses: Record<SpacingSize, string> = {
  "0": "0",
  "1": "1",
  "2": "2",
  "3": "3",
  "4": "4",
  "5": "5",
  "6": "6",
  "8": "8",
  "10": "10",
  "12": "12",
  "16": "16",
  "20": "20",
  "24": "24",
};

export const getPadding = (size: SpacingSize) => `p-${spacingClasses[size]}`;

export const getMargin = (size: SpacingSize, align: Alignment = "left") => {
  const marginY = `my-${spacingClasses[size]}`;
  
  if (align === "center") return `${marginY} mx-auto`;
  if (align === "right") return `${marginY} ml-auto`;
  return marginY; // left = default
};

export const getGap = (size: SpacingSize) => `gap-${spacingClasses[size]}`;

export const getBorderWidth = (width: BorderWidth) => {
  if (width === "0") return "border-0";
  if (width === "1") return "border";
  return `border-${width}`;
};

export const getBorderRadius = (radius: BorderRadius) => {
  if (radius === "none") return "rounded-none";
  if (radius === "full") return "rounded-full";
  return `rounded-${radius}`;
};

export const getFontSize = (size: FontSize) => `text-${size}`;

export const getFontWeight = (weight: FontWeight) => `font-${weight}`;

export const getTextAlign = (align: "left" | "center" | "right") => `text-${align}`;

export const getShadow = (shadow: "none" | "sm" | "md" | "lg" | "xl") => {
  if (shadow === "none") return "";
  return `shadow-${shadow}`;
};
