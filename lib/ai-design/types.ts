import { Config } from "@measured/puck";

// ============================================
// NESTED COMPONENT TYPE (matches Puck format)
// ============================================

export type NestedComponent = {
  type: string;
  props: Record<string, unknown> & {
    id: string;
    // Slot props for container components
    content?: NestedComponent[];
    items?: NestedComponent[];
    col1?: NestedComponent[];
    col2?: NestedComponent[];
    col3?: NestedComponent[];
    col4?: NestedComponent[];
  };
};

// ============================================
// DESIGN ACTION TYPES (simplified)
// ============================================

export type AddAction = {
  action: "add";
  component: NestedComponent;
};

export type UpdateAction = {
  action: "update";
  id: string;
  props: Record<string, unknown>;
};

export type RemoveAction = {
  action: "remove";
  id: string;
};

export type DesignAction = AddAction | UpdateAction | RemoveAction;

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
