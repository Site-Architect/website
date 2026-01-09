import type { ReactNode } from "react";

// ============================================
// SHARED SPACING & STYLING TYPES
// ============================================

export type SpacingSize = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "8" | "10" | "12" | "16" | "20" | "24";
export type BorderWidth = "0" | "1" | "2" | "4" | "8";
export type BorderRadius = "none" | "sm" | "md" | "lg" | "xl" | "2xl" | "full";
export type TextAlign = "left" | "center" | "right";
export type FontWeight = "normal" | "medium" | "semibold" | "bold";
export type FontSize = "xs" | "sm" | "base" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl";
export type Alignment = "left" | "center" | "right";
export type GridAlign = "start" | "center" | "end" | "stretch";

// ============================================
// CONTAINERS & LAYOUT (with slots)
// ============================================

export type ContainerBlockProps = {
  content: ReactNode;
  padding: SpacingSize;
  margin: SpacingSize;
  align: Alignment;
  borderWidth: BorderWidth;
  borderRadius: BorderRadius;
};

// Grid met aparte kolommen
export type GridBlockProps = {
  col1: ReactNode;
  col2: ReactNode;
  col3: ReactNode;
  col4: ReactNode;
  columns: "2" | "3" | "4";
  gap: SpacingSize;
  padding: SpacingSize;
  alignItems: GridAlign;
  justifyItems: GridAlign;
};

// Columns met 2 kolommen
export type Columns2BlockProps = {
  left: ReactNode;
  right: ReactNode;
  layout: "1/1" | "1/2" | "2/1";
  gap: SpacingSize;
  padding: SpacingSize;
  alignItems: GridAlign;
  justifyItems: GridAlign;
};

// Columns met 3 kolommen
export type Columns3BlockProps = {
  left: ReactNode;
  center: ReactNode;
  right: ReactNode;
  layout: "1/1/1" | "1/2/1" | "2/1/1" | "1/1/2";
  gap: SpacingSize;
  padding: SpacingSize;
  alignItems: GridAlign;
  justifyItems: GridAlign;
};

// ============================================
// SPACING & DIVIDERS
// ============================================

export type SpacerBlockProps = {
  height: SpacingSize;
};

export type DividerBlockProps = {
  thickness: "1" | "2" | "4";
  margin: SpacingSize;
  style: "solid" | "dashed" | "dotted";
};

// ============================================
// TEXT & HEADINGS
// ============================================

export type HeadingBlockProps = {
  text: string;
  level: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  align: TextAlign;
  fontWeight: FontWeight;
  margin: SpacingSize;
};

export type TextBlockProps = {
  content: string;
  fontSize: FontSize;
  fontWeight: FontWeight;
  align: TextAlign;
  lineHeight: "tight" | "normal" | "relaxed" | "loose";
  margin: SpacingSize;
};

export type ListBlockProps = {
  items: string;
  listType: "bullet" | "number" | "check";
  fontSize: FontSize;
  gap: SpacingSize;
  margin: SpacingSize;
};

// ============================================
// INTERACTIVE
// ============================================

export type LinkBlockProps = {
  text: string;
  href: string;
  fontSize: FontSize;
  fontWeight: FontWeight;
  underline: boolean;
};

// ============================================
// MEDIA
// ============================================

export type ImageBlockProps = {
  src: string;
  alt: string;
  objectFit: "cover" | "contain" | "fill" | "none";
  borderRadius: BorderRadius;
  borderWidth: BorderWidth;
  margin: SpacingSize;
};

// ============================================
// CARDS & BOXES (with slots)
// ============================================

export type CardBlockProps = {
  content: ReactNode;
  padding: SpacingSize;
  margin: SpacingSize;
  align: Alignment;
  borderWidth: BorderWidth;
  borderRadius: BorderRadius;
  shadow: "none" | "sm" | "md" | "lg" | "xl";
};

// ============================================
// UNION TYPE FOR PUCK
// ============================================

export type PuckComponentProps = {
  // Containers & Layout
  ContainerBlock: ContainerBlockProps;
  GridBlock: GridBlockProps;
  Columns2Block: Columns2BlockProps;
  Columns3Block: Columns3BlockProps;
  // Spacing & Dividers
  SpacerBlock: SpacerBlockProps;
  DividerBlock: DividerBlockProps;
  // Text & Headings
  HeadingBlock: HeadingBlockProps;
  TextBlock: TextBlockProps;
  ListBlock: ListBlockProps;
  // Interactive
  LinkBlock: LinkBlockProps;
  // Media
  ImageBlock: ImageBlockProps;
  // Cards & Boxes
  CardBlock: CardBlockProps;
};
