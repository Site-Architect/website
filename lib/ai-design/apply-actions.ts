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
 * Sanitize a component - ensure props exist and are clean
 */
function sanitizeComponent(comp: unknown): ComponentData | null {
  if (!comp || typeof comp !== "object") return null;
  
  const c = comp as Record<string, unknown>;
  if (!c.type || typeof c.type !== "string") return null;
  
  const cleanProps = sanitizeProps(c.props);
  const existingId = (c.props as Record<string, unknown>)?.id;
  const id = typeof existingId === "string" && existingId.length > 0
    ? existingId
    : `${c.type}-${Math.random().toString(36).slice(2, 10)}`;
  
  return {
    type: c.type,
    props: {
      ...cleanProps,
      id,
    },
  };
}

/**
 * Sanitize entire page data - removes null values that cause errors
 */
function sanitizeData(data: Data): Data {
  const result: Data = {
    root: data.root ? sanitizeProps(data.root) : {},
    content: [],
  };
  
  // Sanitize root content
  if (Array.isArray(data.content)) {
    for (const comp of data.content) {
      const sanitized = sanitizeComponent(comp);
      if (sanitized) {
        result.content.push(sanitized);
      }
    }
  }
  
  // Sanitize zones
  if (data.zones && typeof data.zones === "object") {
    result.zones = {};
    for (const [zoneName, zoneContent] of Object.entries(data.zones)) {
      if (!Array.isArray(zoneContent)) continue;
      result.zones[zoneName] = [];
      for (const comp of zoneContent) {
        const sanitized = sanitizeComponent(comp);
        if (sanitized) {
          result.zones[zoneName].push(sanitized);
        }
      }
    }
  }
  
  return result;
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
  
  // Get or generate ID
  const propsId = safeProps.id;
  const id = typeof propsId === "string" && propsId.length > 0 
    ? propsId 
    : `${action.componentType}-${Math.random().toString(36).slice(2, 10)}`;
  
  // Create component with sanitized props
  const component: ComponentData = {
    type: action.componentType,
    props: {
      ...safeProps,
      id,
    },
  };
  
  // If no zone, add to root content
  if (!action.zone) {
    const content = data.content || [];
    return {
      ...data,
      content: [...content, component],
    };
  }
  
  // Add to zone
  const zones = data.zones || {};
  const zoneContent = zones[action.zone] || [];
  
  console.log(`[Apply] ${action.componentType} → ${action.zone}`);
  
  return {
    ...data,
    zones: {
      ...zones,
      [action.zone]: [...zoneContent, component],
    },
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
