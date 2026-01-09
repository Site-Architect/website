"use client";

import type { ListBlockProps } from "./types";
import { spacingClasses, getFontSize } from "./utils";

export function ListBlock({
  items,
  listType,
  fontSize,
  gap,
  margin,
}: ListBlockProps) {
  const itemList = items.split("\n").filter((item) => item.trim());

  const listStyles: Record<string, string> = {
    bullet: "list-disc",
    number: "list-decimal",
    check: "list-none",
  };

  const classes = [
    listStyles[listType],
    getFontSize(fontSize),
    `my-${spacingClasses[margin]}`,
    "pl-6",
    `space-y-${spacingClasses[gap]}`,
    "text-gray-700",
  ].join(" ");

  if (listType === "check") {
    return (
      <ul className={classes}>
        {itemList.map((item, i) => (
          <li key={i} className="flex items-start gap-2">
            <span className="text-green-500 mt-0.5">✓</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    );
  }

  const ListTag = listType === "number" ? "ol" : "ul";

  return (
    <ListTag className={classes}>
      {itemList.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ListTag>
  );
}
