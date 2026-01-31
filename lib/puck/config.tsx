"use client";

import type { Config, Data } from "@measured/puck";
import { 
  ColorField, 
  SpacingField, 
  BorderField, 
  PositionField, 
  AlignRadioField,
  DirectionRadioField,
  BooleanRadioField,
  ColumnsRadioField,
  ListTypeRadioField,
  DividerStyleRadioField,
  ButtonSizeRadioField,
  type SpacingValue, 
  type BorderValue, 
  type PositionValue 
} from "./custom-fields";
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

// Max width to CSS value
const toMaxWidth = (value?: string): string | undefined => {
  if (!value || value === "none") return undefined;
  if (value === "full") return "100%";
  return `${value}px`;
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

// Safe color value
const toColor = (value?: string, fallback = "#000000"): string => {
  return value && value.trim() !== "" ? value : fallback;
};

// Helper to get border style from BorderValue
const getBorderStyles = (border?: BorderValue) => {
  const b = border || { top: "0", right: "0", bottom: "0", left: "0", color: "#e5e7eb", radius: "none" };
  const bc = toColor(b.color, "#e5e7eb");
  return {
    borderTop: b.top && b.top !== "0" ? `${b.top}px solid ${bc}` : "none",
    borderRight: b.right && b.right !== "0" ? `${b.right}px solid ${bc}` : "none",
    borderBottom: b.bottom && b.bottom !== "0" ? `${b.bottom}px solid ${bc}` : "none",
    borderLeft: b.left && b.left !== "0" ? `${b.left}px solid ${bc}` : "none",
    borderRadius: toRadius(b.radius),
  };
};

// Helper to get spacing style
const getSpacingStyles = (spacing?: SpacingValue, prefix: "padding" | "margin" = "padding") => {
  const s = spacing || { top: "0", right: "0", bottom: "0", left: "0" };
  return {
    [`${prefix}Top`]: toPx(s.top),
    [`${prefix}Right`]: toPx(s.right),
    [`${prefix}Bottom`]: toPx(s.bottom),
    [`${prefix}Left`]: toPx(s.left),
  };
};

// Helper to get position/alignment styles
const getPositionStyles = (position?: PositionValue, margin?: SpacingValue) => {
  const p = position || { align: "left", maxWidth: "none" };
  const m = margin || { top: "0", right: "0", bottom: "0", left: "0" };
  
  return {
    maxWidth: toMaxWidth(p.maxWidth),
    marginTop: toPx(m.top),
    marginBottom: toPx(m.bottom),
    marginLeft: p.align === "center" || p.align === "right" ? "auto" : toPx(m.left),
    marginRight: p.align === "center" ? "auto" : toPx(m.right),
  };
};

type PageBackgroundSize = "cover" | "contain" | "auto";
type PageBackgroundRepeat = "no-repeat" | "repeat" | "repeat-x" | "repeat-y";
type PageBackgroundPosition = "center" | "top" | "bottom" | "left" | "right";

type RootProps = {
  backgroundColor?: string;
  backgroundImage?: string;
  backgroundSize?: PageBackgroundSize;
  backgroundRepeat?: PageBackgroundRepeat;
  backgroundPosition?: PageBackgroundPosition;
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

const gridAlignOptions = [
  { label: "Start", value: "start" },
  { label: "Midden", value: "center" },
  { label: "Eind", value: "end" },
  { label: "Uitrekken", value: "stretch" },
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

// ============================================
// DEFAULT VALUES
// ============================================
const defaultPadding: SpacingValue = { top: "4", right: "4", bottom: "4", left: "4" };
const defaultMargin: SpacingValue = { top: "0", right: "0", bottom: "0", left: "0" };
const defaultBorder: BorderValue = { top: "0", right: "0", bottom: "0", left: "0", color: "#e5e7eb", radius: "none" };
const defaultPosition: PositionValue = { align: "left", maxWidth: "none" };

// ============================================
// PUCK CONFIGURATION
// ============================================
export const config: Config<any, RootProps> = {
  categories: {
    containers: {
      title: "Containers & Layout",
      components: ["ContainerBlock", "GridBlock", "FlexBlock", "CardBlock"],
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

  root: {
    fields: {
      backgroundColor: { ...ColorField, label: "Pagina achtergrondkleur" },
      backgroundImage: { type: "text", label: "Pagina achtergrondafbeelding (URL)" },
      backgroundSize: {
        type: "select",
        label: "Achtergrondafbeelding: grootte",
        options: [
          { label: "Cover", value: "cover" },
          { label: "Contain", value: "contain" },
          { label: "Auto", value: "auto" },
        ],
      },
      backgroundRepeat: {
        type: "select",
        label: "Achtergrondafbeelding: herhalen",
        options: [
          { label: "Niet herhalen", value: "no-repeat" },
          { label: "Herhalen", value: "repeat" },
          { label: "Horizontaal", value: "repeat-x" },
          { label: "Verticaal", value: "repeat-y" },
        ],
      },
      backgroundPosition: {
        type: "select",
        label: "Achtergrondafbeelding: positie",
        options: [
          { label: "Midden", value: "center" },
          { label: "Boven", value: "top" },
          { label: "Onder", value: "bottom" },
          { label: "Links", value: "left" },
          { label: "Rechts", value: "right" },
        ],
      },
    },
    defaultProps: {
      backgroundColor: "transparent",
      backgroundImage: "",
      backgroundSize: "cover",
      backgroundRepeat: "no-repeat",
      backgroundPosition: "center",
    },
    render: (props: any) => {
      const { children, backgroundColor, backgroundImage, backgroundSize, backgroundRepeat, backgroundPosition } = props;
      const image = (backgroundImage ?? "").trim();
      const hasImage = image.length > 0;

      return (
        <div
          style={{
            minHeight: "100vh",
            backgroundColor: toColor(backgroundColor, "transparent"),
            backgroundImage: hasImage ? `url(${image})` : undefined,
            backgroundSize: hasImage ? backgroundSize ?? "cover" : undefined,
            backgroundRepeat: hasImage ? backgroundRepeat ?? "no-repeat" : undefined,
            backgroundPosition: hasImage ? backgroundPosition ?? "center" : undefined,
          }}
        >
          {children}
        </div>
      );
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
        position: { ...PositionField, label: "Positie & Breedte" },
        padding: { ...SpacingField, label: "Opvulling" },
        margin: { ...SpacingField, label: "Ruimte" },
        backgroundColor: { ...ColorField, label: "Achtergrondkleur" },
        border: { ...BorderField, label: "Rand" },
      },
      defaultProps: {
        position: defaultPosition,
        padding: defaultPadding,
        margin: defaultMargin,
        backgroundColor: "transparent",
        border: defaultBorder,
      },
      render: ({ content: Content, position, padding, margin, backgroundColor, border }) => (
        <div style={{
          ...getSpacingStyles(padding, "padding"),
          ...getPositionStyles(position, margin),
          backgroundColor: toColor(backgroundColor, "transparent"),
          ...getBorderStyles(border),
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
        columns: { ...ColumnsRadioField, label: "Kolommen" },
        gap: { type: "select", label: "Ruimte", options: spacingOptions },
        position: { ...PositionField, label: "Positie & Breedte" },
        padding: { ...SpacingField, label: "Opvulling" },
        margin: { ...SpacingField, label: "Ruimte" },
        alignItems: { type: "select", label: "Verticaal centreren", options: gridAlignOptions },
        justifyItems: { type: "select", label: "Horizontaal centreren", options: gridAlignOptions },
        backgroundColor: { ...ColorField, label: "Achtergrondkleur" },
        border: { ...BorderField, label: "Rand" },
      },
      defaultProps: {
        columns: "2",
        gap: "4",
        position: defaultPosition,
        padding: { top: "0", right: "0", bottom: "0", left: "0" },
        margin: defaultMargin,
        alignItems: "stretch",
        justifyItems: "stretch",
        backgroundColor: "transparent",
        border: defaultBorder,
      },
      render: ({ col1: Col1, col2: Col2, col3: Col3, col4: Col4, columns = "2", gap, position, padding, margin, alignItems = "stretch", justifyItems = "stretch", backgroundColor, border }) => (
        <div style={{
          display: "grid",
          gridTemplateColumns: `repeat(${columns}, 1fr)`,
          gap: toPx(gap),
          ...getSpacingStyles(padding, "padding"),
          ...getPositionStyles(position, margin),
          alignItems,
          justifyItems,
          backgroundColor: toColor(backgroundColor, "transparent"),
          ...getBorderStyles(border),
        }}>
          <Col1 />
          <Col2 />
          {(columns === "3" || columns === "4") && <Col3 />}
          {columns === "4" && <Col4 />}
        </div>
      ),
    },

    FlexBlock: {
      label: "Flex",
      fields: {
        items: { type: "slot" },
        direction: { ...DirectionRadioField, label: "Richting" },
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
        wrap: { ...BooleanRadioField, label: "Wrap" },
        position: { ...PositionField, label: "Positie & Breedte" },
        padding: { ...SpacingField, label: "Opvulling" },
        margin: { ...SpacingField, label: "Ruimte" },
        backgroundColor: { ...ColorField, label: "Achtergrondkleur" },
        border: { ...BorderField, label: "Rand" },
      },
      defaultProps: {
        direction: "row",
        justify: "flex-start",
        alignItems: "center",
        gap: "4",
        wrap: false,
        position: defaultPosition,
        padding: { top: "0", right: "0", bottom: "0", left: "0" },
        margin: defaultMargin,
        backgroundColor: "transparent",
        border: defaultBorder,
      },
      render: ({ items: Items, direction = "row", justify = "flex-start", alignItems = "center", gap, wrap = false, position, padding, margin, backgroundColor, border }) => (
        <Items
          style={{
            display: "flex",
            flexDirection: direction as "row" | "column",
            justifyContent: justify,
            alignItems: alignItems,
            gap: toPx(gap),
            flexWrap: wrap ? "wrap" : "nowrap",
            ...getSpacingStyles(padding, "padding"),
            ...getPositionStyles(position, margin),
            minHeight: 60,
            backgroundColor: toColor(backgroundColor, "transparent"),
            ...getBorderStyles(border),
          }}
        />
      ),
    },

    CardBlock: {
      label: "Card",
      fields: {
        content: { type: "slot" },
        position: { ...PositionField, label: "Positie & Breedte" },
        padding: { ...SpacingField, label: "Opvulling" },
        margin: { ...SpacingField, label: "Ruimte" },
        backgroundColor: { ...ColorField, label: "Achtergrondkleur" },
        border: { ...BorderField, label: "Rand" },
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
        position: defaultPosition,
        padding: { top: "6", right: "6", bottom: "6", left: "6" },
        margin: defaultMargin,
        backgroundColor: "#ffffff",
        border: { top: "1", right: "1", bottom: "1", left: "1", color: "#e5e7eb", radius: "lg" },
        shadow: "md",
      },
      render: ({ content: Content, position, padding, margin, backgroundColor, border, shadow }) => (
        <div style={{
          ...getSpacingStyles(padding, "padding"),
          ...getPositionStyles(position, margin),
          backgroundColor: toColor(backgroundColor, "#ffffff"),
          ...getBorderStyles(border),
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
        style: { ...DividerStyleRadioField, label: "Stijl" },
        color: { ...ColorField, label: "Kleur" },
        margin: { ...SpacingField, label: "Ruimte" },
      },
      defaultProps: {
        thickness: "1",
        style: "solid",
        color: "#d1d5db",
        margin: { top: "4", right: "0", bottom: "4", left: "0" },
      },
      render: ({ thickness = "1", style = "solid", color, margin }) => (
        <hr style={{
          borderTop: `${thickness}px ${style} ${toColor(color, "#d1d5db")}`,
          borderBottom: "none",
          borderLeft: "none",
          borderRight: "none",
          ...getSpacingStyles(margin, "margin"),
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
        align: { ...AlignRadioField, label: "Uitlijning" },
        fontWeight: { type: "select", label: "Gewicht", options: fontWeightOptions },
        color: { ...ColorField, label: "Tekstkleur" },
        margin: { ...SpacingField, label: "Ruimte" },
      },
      defaultProps: {
        text: "Koptekst",
        level: "h2",
        align: "left",
        fontWeight: "bold",
        color: "#111827",
        margin: { top: "4", right: "0", bottom: "4", left: "0" },
      },
      render: ({ text = "Koptekst", level = "h2", align = "left", fontWeight, color, margin }) => {
        const style = {
          fontSize: toHeadingSize(level),
          fontWeight: toWeight(fontWeight),
          textAlign: align as "left" | "center" | "right",
          color: toColor(color, "#111827"),
          ...getSpacingStyles(margin, "margin"),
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
        align: { ...AlignRadioField, label: "Uitlijning" },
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
        margin: { ...SpacingField, label: "Ruimte" },
      },
      defaultProps: {
        content: "Uw tekst hier",
        fontSize: "base",
        fontWeight: "normal",
        align: "left",
        color: "#374151",
        lineHeight: "relaxed",
        margin: { top: "4", right: "0", bottom: "4", left: "0" },
      },
      render: ({ content = "Uw tekst hier", fontSize, fontWeight, align = "left", color, lineHeight, margin }) => (
        <p style={{
          fontSize: toFontSize(fontSize),
          fontWeight: toWeight(fontWeight),
          textAlign: align as "left" | "center" | "right",
          color: toColor(color, "#374151"),
          lineHeight: toLineHeight(lineHeight),
          ...getSpacingStyles(margin, "margin"),
        }}>
          {content}
        </p>
      ),
    },

    ListBlock: {
      label: "Lijst",
      fields: {
        items: { type: "textarea", label: "Items (1 per regel)" },
        listType: { ...ListTypeRadioField, label: "Type" },
        fontSize: { type: "select", label: "Grootte", options: fontSizeOptions },
        color: { ...ColorField, label: "Tekstkleur" },
        gap: { type: "select", label: "Ruimte", options: spacingOptions },
        margin: { ...SpacingField, label: "Ruimte" },
      },
      defaultProps: {
        items: "Eerste item\nTweede item\nDerde item",
        listType: "bullet",
        fontSize: "base",
        color: "#374151",
        gap: "2",
        margin: { top: "4", right: "0", bottom: "4", left: "0" },
      },
      render: ({ items = "", listType = "bullet", fontSize, color, gap, margin }) => {
        const itemList = items.split("\n").filter((item: string) => item.trim());
        const baseStyle = {
          fontSize: toFontSize(fontSize),
          color: toColor(color, "#374151"),
          ...getSpacingStyles(margin, "margin"),
          display: "flex",
          flexDirection: "column" as const,
          gap: toPx(gap),
        };
        
        if (listType === "check") {
          return (
            <ul style={{ ...baseStyle, paddingLeft: 0, listStyle: "none" }}>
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
          <ListTag style={{ ...baseStyle, paddingLeft: 24 }}>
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
        size: { ...ButtonSizeRadioField, label: "Grootte" },
        borderRadius: { type: "select", label: "Hoeken", options: borderRadiusOptions },
        margin: { ...SpacingField, label: "Ruimte" },
      },
      defaultProps: {
        label: "Klik hier",
        href: "#",
        backgroundColor: "#111827",
        textColor: "#ffffff",
        borderColor: "#111827",
        size: "md",
        borderRadius: "md",
        margin: defaultMargin,
      },
      render: ({ label = "Klik hier", href, backgroundColor, textColor, borderColor, size = "md", borderRadius, margin, puck }) => {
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
              ...getSpacingStyles(margin, "margin"),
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
        underline: { ...BooleanRadioField, label: "Onderstreept" },
        margin: { ...SpacingField, label: "Ruimte" },
      },
      defaultProps: {
        text: "Klik hier",
        href: "#",
        color: "#2563eb",
        fontSize: "base",
        fontWeight: "normal",
        underline: true,
        margin: defaultMargin,
      },
      render: ({ text = "Klik hier", href, color, fontSize, fontWeight, underline = true, margin, puck }) => (
        <span 
          ref={puck.dragRef}
          onClick={(e) => e.preventDefault()}
          style={{
            fontSize: toFontSize(fontSize),
            fontWeight: toWeight(fontWeight),
            color: toColor(color, "#2563eb"),
            textDecoration: underline ? "underline" : "none",
            cursor: "pointer",
            ...getSpacingStyles(margin, "margin"),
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
        position: { ...PositionField, label: "Positie & Breedte" },
        border: { ...BorderField, label: "Rand" },
        margin: { ...SpacingField, label: "Ruimte" },
      },
      defaultProps: {
        src: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800",
        alt: "Afbeelding",
        objectFit: "cover",
        position: defaultPosition,
        border: { top: "0", right: "0", bottom: "0", left: "0", color: "#e5e7eb", radius: "md" },
        margin: defaultMargin,
      },
      render: ({ src, alt = "Afbeelding", objectFit = "cover", position, border, margin }) => (
        <img 
          src={src || "https://via.placeholder.com/800x400?text=Geen+afbeelding"} 
          alt={alt} 
          style={{
            width: "100%",
            objectFit: objectFit as "cover" | "contain" | "fill" | "none",
            ...getPositionStyles(position, margin),
            ...getBorderStyles(border),
          }}
        />
      ),
    },
  },
};

// ============================================
// INITIAL DATA
// ============================================
export const initialData: Data<any, RootProps> = {
  content: [],
  root: {
    backgroundColor: "transparent",
    backgroundImage: "",
    backgroundSize: "cover",
    backgroundRepeat: "no-repeat",
    backgroundPosition: "center",
  },
};
