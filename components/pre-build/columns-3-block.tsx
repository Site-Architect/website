"use client";

import type { Columns3BlockProps } from "./types";
import { getPadding, getGap } from "./utils";

export function Columns3Block({
  left,
  center,
  right,
  layout,
  gap,
  padding,
  alignItems,
  justifyItems,
}: Columns3BlockProps) {
  const layoutStyles: Record<string, string> = {
    "1/1/1": "grid-cols-3",
    "1/2/1": "grid-cols-[1fr_2fr_1fr]",
    "2/1/1": "grid-cols-[2fr_1fr_1fr]",
    "1/1/2": "grid-cols-[1fr_1fr_2fr]",
  };

  const alignClasses: Record<string, string> = {
    start: "items-start",
    center: "items-center",
    end: "items-end",
    stretch: "items-stretch",
  };

  const justifyClasses: Record<string, string> = {
    start: "justify-items-start",
    center: "justify-items-center",
    end: "justify-items-end",
    stretch: "justify-items-stretch",
  };

  const classes = [
    "grid",
    layoutStyles[layout],
    getGap(gap),
    getPadding(padding),
    alignClasses[alignItems],
    justifyClasses[justifyItems],
    "puck-dropzone-container",
  ].join(" ");

  return (
    <div className={classes}>
      <div>{left}</div>
      <div>{center}</div>
      <div>{right}</div>
    </div>
  );
}
