"use client";

import type { Config, Data } from "@measured/puck";
import {
  ContainerBlock,
  GridBlock,
  Columns2Block,
  Columns3Block,
  SpacerBlock,
  DividerBlock,
  HeadingBlock,
  TextBlock,
  ListBlock,
  ImageBlock,
  CardBlock,
} from "@/components/pre-build";
import { ColorField } from "./custom-fields";
import { ImageUploadField } from "./custom-fields/image-upload-field";

// ============================================
// HELPER FUNCTIONS - Always return valid values
// ============================================

// Spacing value to pixels
const toPx = (value?: string): number => {
  const map: Record<string, number> = {
    "0": 0, "1": 4, "2": 8, "3": 12, "4": 16, "5": 20, "6": 24, 
    "8": 32, "10": 40, "12": 48, "16": 64, "20": 80, "24": 96,
  };
  return map[value ?? "0"] ?? 0;
};

// Border radius to CSS value
const toRadius = (value?: string): string => {
  const map: Record<string, string> = {
    none: "0", sm: "0.125rem", md: "0.375rem", lg: "0.5rem", 
    xl: "0.75rem", "2xl": "1rem", full: "9999px"
  };
  return map[value ?? "none"] ?? "0";
};

// Font size to CSS value
const toFontSize = (value?: string): string => {
  const map: Record<string, string> = {
    xs: "0.75rem", sm: "0.875rem", base: "1rem", lg: "1.125rem", 
    xl: "1.25rem", "2xl": "1.5rem", "3xl": "1.875rem", "4xl": "2.25rem", "5xl": "3rem"
  };
  return map[value ?? "base"] ?? "1rem";
};

// Heading level to font size
const toHeadingSize = (level?: string): string => {
  const map: Record<string, string> = {
    h1: "3rem", h2: "2.25rem", h3: "1.875rem", h4: "1.5rem", h5: "1.25rem", h6: "1.125rem"
  };
  return map[level ?? "h2"] ?? "2.25rem";
};

// Font weight to CSS value
const toWeight = (value?: string): number => {
  const map: Record<string, number> = {
    normal: 400, medium: 500, semibold: 600, bold: 700
  };
  return map[value ?? "normal"] ?? 400;
};

// Line height to CSS value  
const toLineHeight = (value?: string): number => {
  const map: Record<string, number> = {
    tight: 1.25, normal: 1.5, relaxed: 1.625, loose: 2
  };
  return map[value ?? "normal"] ?? 1.5;
};

// Shadow to CSS value
const toShadow = (value?: string): string => {
  const map: Record<string, string> = {
    none: "none",
    sm: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
    md: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
    lg: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
    xl: "0 20px 25px -5px rgb(0 0 0 / 0.1)",
  };
  return map[value ?? "none"] ?? "none";
};

// Border width to CSS value
const toBorderWidth = (value?: string): string => {
  if (!value || value === "0") return "0";
  if (value === "1") return "1px";
  return `${value}px`;
};

// Safe color value
const toColor = (value?: string, fallback = "#000000"): string => {
  return value && value.trim() !== "" ? value : fallback;
};

// ============================================
// OPTIONS
// ============================================
const spacingOptions = [
  { label: "0", value: "0" },
  { label: "4px", value: "1" },
  { label: "8px", value: "2" },
  { label: "12px", value: "3" },
  { label: "16px", value: "4" },
  { label: "20px", value: "5" },
  { label: "24px", value: "6" },
  { label: "32px", value: "8" },
  { label: "40px", value: "10" },
  { label: "48px", value: "12" },
  { label: "64px", value: "16" },
  { label: "80px", value: "20" },
  { label: "96px", value: "24" },
];

const borderWidthOptions = [
  { label: "Geen", value: "0" },
  { label: "1px", value: "1" },
  { label: "2px", value: "2" },
  { label: "4px", value: "4" },
  { label: "8px", value: "8" },
];

const borderRadiusOptions = [
  { label: "Geen", value: "none" },
  { label: "Klein", value: "sm" },
  { label: "Medium", value: "md" },
  { label: "Groot", value: "lg" },
  { label: "Extra groot", value: "xl" },
  { label: "2XL", value: "2xl" },
  { label: "Rond", value: "full" },
];

const fontSizeOptions = [
  { label: "Extra klein", value: "xs" },
  { label: "Klein", value: "sm" },
  { label: "Normaal", value: "base" },
  { label: "Groot", value: "lg" },
  { label: "Extra groot", value: "xl" },
  { label: "2XL", value: "2xl" },
  { label: "3XL", value: "3xl" },
  { label: "4XL", value: "4xl" },
  { label: "5XL", value: "5xl" },
];

const fontWeightOptions = [
  { label: "Normaal", value: "normal" },
  { label: "Medium", value: "medium" },
  { label: "Semi-bold", value: "semibold" },
  { label: "Bold", value: "bold" },
];

const alignOptions = [
  { label: "Links", value: "left" },
  { label: "Midden", value: "center" },
  { label: "Rechts", value: "right" },
];

const gridAlignOptions = [
  { label: "Start", value: "start" },
  { label: "Midden", value: "center" },
  { label: "Eind", value: "end" },
  { label: "Uitrekken", value: "stretch" },
];

// ============================================
// PUCK CONFIGURATION
// ============================================
export const config: Config = {
  categories: {
    containers: {
      title: "Containers & Layout",
      components: ["ContainerBlock", "GridBlock", "Columns2Block", "Columns3Block", "FlexBlock", "CardBlock"],
    },
    spacing: {
      title: "Spacing",
      components: ["SpacerBlock", "DividerBlock"],
    },
    text: {
      title: "Tekst & Koppen",
      components: ["HeadingBlock", "TextBlock", "ListBlock"],
    },
    interactive: {
      title: "Interactief",
      components: ["ButtonBlock", "LinkBlock"],
    },
    media: {
      title: "Media",
      components: ["ImageBlock"],
    },
  },

  components: {
    // ============================================
    // CONTAINERS & LAYOUT
    // ============================================
    ContainerBlock: {
      label: "Container",
      fields: {
        content: { type: "slot" },
        padding: { type: "select", label: "Padding", options: spacingOptions },
        margin: { type: "select", label: "Marge", options: spacingOptions },
        align: { type: "radio", label: "Positie", options: alignOptions },
        backgroundColor: { ...ColorField, label: "Achtergrondkleur" },
        borderWidth: { type: "select", label: "Rand", options: borderWidthOptions },
        borderColor: { ...ColorField, label: "Randkleur" },
        borderRadius: { type: "select", label: "Hoeken", options: borderRadiusOptions },
      },
      defaultProps: {
        padding: "4",
        margin: "0",
        align: "left",
        backgroundColor: "transparent",
        borderWidth: "0",
        borderColor: "#e5e7eb",
        borderRadius: "none",
      },
      render: ({ content: Content, padding, margin, align, backgroundColor, borderWidth, borderColor, borderRadius }) => (
        <div style={{
          padding: toPx(padding),
          marginTop: toPx(margin),
          marginBottom: toPx(margin),
          marginLeft: align === "center" || align === "right" ? "auto" : undefined,
          marginRight: align === "center" ? "auto" : undefined,
          backgroundColor: toColor(backgroundColor, "transparent"),
          border: `${toBorderWidth(borderWidth)} solid ${toColor(borderColor, "#e5e7eb")}`,
          borderRadius: toRadius(borderRadius),
        }}>
          <Content />
        </div>
      ),
    },

    GridBlock: {
      label: "Grid (2-4 kolommen)",
      fields: {
        col1: { type: "slot", label: "Kolom 1" },
        col2: { type: "slot", label: "Kolom 2" },
        col3: { type: "slot", label: "Kolom 3" },
        col4: { type: "slot", label: "Kolom 4" },
        columns: {
          type: "radio",
          label: "Kolommen",
          options: [
            { label: "2", value: "2" },
            { label: "3", value: "3" },
            { label: "4", value: "4" },
          ],
        },
        gap: { type: "select", label: "Ruimte", options: spacingOptions },
        padding: { type: "select", label: "Padding", options: spacingOptions },
        alignItems: { type: "select", label: "Verticaal centreren", options: gridAlignOptions },
        justifyItems: { type: "select", label: "Horizontaal centreren", options: gridAlignOptions },
        backgroundColor: { ...ColorField, label: "Achtergrondkleur" },
      },
      defaultProps: {
        columns: "2",
        gap: "4",
        padding: "0",
        alignItems: "stretch",
        justifyItems: "stretch",
        backgroundColor: "transparent",
      },
      render: ({ col1: Col1, col2: Col2, col3: Col3, col4: Col4, columns = "2", gap, padding, alignItems = "stretch", justifyItems = "stretch", backgroundColor }) => (
        <div style={{
          display: "grid",
          gridTemplateColumns: `repeat(${columns}, 1fr)`,
          gap: toPx(gap),
          padding: toPx(padding),
          alignItems,
          justifyItems,
          backgroundColor: toColor(backgroundColor, "transparent"),
        }}>
          <div><Col1 /></div>
          <div><Col2 /></div>
          {(columns === "3" || columns === "4") && <div><Col3 /></div>}
          {columns === "4" && <div><Col4 /></div>}
        </div>
      ),
    },

    Columns2Block: {
      label: "2 Kolommen",
      fields: {
        left: { type: "slot", label: "Links" },
        right: { type: "slot", label: "Rechts" },
        layout: {
          type: "radio",
          label: "Verdeling",
          options: [
            { label: "50/50", value: "1/1" },
            { label: "33/66", value: "1/2" },
            { label: "66/33", value: "2/1" },
          ],
        },
        gap: { type: "select", label: "Ruimte", options: spacingOptions },
        padding: { type: "select", label: "Padding", options: spacingOptions },
        alignItems: { type: "select", label: "Verticaal centreren", options: gridAlignOptions },
        justifyItems: { type: "select", label: "Horizontaal centreren", options: gridAlignOptions },
        backgroundColor: { ...ColorField, label: "Achtergrondkleur" },
      },
      defaultProps: {
        layout: "1/1",
        gap: "4",
        padding: "0",
        alignItems: "stretch",
        justifyItems: "stretch",
        backgroundColor: "transparent",
      },
      render: ({ left: Left, right: Right, layout = "1/1", gap, padding, alignItems = "stretch", justifyItems = "stretch", backgroundColor }) => {
        const layoutMap: Record<string, string> = { "1/1": "1fr 1fr", "1/2": "1fr 2fr", "2/1": "2fr 1fr" };
        return (
          <div style={{
            display: "grid",
            gridTemplateColumns: layoutMap[layout] ?? "1fr 1fr",
            gap: toPx(gap),
            padding: toPx(padding),
            alignItems,
            justifyItems,
            backgroundColor: toColor(backgroundColor, "transparent"),
          }}>
            <div><Left /></div>
            <div><Right /></div>
          </div>
        );
      },
    },

    Columns3Block: {
      label: "3 Kolommen",
      fields: {
        left: { type: "slot", label: "Links" },
        center: { type: "slot", label: "Midden" },
        right: { type: "slot", label: "Rechts" },
        layout: {
          type: "radio",
          label: "Verdeling",
          options: [
            { label: "33/33/33", value: "1/1/1" },
            { label: "25/50/25", value: "1/2/1" },
            { label: "50/25/25", value: "2/1/1" },
            { label: "25/25/50", value: "1/1/2" },
          ],
        },
        gap: { type: "select", label: "Ruimte", options: spacingOptions },
        padding: { type: "select", label: "Padding", options: spacingOptions },
        alignItems: { type: "select", label: "Verticaal centreren", options: gridAlignOptions },
        justifyItems: { type: "select", label: "Horizontaal centreren", options: gridAlignOptions },
        backgroundColor: { ...ColorField, label: "Achtergrondkleur" },
      },
      defaultProps: {
        layout: "1/1/1",
        gap: "4",
        padding: "0",
        alignItems: "stretch",
        justifyItems: "stretch",
        backgroundColor: "transparent",
      },
      render: ({ left: Left, center: Center, right: Right, layout = "1/1/1", gap, padding, alignItems = "stretch", justifyItems = "stretch", backgroundColor }) => {
        const layoutMap: Record<string, string> = { "1/1/1": "1fr 1fr 1fr", "1/2/1": "1fr 2fr 1fr", "2/1/1": "2fr 1fr 1fr", "1/1/2": "1fr 1fr 2fr" };
        return (
          <div style={{
            display: "grid",
            gridTemplateColumns: layoutMap[layout] ?? "1fr 1fr 1fr",
            gap: toPx(gap),
            padding: toPx(padding),
            alignItems,
            justifyItems,
            backgroundColor: toColor(backgroundColor, "transparent"),
          }}>
            <div><Left /></div>
            <div><Center /></div>
            <div><Right /></div>
          </div>
        );
      },
    },

    FlexBlock: {
      label: "Flex",
      fields: {
        items: { type: "slot" },
        direction: {
          type: "radio",
          label: "Richting",
          options: [
            { label: "Horizontaal", value: "row" },
            { label: "Verticaal", value: "column" },
          ],
        },
        justify: {
          type: "select",
          label: "Horizontaal",
          options: [
            { label: "Start", value: "flex-start" },
            { label: "Midden", value: "center" },
            { label: "Eind", value: "flex-end" },
            { label: "Tussen", value: "space-between" },
            { label: "Rondom", value: "space-around" },
          ],
        },
        alignItems: {
          type: "select",
          label: "Verticaal",
          options: [
            { label: "Start", value: "flex-start" },
            { label: "Midden", value: "center" },
            { label: "Eind", value: "flex-end" },
            { label: "Uitrekken", value: "stretch" },
          ],
        },
        gap: { type: "select", label: "Ruimte", options: spacingOptions },
        wrap: { type: "radio", label: "Wrap", options: [{ label: "Ja", value: true }, { label: "Nee", value: false }] },
        padding: { type: "select", label: "Padding", options: spacingOptions },
        backgroundColor: { ...ColorField, label: "Achtergrondkleur" },
      },
      defaultProps: {
        direction: "row",
        justify: "flex-start",
        alignItems: "center",
        gap: "4",
        wrap: false,
        padding: "0",
        backgroundColor: "transparent",
      },
      render: ({ items: Items, direction = "row", justify = "flex-start", alignItems = "center", gap, wrap = false, padding, backgroundColor }) => (
        <Items
          style={{
            display: "flex",
            flexDirection: direction as "row" | "column",
            justifyContent: justify,
            alignItems: alignItems,
            gap: toPx(gap),
            flexWrap: wrap ? "wrap" : "nowrap",
            padding: toPx(padding),
            minHeight: 60,
            backgroundColor: toColor(backgroundColor, "transparent"),
          }}
        />
      ),
    },

    CardBlock: {
      label: "Card",
      fields: {
        content: { type: "slot" },
        padding: { type: "select", label: "Padding", options: spacingOptions },
        margin: { type: "select", label: "Marge", options: spacingOptions },
        align: { type: "radio", label: "Positie", options: alignOptions },
        backgroundColor: { ...ColorField, label: "Achtergrondkleur" },
        borderWidth: { type: "select", label: "Rand", options: borderWidthOptions },
        borderColor: { ...ColorField, label: "Randkleur" },
        borderRadius: { type: "select", label: "Hoeken", options: borderRadiusOptions },
        shadow: {
          type: "select",
          label: "Schaduw",
          options: [
            { label: "Geen", value: "none" },
            { label: "Klein", value: "sm" },
            { label: "Medium", value: "md" },
            { label: "Groot", value: "lg" },
            { label: "XL", value: "xl" },
          ],
        },
      },
      defaultProps: {
        padding: "6",
        margin: "0",
        align: "left",
        backgroundColor: "#ffffff",
        borderWidth: "1",
        borderColor: "#e5e7eb",
        borderRadius: "lg",
        shadow: "md",
      },
      render: ({ content: Content, padding, margin, align, backgroundColor, borderWidth, borderColor, borderRadius, shadow }) => (
        <div style={{
          padding: toPx(padding),
          marginTop: toPx(margin),
          marginBottom: toPx(margin),
          marginLeft: align === "center" || align === "right" ? "auto" : undefined,
          marginRight: align === "center" ? "auto" : undefined,
          backgroundColor: toColor(backgroundColor, "#ffffff"),
          border: `${toBorderWidth(borderWidth)} solid ${toColor(borderColor, "#e5e7eb")}`,
          borderRadius: toRadius(borderRadius),
          boxShadow: toShadow(shadow),
        }}>
          <Content />
        </div>
      ),
    },

    // ============================================
    // SPACING
    // ============================================
    SpacerBlock: {
      label: "Ruimte",
      fields: {
        height: { type: "select", label: "Hoogte", options: spacingOptions },
      },
      defaultProps: {
        height: "8",
      },
      render: ({ height }) => <div style={{ height: toPx(height) }} />,
    },

    DividerBlock: {
      label: "Lijn",
      fields: {
        thickness: {
          type: "select",
          label: "Dikte",
          options: [
            { label: "Dun", value: "1" },
            { label: "Normaal", value: "2" },
            { label: "Dik", value: "4" },
          ],
        },
        style: {
          type: "radio",
          label: "Stijl",
          options: [
            { label: "─", value: "solid" },
            { label: "- -", value: "dashed" },
            { label: "···", value: "dotted" },
          ],
        },
        color: { ...ColorField, label: "Kleur" },
        margin: { type: "select", label: "Marge", options: spacingOptions },
      },
      defaultProps: {
        thickness: "1",
        style: "solid",
        color: "#d1d5db",
        margin: "4",
      },
      render: ({ thickness = "1", style = "solid", color, margin }) => (
        <hr style={{
          borderTop: `${thickness}px ${style} ${toColor(color, "#d1d5db")}`,
          borderBottom: "none",
          borderLeft: "none",
          borderRight: "none",
          marginTop: toPx(margin),
          marginBottom: toPx(margin),
          width: "100%",
        }} />
      ),
    },

    // ============================================
    // TEXT & HEADINGS
    // ============================================
    HeadingBlock: {
      label: "Koptekst",
      fields: {
        text: { type: "text", label: "Tekst" },
        level: {
          type: "select",
          label: "Niveau",
          options: [
            { label: "H1", value: "h1" },
            { label: "H2", value: "h2" },
            { label: "H3", value: "h3" },
            { label: "H4", value: "h4" },
            { label: "H5", value: "h5" },
            { label: "H6", value: "h6" },
          ],
        },
        align: { type: "radio", label: "Uitlijning", options: alignOptions },
        fontWeight: { type: "select", label: "Gewicht", options: fontWeightOptions },
        color: { ...ColorField, label: "Tekstkleur" },
        margin: { type: "select", label: "Marge", options: spacingOptions },
      },
      defaultProps: {
        text: "Koptekst",
        level: "h2",
        align: "left",
        fontWeight: "bold",
        color: "#111827",
        margin: "4",
      },
      render: ({ text = "Koptekst", level = "h2", align = "left", fontWeight, color, margin }) => {
        const style = {
          fontSize: toHeadingSize(level),
          fontWeight: toWeight(fontWeight),
          textAlign: align as "left" | "center" | "right",
          color: toColor(color, "#111827"),
          marginTop: toPx(margin),
          marginBottom: toPx(margin),
        };
        
        if (level === "h1") return <h1 style={style}>{text}</h1>;
        if (level === "h2") return <h2 style={style}>{text}</h2>;
        if (level === "h3") return <h3 style={style}>{text}</h3>;
        if (level === "h4") return <h4 style={style}>{text}</h4>;
        if (level === "h5") return <h5 style={style}>{text}</h5>;
        return <h6 style={style}>{text}</h6>;
      },
    },

    TextBlock: {
      label: "Tekst",
      fields: {
        content: { type: "textarea", label: "Tekst" },
        fontSize: { type: "select", label: "Grootte", options: fontSizeOptions },
        fontWeight: { type: "select", label: "Gewicht", options: fontWeightOptions },
        align: { type: "radio", label: "Uitlijning", options: alignOptions },
        color: { ...ColorField, label: "Tekstkleur" },
        lineHeight: {
          type: "select",
          label: "Regelhoogte",
          options: [
            { label: "Krap", value: "tight" },
            { label: "Normaal", value: "normal" },
            { label: "Ontspannen", value: "relaxed" },
            { label: "Los", value: "loose" },
          ],
        },
        margin: { type: "select", label: "Marge", options: spacingOptions },
      },
      defaultProps: {
        content: "Uw tekst hier",
        fontSize: "base",
        fontWeight: "normal",
        align: "left",
        color: "#374151",
        lineHeight: "relaxed",
        margin: "4",
      },
      render: ({ content = "Uw tekst hier", fontSize, fontWeight, align = "left", color, lineHeight, margin }) => (
        <p style={{
          fontSize: toFontSize(fontSize),
          fontWeight: toWeight(fontWeight),
          textAlign: align as "left" | "center" | "right",
          color: toColor(color, "#374151"),
          lineHeight: toLineHeight(lineHeight),
          marginTop: toPx(margin),
          marginBottom: toPx(margin),
        }}>
          {content}
        </p>
      ),
    },

    ListBlock: {
      label: "Lijst",
      fields: {
        items: { type: "textarea", label: "Items (1 per regel)" },
        listType: {
          type: "radio",
          label: "Type",
          options: [
            { label: "•", value: "bullet" },
            { label: "1.", value: "number" },
            { label: "✓", value: "check" },
          ],
        },
        fontSize: { type: "select", label: "Grootte", options: fontSizeOptions },
        color: { ...ColorField, label: "Tekstkleur" },
        gap: { type: "select", label: "Ruimte", options: spacingOptions },
        margin: { type: "select", label: "Marge", options: spacingOptions },
      },
      defaultProps: {
        items: "Eerste item\nTweede item\nDerde item",
        listType: "bullet",
        fontSize: "base",
        color: "#374151",
        gap: "2",
        margin: "4",
      },
      render: ({ items = "", listType = "bullet", fontSize, color, gap, margin }) => {
        const itemList = items.split("\n").filter((item: string) => item.trim());
        
        if (listType === "check") {
          return (
            <ul style={{
              fontSize: toFontSize(fontSize),
              color: toColor(color, "#374151"),
              marginTop: toPx(margin),
              marginBottom: toPx(margin),
              paddingLeft: 0,
              listStyle: "none",
              display: "flex",
              flexDirection: "column",
              gap: toPx(gap),
            }}>
              {itemList.map((item: string, i: number) => (
                <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                  <span style={{ color: "#22c55e", marginTop: 2 }}>✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          );
        }
        
        const ListTag = listType === "number" ? "ol" : "ul";
        return (
          <ListTag style={{
            fontSize: toFontSize(fontSize),
            color: toColor(color, "#374151"),
            marginTop: toPx(margin),
            marginBottom: toPx(margin),
            paddingLeft: 24,
            display: "flex",
            flexDirection: "column",
            gap: toPx(gap),
          }}>
            {itemList.map((item: string, i: number) => (
              <li key={i}>{item}</li>
            ))}
          </ListTag>
        );
      },
    },

    // ============================================
    // INTERACTIVE
    // ============================================
    ButtonBlock: {
      label: "Knop",
      inline: true,
      fields: {
        label: { type: "text", label: "Tekst" },
        href: { type: "text", label: "Link (werkt alleen in preview)" },
        backgroundColor: { ...ColorField, label: "Achtergrondkleur" },
        textColor: { ...ColorField, label: "Tekstkleur" },
        borderColor: { ...ColorField, label: "Randkleur" },
        size: {
          type: "radio",
          label: "Grootte",
          options: [
            { label: "S", value: "sm" },
            { label: "M", value: "md" },
            { label: "L", value: "lg" },
          ],
        },
        borderRadius: { type: "select", label: "Hoeken", options: borderRadiusOptions },
      },
      defaultProps: {
        label: "Klik hier",
        href: "#",
        backgroundColor: "#111827",
        textColor: "#ffffff",
        borderColor: "#111827",
        size: "md",
        borderRadius: "md",
      },
      render: ({ label = "Klik hier", href, backgroundColor, textColor, borderColor, size = "md", borderRadius, puck }) => {
        const sizeStyles: Record<string, { padding: string; fontSize: string }> = {
          sm: { padding: "8px 16px", fontSize: "0.875rem" },
          md: { padding: "12px 24px", fontSize: "1rem" },
          lg: { padding: "16px 32px", fontSize: "1.125rem" },
        };
        
        return (
          <span
            ref={puck.dragRef}
            onClick={(e) => e.preventDefault()}
            style={{
              display: "inline-block",
              padding: sizeStyles[size]?.padding ?? "12px 24px",
              fontSize: sizeStyles[size]?.fontSize ?? "1rem",
              backgroundColor: toColor(backgroundColor, "#111827"),
              color: toColor(textColor, "#ffffff"),
              border: `2px solid ${toColor(borderColor, "#111827")}`,
              borderRadius: toRadius(borderRadius),
              fontWeight: 500,
              textAlign: "center",
              cursor: "pointer",
              textDecoration: "none",
              whiteSpace: "nowrap",
            }}
            data-href={href}
          >
            {label}
          </span>
        );
      },
    },

    LinkBlock: {
      label: "Link",
      inline: true,
      fields: {
        text: { type: "text", label: "Tekst" },
        href: { type: "text", label: "URL (werkt alleen in preview)" },
        color: { ...ColorField, label: "Kleur" },
        fontSize: { type: "select", label: "Grootte", options: fontSizeOptions },
        fontWeight: { type: "select", label: "Gewicht", options: fontWeightOptions },
        underline: { type: "radio", label: "Onderstreept", options: [{ label: "Ja", value: true }, { label: "Nee", value: false }] },
      },
      defaultProps: {
        text: "Klik hier",
        href: "#",
        color: "#2563eb",
        fontSize: "base",
        fontWeight: "normal",
        underline: true,
      },
      render: ({ text = "Klik hier", href, color, fontSize, fontWeight, underline = true, puck }) => (
        <span 
          ref={puck.dragRef}
          onClick={(e) => e.preventDefault()}
          style={{
            fontSize: toFontSize(fontSize),
            fontWeight: toWeight(fontWeight),
            color: toColor(color, "#2563eb"),
            textDecoration: underline ? "underline" : "none",
            cursor: "pointer",
          }}
          data-href={href}
        >
          {text}
        </span>
      ),
    },

    // ============================================
    // MEDIA
    // ============================================
    ImageBlock: {
      label: "Afbeelding",
      fields: {
        src: { ...ImageUploadField, label: "Afbeelding" },
        alt: { type: "text", label: "Alt tekst" },
        objectFit: {
          type: "select",
          label: "Schaling",
          options: [
            { label: "Cover", value: "cover" },
            { label: "Contain", value: "contain" },
            { label: "Fill", value: "fill" },
            { label: "Origineel", value: "none" },
          ],
        },
        borderRadius: { type: "select", label: "Hoeken", options: borderRadiusOptions },
        borderWidth: { type: "select", label: "Rand", options: borderWidthOptions },
        borderColor: { ...ColorField, label: "Randkleur" },
        margin: { type: "select", label: "Marge", options: spacingOptions },
      },
      defaultProps: {
        src: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800",
        alt: "Afbeelding",
        objectFit: "cover",
        borderRadius: "md",
        borderWidth: "0",
        borderColor: "#e5e7eb",
        margin: "0",
      },
      render: ({ src, alt = "Afbeelding", objectFit = "cover", borderRadius, borderWidth, borderColor, margin }) => (
        <img 
          src={src || "https://via.placeholder.com/800x400?text=Geen+afbeelding"} 
          alt={alt} 
          style={{
            width: "100%",
            objectFit: objectFit as "cover" | "contain" | "fill" | "none",
            borderRadius: toRadius(borderRadius),
            border: `${toBorderWidth(borderWidth)} solid ${toColor(borderColor, "#e5e7eb")}`,
            marginTop: toPx(margin),
            marginBottom: toPx(margin),
          }}
        />
      ),
    },
  },
};

// ============================================
// INITIAL DATA
// ============================================
export const initialData: Data = {
  content: [],
  root: {},
};
