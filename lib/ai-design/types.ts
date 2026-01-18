import { Config, Data } from "@measured/puck";

// ============================================
// DESIGN ACTION TYPES
// ============================================

export type InsertAction = {
  type: "insert";
  componentType: string;
  props: Record<string, unknown>;
  position: number | "end";
  zone?: string;
};

export type RemoveAction = {
  type: "remove";
  componentId: string;
};

export type UpdateAction = {
  type: "update";
  componentId: string;
  props: Record<string, unknown>;
};

export type MoveAction = {
  type: "move";
  componentId: string;
  newPosition: number;
  targetZone?: string;
};

export type DesignAction = InsertAction | RemoveAction | UpdateAction | MoveAction;

// ============================================
// INPUT TYPES
// ============================================

export type DesignTaskFile = {
  id: string;
  name: string;
  url: string;
};

// ============================================
// SCHEMA TYPES (for AI)
// ============================================

export type ExtractedFieldSchema = {
  type: string;
  label?: string;
  options?: { label: string; value: string | number | boolean }[];
};

export type ExtractedComponentSchema = {
  name: string;
  label?: string;
  fields: Record<string, ExtractedFieldSchema>;
  defaultProps?: Record<string, unknown>;
};

// ============================================
// SCHEMA EXTRACTION
// ============================================

export function extractComponentSchemas(config: Config): ExtractedComponentSchema[] {
  const schemas: ExtractedComponentSchema[] = [];

  for (const [name, comp] of Object.entries(config.components)) {
    const fields: Record<string, ExtractedFieldSchema> = {};
    
    if (comp.fields) {
      for (const [fieldName, field] of Object.entries(comp.fields)) {
        const f = field as any;
        fields[fieldName] = {
          type: f.type || "text",
          label: f.label,
          options: f.options,
        };
      }
    }

    schemas.push({
      name,
      label: comp.label,
      fields,
      defaultProps: comp.defaultProps,
    });
  }

  return schemas;
}
