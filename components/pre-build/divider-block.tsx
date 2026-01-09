"use client";

import type { DividerBlockProps } from "./types";
import { spacingClasses } from "./utils";

export function DividerBlock({ thickness, margin, style }: DividerBlockProps) {
  const thicknessClasses: Record<string, string> = {
    "1": "border-t",
    "2": "border-t-2",
    "4": "border-t-4",
  };

  const styleClasses: Record<string, string> = {
    solid: "border-solid",
    dashed: "border-dashed",
    dotted: "border-dotted",
  };

  const classes = [
    thicknessClasses[thickness],
    styleClasses[style],
    `my-${spacingClasses[margin]}`,
    "border-gray-300",
    "w-full",
  ].join(" ");

  return <hr className={classes} />;
}
