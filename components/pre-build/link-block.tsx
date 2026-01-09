"use client";

import type { LinkBlockProps } from "./types";
import { getFontSize, getFontWeight } from "./utils";

export function LinkBlock({
  text,
  href,
  fontSize,
  fontWeight,
  underline,
}: LinkBlockProps) {
  const classes = [
    getFontSize(fontSize),
    getFontWeight(fontWeight),
    underline ? "underline" : "no-underline",
    "text-blue-600 hover:text-blue-800 transition-colors",
  ].join(" ");

  return (
    <a href={href} className={classes}>
      {text}
    </a>
  );
}
