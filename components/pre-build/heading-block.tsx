"use client";

import type { HeadingBlockProps } from "./types";
import { spacingClasses, getTextAlign, getFontWeight } from "./utils";

export function HeadingBlock({
  text,
  level,
  align,
  fontWeight,
  margin,
}: HeadingBlockProps) {
  const Tag = level;
  
  const sizeClasses: Record<string, string> = {
    h1: "text-5xl",
    h2: "text-4xl",
    h3: "text-3xl",
    h4: "text-2xl",
    h5: "text-xl",
    h6: "text-lg",
  };

  const classes = [
    sizeClasses[level],
    getTextAlign(align),
    getFontWeight(fontWeight),
    `my-${spacingClasses[margin]}`,
    "text-gray-900",
  ].join(" ");

  return <Tag className={classes}>{text}</Tag>;
}
