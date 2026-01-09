"use client";

import type { ImageBlockProps } from "./types";
import { spacingClasses, getBorderRadius, getBorderWidth } from "./utils";

export function ImageBlock({
  src,
  alt,
  objectFit,
  borderRadius,
  borderWidth,
  margin,
}: ImageBlockProps) {
  const objectFitClasses: Record<string, string> = {
    cover: "object-cover",
    contain: "object-contain",
    fill: "object-fill",
    none: "object-none",
  };

  const classes = [
    "w-full",
    objectFitClasses[objectFit],
    getBorderRadius(borderRadius),
    getBorderWidth(borderWidth),
    `my-${spacingClasses[margin]}`,
    "border-gray-300",
  ].join(" ");

  return <img src={src} alt={alt} className={classes} />;
}
