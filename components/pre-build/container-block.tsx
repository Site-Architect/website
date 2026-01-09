"use client";

import type { ContainerBlockProps } from "./types";
import { getPadding, getMargin, getBorderWidth, getBorderRadius } from "./utils";

export function ContainerBlock({
  padding,
  margin,
  align,
  borderWidth,
  borderRadius,
  content,
}: ContainerBlockProps) {
  const classes = [
    getPadding(padding),
    getMargin(margin, align),
    getBorderWidth(borderWidth),
    getBorderRadius(borderRadius),
    "border-gray-300",
    "puck-dropzone-container",
  ].join(" ");

  return <div className={classes}>{content}</div>;
}
