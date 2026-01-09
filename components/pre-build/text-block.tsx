"use client";

import type { TextBlockProps } from "./types";
import { spacingClasses, getTextAlign, getFontWeight, getFontSize } from "./utils";

export function TextBlock({
  content,
  fontSize,
  fontWeight,
  align,
  lineHeight,
  margin,
}: TextBlockProps) {
  const lineHeightClasses: Record<string, string> = {
    tight: "leading-tight",
    normal: "leading-normal",
    relaxed: "leading-relaxed",
    loose: "leading-loose",
  };

  const classes = [
    getFontSize(fontSize),
    getFontWeight(fontWeight),
    getTextAlign(align),
    lineHeightClasses[lineHeight],
    `my-${spacingClasses[margin]}`,
    "text-gray-700",
  ].join(" ");

  return <p className={classes}>{content}</p>;
}
