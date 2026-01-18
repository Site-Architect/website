import { Data, ComponentData } from "@measured/puck";
import { DesignAction, InsertAction, UpdateAction, RemoveAction } from "./types";

// Valid component types
const VALID_TYPES = new Set([
  "ContainerBlock", "GridBlock", "FlexBlock", "CardBlock",
  "SpacerBlock", "DividerBlock", 
  "HeadingBlock", "TextBlock", "ListBlock",
  "ButtonBlock", "LinkBlock",
  "ImageBlock"
]);

// ============================================
// DEFAULT PROP STRUCTURES
// ============================================

const DEFAULT_SPACING = { top: "0", right: "0", bottom: "0", left: "0" };
const DEFAULT_BORDER = { top: "0", right: "0", bottom: "0", left: "0", color: "#e5e7eb", radius: "none" };
const DEFAULT_POSITION = { align: "left", maxWidth: "none" };

const COMPONENT_DEFAULTS: Record<string, Record<string, unknown>> = {
  ContainerBlock: {
    position: DEFAULT_POSITION,
    padding: { top: "4", right: "4", bottom: "4", left: "4" },
    margin: DEFAULT_SPACING,
    backgroundColor: "transparent",
    border: DEFAULT_BORDER,
  },
  GridBlock: {
    columns: "2",
    gap: "4",
    position: DEFAULT_POSITION,
    padding: DEFAULT_SPACING,
    margin: DEFAULT_SPACING,
    alignItems: "stretch",
    justifyItems: "stretch",
    backgroundColor: "transparent",
    border: DEFAULT_BORDER,
  },
  FlexBlock: {
    direction: "row",
    justify: "flex-start",
    alignItems: "center",
    gap: "4",
    wrap: false,
    position: DEFAULT_POSITION,
    padding: DEFAULT_SPACING,
    margin: DEFAULT_SPACING,
    backgroundColor: "transparent",
    border: DEFAULT_BORDER,
  },
  CardBlock: {
    position: DEFAULT_POSITION,
    padding: { top: "6", right: "6", bottom: "6", left: "6" },
    margin: DEFAULT_SPACING,
    backgroundColor: "#ffffff",
    border: { top: "1", right: "1", bottom: "1", left: "1", color: "#e5e7eb", radius: "lg" },
    shadow: "md",
  },
  SpacerBlock: {
    height: "8",
  },
  DividerBlock: {
    thickness: "1",
    style: "solid",
    color: "#d1d5db",
    margin: { top: "4", right: "0", bottom: "4", left: "0" },
  },
  HeadingBlock: {
    text: "Koptekst",
    level: "h2",
    align: "left",
    fontWeight: "bold",
    color: "#111827",
    margin: { top: "4", right: "0", bottom: "4", left: "0" },
  },
  TextBlock: {
    content: "Uw tekst hier",
    fontSize: "base",
    fontWeight: "normal",
    align: "left",
    color: "#374151",
    lineHeight: "relaxed",
    margin: { top: "4", right: "0", bottom: "4", left: "0" },
  },
  ListBlock: {
    items: "Eerste item\nTweede item\nDerde item",
    listType: "bullet",
    fontSize: "base",
    color: "#374151",
    gap: "2",
    margin: { top: "4", right: "0", bottom: "4", left: "0" },
  },
  ButtonBlock: {
    label: "Klik hier",
    href: "#",
    backgroundColor: "#111827",
    textColor: "#ffffff",
    borderColor: "#111827",
    size: "md",
    borderRadius: "md",
    margin: DEFAULT_SPACING,
  },
  LinkBlock: {
    text: "Klik hier",
    href: "#",
    color: "#2563eb",
    fontSize: "base",
    fontWeight: "normal",
    underline: true,
    margin: DEFAULT_SPACING,
  },
  ImageBlock: {
    src: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800",
    alt: "Afbeelding",
    objectFit: "cover",
    position: DEFAULT_POSITION,
    border: { top: "0", right: "0", bottom: "0", left: "0", color: "#e5e7eb", radius: "md" },
    margin: DEFAULT_SPACING,
  },
};

// Nested prop keys that need special merging
const NESTED_PROP_KEYS = new Set(["padding", "margin", "border", "position"]);

// Components that have slots (need zone initialization)
const COMPONENT_SLOTS: Record<string, string[]> = {
  ContainerBlock: ["content"],
  CardBlock: ["content"],
  FlexBlock: ["items"],
  GridBlock: ["col1", "col2", "col3", "col4"],
};

/**
 * Normalize props by merging with component defaults
 * Ensures all nested objects have complete structure
 */
function normalizeProps(componentType: string, props: Record<string, unknown>): Record<string, unknown> {
  const defaults = COMPONENT_DEFAULTS[componentType] || {};
  const result: Record<string, unknown> = { ...defaults };
  
  for (const [key, value] of Object.entries(props)) {
    if (value === null || value === undefined) {
      continue; // Skip null/undefined, keep default
    }
    
    if (NESTED_PROP_KEYS.has(key) && typeof value === "object" && !Array.isArray(value)) {
      // Merge nested objects with their defaults
      const defaultNested = (defaults[key] as Record<string, unknown>) || {};
      result[key] = { ...defaultNested, ...(value as Record<string, unknown>) };
    } else {
      result[key] = value;
    }
  }
  
  return result;
}

/**
 * Sanitize props - remove nulls, ensure object
 */
function sanitizeProps(props: unknown): Record<string, unknown> {
  if (!props || typeof props !== "object" || Array.isArray(props)) {
    return {};
  }
  
  const result: Record<string, unknown> = {};
  
  for (const [key, value] of Object.entries(props as Record<string, unknown>)) {
    if (value === null || value === undefined) continue;
    if (typeof value === "function") continue;
    
    if (typeof value === "object" && !Array.isArray(value)) {
      result[key] = sanitizeProps(value);
    } else {
      result[key] = value;
    }
  }
  
  return result;
}

/**
 * Sanitize a component - ensure props exist, are clean, and normalized
 */
function sanitizeComponent(comp: unknown): ComponentData | null {
  if (!comp || typeof comp !== "object") return null;
  
  const c = comp as Record<string, unknown>;
  if (!c.type || typeof c.type !== "string") return null;
  
  const cleanProps = sanitizeProps(c.props);
  
  // Normalize props with defaults for this component type
  const normalizedProps = normalizeProps(c.type, cleanProps);
  
  const existingId = cleanProps.id;
  const id = typeof existingId === "string" && existingId.length > 0
    ? existingId
    : `${c.type}-${Math.random().toString(36).slice(2, 10)}`;
  
  return {
    type: c.type,
    props: {
      ...normalizedProps,
      id,
    },
  };
}

/**
 * Sanitize entire page data - removes null values that cause errors
 * Also initializes zones for container components
 */
function sanitizeData(data: Data): Data {
  const result: Data = {
    root: data.root ? sanitizeProps(data.root) : {},
    content: [],
    zones: {},
  };
  
  // Copy existing zones first
  if (data.zones && typeof data.zones === "object") {
    for (const [zoneName, zoneContent] of Object.entries(data.zones)) {
      if (!Array.isArray(zoneContent)) {
        result.zones![zoneName] = [];
        continue;
      }
      result.zones![zoneName] = [];
      for (const comp of zoneContent) {
        const sanitized = sanitizeComponent(comp);
        if (sanitized) {
          result.zones![zoneName].push(sanitized);
          // Initialize zones for nested containers
          initializeZonesForComponent(sanitized, result.zones!);
        }
      }
    }
  }
  
  // Sanitize root content
  if (Array.isArray(data.content)) {
    for (const comp of data.content) {
      const sanitized = sanitizeComponent(comp);
      if (sanitized) {
        result.content.push(sanitized);
        // Initialize zones for this component's slots
        initializeZonesForComponent(sanitized, result.zones!);
      }
    }
  }
  
  return result;
}

/**
 * Initialize empty zones for a component's slots if they don't exist
 */
function initializeZonesForComponent(comp: ComponentData, zones: Record<string, ComponentData[]>): void {
  const slots = COMPONENT_SLOTS[comp.type];
  if (!slots) return;
  
  const compId = (comp.props as Record<string, unknown>)?.id;
  if (!compId || typeof compId !== "string") return;
  
  for (const slot of slots) {
    const zoneKey = `${compId}:${slot}`;
    if (!zones[zoneKey]) {
      zones[zoneKey] = [];
    }
  }
}

/**
 * Apply insert action - supports zones for nesting
 */
function applyInsert(data: Data, action: InsertAction): Data {
  // Validate action has required fields
  if (!action || !action.componentType) {
    console.warn("[Apply] Invalid action: missing componentType");
    return data;
  }
  
  // Validate component type
  if (!VALID_TYPES.has(action.componentType)) {
    console.warn(`[Apply] Invalid type: ${action.componentType}`);
    return data;
  }
  
  // Safely get props (might be undefined)
  const safeProps = sanitizeProps(action.props);
  
  // Normalize props with component defaults
  const normalizedProps = normalizeProps(action.componentType, safeProps);
  
  // Get or generate ID
  const propsId = normalizedProps.id;
  const id = typeof propsId === "string" && propsId.length > 0 
    ? propsId 
    : `${action.componentType}-${Math.random().toString(36).slice(2, 10)}`;
  
  // Create component with normalized props
  const component: ComponentData = {
    type: action.componentType,
    props: {
      ...normalizedProps,
      id,
    },
  };
  
  // Initialize zones for this component's slots (if any)
  let updatedZones = { ...(data.zones || {}) };
  const slots = COMPONENT_SLOTS[action.componentType];
  if (slots) {
    for (const slot of slots) {
      const zoneKey = `${id}:${slot}`;
      if (!updatedZones[zoneKey]) {
        updatedZones[zoneKey] = [];
      }
    }
  }
  
  // If no zone, add to root content
  if (!action.zone) {
    const content = data.content || [];
    return {
      ...data,
      content: [...content, component],
      zones: updatedZones,
    };
  }
  
  // Add to zone
  const zoneContent = updatedZones[action.zone] || [];
  updatedZones[action.zone] = [...zoneContent, component];
  
  console.log(`[Apply] ${action.componentType} → ${action.zone}`);
  
  return {
    ...data,
    zones: updatedZones,
  };
}

/**
 * Find and update a component by ID (searches root and all zones)
 */
function applyUpdate(data: Data, action: UpdateAction): Data {
  if (!action.componentId) {
    console.warn("[Apply] Update: missing componentId");
    return data;
  }
  
  const updateProps = sanitizeProps(action.props);
  
  // Helper to update component in array
  const updateInArray = (arr: ComponentData[]): ComponentData[] => {
    return arr.map(comp => {
      const compId = (comp.props as Record<string, unknown>)?.id;
      if (compId === action.componentId) {
        console.log(`[Apply] Updated ${action.componentId}`);
        return {
          ...comp,
          props: {
            ...sanitizeProps(comp.props),
            ...updateProps,
            id: action.componentId, // Preserve ID
          },
        };
      }
      return comp;
    });
  };
  
  // Update in root content
  const newContent = updateInArray(data.content || []);
  
  // Update in zones
  const newZones: Record<string, ComponentData[]> = {};
  if (data.zones) {
    for (const [zoneName, zoneContent] of Object.entries(data.zones)) {
      newZones[zoneName] = updateInArray(zoneContent || []);
    }
  }
  
  return {
    ...data,
    content: newContent,
    zones: newZones,
  };
}

/**
 * Find and remove a component by ID
 */
function applyRemove(data: Data, action: RemoveAction): Data {
  if (!action.componentId) {
    console.warn("[Apply] Remove: missing componentId");
    return data;
  }
  
  // Helper to filter out component from array
  const filterArray = (arr: ComponentData[]): ComponentData[] => {
    return arr.filter(comp => {
      const compId = (comp.props as Record<string, unknown>)?.id;
      if (compId === action.componentId) {
        console.log(`[Apply] Removed ${action.componentId}`);
        return false;
      }
      return true;
    });
  };
  
  // Remove from root content
  const newContent = filterArray(data.content || []);
  
  // Remove from zones
  const newZones: Record<string, ComponentData[]> = {};
  if (data.zones) {
    for (const [zoneName, zoneContent] of Object.entries(data.zones)) {
      newZones[zoneName] = filterArray(zoneContent || []);
    }
  }
  
  return {
    ...data,
    content: newContent,
    zones: newZones,
  };
}

/**
 * Apply a single action with full error handling
 */
export function applySingleAction(data: Data, action: DesignAction): Data {
  try {
    if (!action || typeof action !== "object") {
      console.warn("[Apply] Invalid action object");
      return data;
    }
    
    // First sanitize the existing data to remove null values
    const cleanData = sanitizeData(data);
    
    if (action.type === "insert") {
      return applyInsert(cleanData, action);
    }
    
    if (action.type === "update") {
      return applyUpdate(cleanData, action);
    }
    
    if (action.type === "remove") {
      return applyRemove(cleanData, action);
    }
    
    console.warn(`[Apply] Unsupported action type: ${(action as DesignAction).type}`);
    return cleanData;
  } catch (error) {
    console.error("[Apply] Error applying action:", error);
    return data;
  }
}

/**
 * Apply multiple actions
 */
export function applyActions(data: Data, actions: DesignAction[]): Data {
  if (!Array.isArray(actions)) {
    console.warn("[Apply] Actions is not an array");
    return data;
  }
  
  // First sanitize the existing data
  let result = sanitizeData(data);
  
  for (const action of actions) {
    try {
      if (action?.type === "insert") {
        result = applyInsert(result, action);
      } else if (action?.type === "update") {
        result = applyUpdate(result, action);
      } else if (action?.type === "remove") {
        result = applyRemove(result, action);
      }
    } catch (error) {
      console.error("[Apply] Error in action:", error);
    }
  }
  
  return result;
}
