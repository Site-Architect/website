import { Data, ComponentData } from "@measured/puck";
import { DesignAction, NestedComponent } from "./types";

// ============================================
// VALID COMPONENT TYPES
// ============================================

const VALID_TYPES = new Set([
  "ContainerBlock", "GridBlock", "FlexBlock", "CardBlock",
  "SpacerBlock", "DividerBlock", 
  "HeadingBlock", "TextBlock", "ListBlock",
  "ButtonBlock", "LinkBlock",
  "ImageBlock"
]);

// Slot prop names for each container component
const SLOT_PROPS: Record<string, string[]> = {
  ContainerBlock: ["content"],
  CardBlock: ["content"],
  FlexBlock: ["items"],
  GridBlock: ["col1", "col2", "col3", "col4"],
};

// ============================================
// DEFAULT PROP STRUCTURES
// ============================================

const DEFAULT_SPACING = { top: "0", right: "0", bottom: "0", left: "0" };
const DEFAULT_BORDER = { top: "0", right: "0", bottom: "0", left: "0", color: "#e5e7eb", radius: "none" };
const DEFAULT_POSITION = { align: "left", maxWidth: "none" };

const COMPONENT_DEFAULTS: Record<string, Record<string, unknown>> = {
  ContainerBlock: {
    content: [],
    position: DEFAULT_POSITION,
    padding: { top: "4", right: "4", bottom: "4", left: "4" },
    margin: DEFAULT_SPACING,
    backgroundColor: "transparent",
    border: DEFAULT_BORDER,
  },
  GridBlock: {
    col1: [],
    col2: [],
    col3: [],
    col4: [],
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
    items: [],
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
    content: [],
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

// Nested prop keys that need deep merging
const NESTED_PROP_KEYS = new Set(["padding", "margin", "border", "position"]);

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Generate a unique ID for a component
 */
function generateId(type: string): string {
  return `${type}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Normalize props by merging with component defaults
 */
function normalizeProps(componentType: string, props: Record<string, unknown>): Record<string, unknown> {
  const defaults = COMPONENT_DEFAULTS[componentType] || {};
  const result: Record<string, unknown> = { ...defaults };
  
  for (const [key, value] of Object.entries(props)) {
    if (value === null || value === undefined) continue;
    
    // Skip slot props - they're handled separately
    if (SLOT_PROPS[componentType]?.includes(key)) {
      continue;
    }
    
    if (NESTED_PROP_KEYS.has(key) && typeof value === "object" && !Array.isArray(value)) {
      const defaultNested = (defaults[key] as Record<string, unknown>) || {};
      result[key] = { ...defaultNested, ...(value as Record<string, unknown>) };
    } else {
      result[key] = value;
    }
  }
  
  return result;
}

/**
 * Build a Puck ComponentData from a NestedComponent (recursive)
 */
function buildComponent(nested: NestedComponent): ComponentData | null {
  if (!nested || !nested.type) {
    console.warn("[Apply] Invalid component: missing type");
    return null;
  }
  
  if (!VALID_TYPES.has(nested.type)) {
    console.warn(`[Apply] Invalid type: ${nested.type}`);
    return null;
  }
  
  const props = nested.props || {};
  const id = typeof props.id === "string" && props.id.length > 0 
    ? props.id 
    : generateId(nested.type);
  
  // Normalize non-slot props
  const normalizedProps = normalizeProps(nested.type, props);
  normalizedProps.id = id;
  
  // Process slot props (recursively build children)
  const slots = SLOT_PROPS[nested.type] || [];
  for (const slotName of slots) {
    const slotContent = props[slotName];
    if (Array.isArray(slotContent)) {
      const builtChildren: ComponentData[] = [];
      for (const child of slotContent) {
        const builtChild = buildComponent(child as NestedComponent);
        if (builtChild) {
          builtChildren.push(builtChild);
        }
      }
      normalizedProps[slotName] = builtChildren;
    } else {
      // Initialize empty slot
      normalizedProps[slotName] = [];
    }
  }
  
  return {
    type: nested.type,
    props: normalizedProps as { [x: string]: any; id: string },
  };
}

/**
 * Find a component by ID in an array (recursive search through slots)
 */
function findComponentById(
  components: ComponentData[],
  targetId: string
): { component: ComponentData; parent: ComponentData[]; index: number } | null {
  for (let i = 0; i < components.length; i++) {
    const comp = components[i];
    const compId = (comp.props as Record<string, unknown>)?.id;
    
    if (compId === targetId) {
      return { component: comp, parent: components, index: i };
    }
    
    // Search in slots
    const slots = SLOT_PROPS[comp.type] || [];
    for (const slotName of slots) {
      const slotContent = (comp.props as Record<string, unknown>)?.[slotName];
      if (Array.isArray(slotContent)) {
        const found = findComponentById(slotContent as ComponentData[], targetId);
        if (found) return found;
      }
    }
  }
  
  return null;
}

/**
 * Update a component's props by ID (recursive)
 */
function updateComponentInArray(
  components: ComponentData[],
  targetId: string,
  newProps: Record<string, unknown>
): ComponentData[] {
  return components.map(comp => {
    const compId = (comp.props as Record<string, unknown>)?.id;
    
    if (compId === targetId) {
      // Found it - merge props
      const existingProps = comp.props as Record<string, unknown>;
      const mergedProps = normalizeProps(comp.type, { ...existingProps, ...newProps });
      mergedProps.id = targetId;
      
      // Preserve slot content
      const slots = SLOT_PROPS[comp.type] || [];
      for (const slotName of slots) {
        if (existingProps[slotName]) {
          mergedProps[slotName] = existingProps[slotName];
        }
      }
      
      console.log(`[Apply] Updated: ${targetId}`);
      return { ...comp, props: mergedProps as { [x: string]: any; id: string } };
    }
    
    // Recurse into slots
    const slots = SLOT_PROPS[comp.type] || [];
    let updated = false;
    const newCompProps = { ...(comp.props as Record<string, unknown>) };
    
    for (const slotName of slots) {
      const slotContent = newCompProps[slotName];
      if (Array.isArray(slotContent)) {
        const updatedSlot = updateComponentInArray(slotContent as ComponentData[], targetId, newProps);
        if (updatedSlot !== slotContent) {
          newCompProps[slotName] = updatedSlot;
          updated = true;
        }
      }
    }
    
    if (updated) {
      return { ...comp, props: newCompProps as { [x: string]: any; id: string } };
    }
    
    return comp;
  });
}

/**
 * Remove a component by ID (recursive)
 */
function removeComponentFromArray(
  components: ComponentData[],
  targetId: string
): ComponentData[] {
  const result: ComponentData[] = [];
  
  for (const comp of components) {
    const compId = (comp.props as Record<string, unknown>)?.id;
    
    if (compId === targetId) {
      console.log(`[Apply] Removed: ${targetId}`);
      continue; // Skip this component
    }
    
    // Recurse into slots
    const slots = SLOT_PROPS[comp.type] || [];
    const newCompProps = { ...(comp.props as Record<string, unknown>) };
    
    for (const slotName of slots) {
      const slotContent = newCompProps[slotName];
      if (Array.isArray(slotContent)) {
        newCompProps[slotName] = removeComponentFromArray(slotContent as ComponentData[], targetId);
      }
    }
    
    result.push({ ...comp, props: newCompProps as { [x: string]: any; id: string } });
  }
  
  return result;
}

// ============================================
// APPLY ACTIONS
// ============================================

/**
 * Apply a single design action to the page data
 */
export function applySingleAction(data: Data, action: DesignAction): Data {
  try {
    if (!action || typeof action !== "object") {
      console.warn("[Apply] Invalid action object");
      return data;
    }
    
    // Ensure data has required structure
    const safeData: Data = {
      root: data.root || {},
      content: Array.isArray(data.content) ? [...data.content] : [],
      zones: {}, // Always empty - nesting is via props
    };
    
    if (action.action === "add") {
      // Build the component tree
      const component = buildComponent(action.component);
      if (!component) {
        console.warn("[Apply] Failed to build component");
        return data;
      }
      
      console.log(`[Apply] Added: ${action.component.type} (${(component.props as Record<string, unknown>).id})`);
      
      return {
        ...safeData,
        content: [...safeData.content, component],
      };
    }
    
    if (action.action === "update") {
      if (!action.id) {
        console.warn("[Apply] Update: missing id");
        return data;
      }
      
      return {
        ...safeData,
        content: updateComponentInArray(safeData.content, action.id, action.props || {}),
      };
    }
    
    if (action.action === "remove") {
      if (!action.id) {
        console.warn("[Apply] Remove: missing id");
        return data;
      }
      
      return {
        ...safeData,
        content: removeComponentFromArray(safeData.content, action.id),
      };
    }
    
    console.warn(`[Apply] Unknown action: ${(action as DesignAction).action}`);
    return data;
    
  } catch (error) {
    console.error("[Apply] Error:", error);
    return data;
  }
}

/**
 * Apply multiple actions sequentially
 */
export function applyActions(data: Data, actions: DesignAction[]): Data {
  if (!Array.isArray(actions)) {
    console.warn("[Apply] Actions is not an array");
    return data;
  }
  
  let result = data;
  
  for (const action of actions) {
    result = applySingleAction(result, action);
  }
  
  return result;
}
