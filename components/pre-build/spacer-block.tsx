"use client";

import type { SpacerBlockProps } from "./types";
import { spacingClasses } from "./utils";

export function SpacerBlock({ height }: SpacerBlockProps) {
  return <div className={`h-${spacingClasses[height]}`} />;
}
