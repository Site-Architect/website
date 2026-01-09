"use client";

import type { CardBlockProps } from "./types";
import { getPadding, getMargin, getBorderWidth, getBorderRadius, getShadow } from "./utils";

export function CardBlock({
  padding,
  margin,
  align,
  borderWidth,
  borderRadius,
  shadow,
  content,
}: CardBlockProps) {
  const classes = [
    getPadding(padding),
    getMargin(margin, align),
    getBorderWidth(borderWidth),
    getBorderRadius(borderRadius),
    getShadow(shadow),
    "bg-white border-gray-200",
    "puck-dropzone-container",
  ].join(" ");

  return <div className={classes}>{content}</div>;
}
