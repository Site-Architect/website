"use client";

import type { GridBlockProps } from "./types";
import { getPadding, getGap } from "./utils";

export function GridBlock({
  col1,
  col2,
  col3,
  col4,
  columns,
  gap,
  padding,
  alignItems,
  justifyItems,
}: GridBlockProps) {
  const gridCols: Record<string, string> = {
    "2": "grid-cols-2",
    "3": "grid-cols-3",
    "4": "grid-cols-4",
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
    gridCols[columns],
    getGap(gap),
    getPadding(padding),
    alignClasses[alignItems],
    justifyClasses[justifyItems],
    "puck-dropzone-container",
  ].join(" ");

  return (
    <div className={classes}>
      <div>{col1}</div>
      <div>{col2}</div>
      {(columns === "3" || columns === "4") && <div>{col3}</div>}
      {columns === "4" && <div>{col4}</div>}
    </div>
  );
}
