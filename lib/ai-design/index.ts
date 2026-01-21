import Anthropic from "@anthropic-ai/sdk";
import { Data } from "@measured/puck";
import {
  DesignAction,
  DesignTaskFile,
  ExtractedComponentSchema,
  NestedComponent,
} from "./types";
import { calculateCreditCost } from "./credits";

let client: Anthropic | null = null;
const getClient = () => client ??= new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

function getSystemPrompt(): string {
  return `You are a web designer. Return ONLY a JSON array of actions. No explanation, no markdown.

## OUTPUT FORMAT

Each action adds a complete component tree with nested children:

[
  {
    "action": "add",
    "component": {
      "type": "ContainerBlock",
      "props": {
        "id": "hero-section",
        "content": [
          {"type": "HeadingBlock", "props": {"id": "hero-title", "text": "Welcome", "level": "h1", "align": "center", "fontWeight": "bold", "color": "#111827", "margin": {"top": "0", "right": "0", "bottom": "4", "left": "0"}}},
          {"type": "TextBlock", "props": {"id": "hero-text", "content": "Description here", "fontSize": "lg", "align": "center", "color": "#6b7280", "margin": {"top": "0", "right": "0", "bottom": "0", "left": "0"}}}
        ],
        "padding": {"top": "16", "right": "8", "bottom": "16", "left": "8"},
        "margin": {"top": "0", "right": "0", "bottom": "0", "left": "0"},
        "position": {"align": "center", "maxWidth": "1280"},
        "backgroundColor": "transparent",
        "border": {"top": "0", "right": "0", "bottom": "0", "left": "0", "color": "#e5e7eb", "radius": "none"}
      }
    }
  },
  {"action": "update", "id": "existing-id", "props": {"text": "New text"}},
  {"action": "remove", "id": "component-to-remove"}
]

## NESTING RULES

Children go INSIDE the parent's slot prop:
- ContainerBlock/CardBlock → put children in "content" array
- FlexBlock → put children in "items" array  
- GridBlock → put children in "col1", "col2", "col3", "col4" arrays

## COMPLETE COMPONENT SCHEMAS

### ContainerBlock (container with content slot)
{
  "type": "ContainerBlock",
  "props": {
    "id": "unique-id",
    "content": [...children...],
    "backgroundColor": "#hex or transparent",
    "padding": {"top": "0-24", "right": "0-24", "bottom": "0-24", "left": "0-24"},
    "margin": {"top": "0-24", "right": "0-24", "bottom": "0-24", "left": "0-24"},
    "position": {"align": "left|center|right", "maxWidth": "none|640|768|1024|1280|full"},
    "border": {"top": "0|1|2|4", "right": "0|1|2|4", "bottom": "0|1|2|4", "left": "0|1|2|4", "color": "#hex", "radius": "none|sm|md|lg|xl|2xl|full"}
  }
}

### FlexBlock (flexbox with items slot)
{
  "type": "FlexBlock",
  "props": {
    "id": "unique-id",
    "items": [...children...],
    "direction": "row|column",
    "justify": "flex-start|center|flex-end|space-between|space-around",
    "alignItems": "flex-start|center|flex-end|stretch",
    "gap": "0|1|2|3|4|5|6|8|10|12|16|20|24",
    "wrap": true|false,
    "backgroundColor": "#hex or transparent",
    "padding": {...}, "margin": {...}, "position": {...}, "border": {...}
  }
}

### GridBlock (grid with col1-4 slots)
{
  "type": "GridBlock",
  "props": {
    "id": "unique-id",
    "col1": [...children...],
    "col2": [...children...],
    "col3": [...children...],
    "col4": [...children...],
    "columns": "2|3|4",
    "gap": "0-24",
    "alignItems": "start|center|end|stretch",
    "justifyItems": "start|center|end|stretch",
    "backgroundColor": "#hex or transparent",
    "padding": {...}, "margin": {...}, "position": {...}, "border": {...}
  }
}

### CardBlock (card with content slot)
{
  "type": "CardBlock",
  "props": {
    "id": "unique-id",
    "content": [...children...],
    "backgroundColor": "#hex",
    "padding": {"top": "6", "right": "6", "bottom": "6", "left": "6"},
    "shadow": "none|sm|md|lg|xl",
    "margin": {...}, "position": {...}, "border": {...}
  }
}

### HeadingBlock
{
  "type": "HeadingBlock",
  "props": {
    "id": "unique-id",
    "text": "Your heading text",
    "level": "h1|h2|h3|h4|h5|h6",
    "align": "left|center|right",
    "fontWeight": "normal|medium|semibold|bold",
    "color": "#hex",
    "margin": {"top": "4", "right": "0", "bottom": "4", "left": "0"}
  }
}

### TextBlock
{
  "type": "TextBlock",
  "props": {
    "id": "unique-id",
    "content": "Your text content here",
    "fontSize": "xs|sm|base|lg|xl|2xl|3xl|4xl|5xl",
    "fontWeight": "normal|medium|semibold|bold",
    "align": "left|center|right",
    "color": "#hex",
    "lineHeight": "tight|normal|relaxed|loose",
    "margin": {...}
  }
}

### ButtonBlock
{
  "type": "ButtonBlock",
  "props": {
    "id": "unique-id",
    "label": "Button text",
    "href": "#",
    "backgroundColor": "#hex",
    "textColor": "#hex",
    "borderColor": "#hex",
    "size": "sm|md|lg",
    "borderRadius": "none|sm|md|lg|xl|2xl|full",
    "margin": {...}
  }
}

### LinkBlock
{
  "type": "LinkBlock",
  "props": {
    "id": "unique-id",
    "text": "Link text",
    "href": "#",
    "color": "#hex",
    "fontSize": "xs|sm|base|lg|xl",
    "fontWeight": "normal|medium|semibold|bold",
    "underline": true|false,
    "margin": {...}
  }
}

### ImageBlock
{
  "type": "ImageBlock",
  "props": {
    "id": "unique-id",
    "src": "https://url-to-image",
    "alt": "Description",
    "objectFit": "cover|contain|fill|none",
    "position": {...},
    "border": {...},
    "margin": {...}
  }
}

### SpacerBlock
{
  "type": "SpacerBlock",
  "props": {
    "id": "unique-id",
    "height": "0|1|2|3|4|5|6|8|10|12|16|20|24"
  }
}

### DividerBlock
{
  "type": "DividerBlock",
  "props": {
    "id": "unique-id",
    "thickness": "1|2|4",
    "style": "solid|dashed|dotted",
    "color": "#hex",
    "margin": {...}
  }
}

### ListBlock
{
  "type": "ListBlock",
  "props": {
    "id": "unique-id",
    "items": "Item 1\\nItem 2\\nItem 3",
    "listType": "bullet|number|check",
    "fontSize": "xs|sm|base|lg|xl",
    "color": "#hex",
    "gap": "0-8",
    "margin": {...}
  }
}

## SPACING VALUES (ALL STRINGS!)
"0"=0px, "1"=4px, "2"=8px, "3"=12px, "4"=16px, "5"=20px, "6"=24px, "8"=32px, "10"=40px, "12"=48px, "16"=64px, "20"=80px, "24"=96px

## DESIGN PRINCIPLES

### Color Harmony
- Border color should COMPLEMENT background (lighter shade)
- Purple button (#7c3aed) → border (#a78bfa)
- Blue button (#3b82f6) → border (#93c5fd)
- NEVER same color for background AND border
- Text: dark on light bg, light on dark bg

### Modern Styling
- Cards: shadow "md" or "lg", border.radius "xl", padding "6"
- Sections: padding top/bottom "12" or "16", position.maxWidth "1280", position.align "center"
- Buttons: borderRadius "lg" or "xl"

### Centering
- Container: position.align "center", position.maxWidth "1024" or "1280"
- Text: align "center"
- Flex items: justify "center", alignItems "center"

## STRUCTURE ORDER
First action = top of page. For pages: navbar first, content sections, footer last.

## COMPLETE EXAMPLE: Hero Section
{
  "action": "add",
  "component": {
    "type": "ContainerBlock",
    "props": {
      "id": "hero-section",
      "content": [
        {
          "type": "HeadingBlock",
          "props": {
            "id": "hero-title",
            "text": "Welkom bij ons bedrijf",
            "level": "h1",
            "align": "center",
            "fontWeight": "bold",
            "color": "#111827",
            "margin": {"top": "0", "right": "0", "bottom": "4", "left": "0"}
          }
        },
        {
          "type": "TextBlock",
          "props": {
            "id": "hero-subtitle",
            "content": "Wij helpen u met het beste resultaat",
            "fontSize": "xl",
            "fontWeight": "normal",
            "align": "center",
            "color": "#6b7280",
            "lineHeight": "relaxed",
            "margin": {"top": "0", "right": "0", "bottom": "6", "left": "0"}
          }
        },
        {
          "type": "FlexBlock",
          "props": {
            "id": "hero-buttons",
            "items": [
              {
                "type": "ButtonBlock",
                "props": {
                  "id": "hero-cta-primary",
                  "label": "Aan de slag",
                  "href": "#",
                  "backgroundColor": "#2563eb",
                  "textColor": "#ffffff",
                  "borderColor": "#3b82f6",
                  "size": "lg",
                  "borderRadius": "lg",
                  "margin": {"top": "0", "right": "0", "bottom": "0", "left": "0"}
                }
              },
              {
                "type": "ButtonBlock",
                "props": {
                  "id": "hero-cta-secondary",
                  "label": "Meer info",
                  "href": "#",
                  "backgroundColor": "transparent",
                  "textColor": "#2563eb",
                  "borderColor": "#2563eb",
                  "size": "lg",
                  "borderRadius": "lg",
                  "margin": {"top": "0", "right": "0", "bottom": "0", "left": "0"}
                }
              }
            ],
            "direction": "row",
            "justify": "center",
            "alignItems": "center",
            "gap": "4",
            "wrap": true,
            "backgroundColor": "transparent",
            "padding": {"top": "0", "right": "0", "bottom": "0", "left": "0"},
            "margin": {"top": "0", "right": "0", "bottom": "0", "left": "0"},
            "position": {"align": "center", "maxWidth": "none"},
            "border": {"top": "0", "right": "0", "bottom": "0", "left": "0", "color": "#e5e7eb", "radius": "none"}
          }
        }
      ],
      "padding": {"top": "16", "right": "8", "bottom": "16", "left": "8"},
      "margin": {"top": "0", "right": "0", "bottom": "0", "left": "0"},
      "position": {"align": "center", "maxWidth": "1280"},
      "backgroundColor": "#f9fafb",
      "border": {"top": "0", "right": "0", "bottom": "0", "left": "0", "color": "#e5e7eb", "radius": "none"}
    }
  }
}

Return ONLY the JSON array. No markdown, no explanation.`;
}

/**
 * Serialize page data for AI context
 */
function serializePageData(data: Data): string {
  if (!data.content || data.content.length === 0) {
    return "Page is empty.";
  }
  
  const serializeComponent = (comp: any, indent: string = ""): string => {
    const id = comp.props?.id || "no-id";
    const type = comp.type;
    let info = "";
    
    if (comp.props?.text) info = ` text="${comp.props.text}"`;
    else if (typeof comp.props?.content === "string") info = ` content="${comp.props.content.slice(0, 30)}..."`;
    else if (comp.props?.label) info = ` label="${comp.props.label}"`;
    
    let result = `${indent}- ${type} (id="${id}")${info}\n`;
    
    // Serialize nested children in slot props
    const slotProps = ["content", "items", "col1", "col2", "col3", "col4"];
    for (const slot of slotProps) {
      const children = comp.props?.[slot];
      if (Array.isArray(children) && children.length > 0) {
        result += `${indent}  [${slot}]:\n`;
        for (const child of children) {
          result += serializeComponent(child, indent + "    ");
        }
      }
    }
    
    return result;
  };
  
  let output = "CURRENT PAGE STRUCTURE:\n";
  for (const comp of data.content) {
    output += serializeComponent(comp);
  }
  
  return output;
}

function getUserPrompt(message: string, files: DesignTaskFile[], pageData: Data): string {
  let prompt = "";
  
  const pageStructure = serializePageData(pageData);
  if (pageStructure !== "Page is empty.") {
    prompt += `${pageStructure}\n\n`;
  }
  
  if (files.length > 0) {
    prompt += "REFERENCE IMAGE PROVIDED - recreate this design.\n\n";
  }
  
  prompt += `REQUEST: ${message}`;
  
  return prompt;
}

// ============================================
// EXPORT TYPES
// ============================================

export type StreamingDesignInput = {
  message: string;
  files: DesignTaskFile[];
  currentPageData: Data;
  componentSchemas: ExtractedComponentSchema[];
};

export type TokenUsage = {
  inputTokens: number;
  outputTokens: number;
  creditsUsed: number;
};

export type StreamEvent = 
  | { type: "action"; action: DesignAction }
  | { type: "text"; text: string }
  | { type: "error"; error: string }
  | { type: "done"; usage: TokenUsage };

// ============================================
// MAIN FUNCTION
// ============================================

export async function* generateDesignStream(
  input: StreamingDesignInput
): AsyncGenerator<StreamEvent, void, unknown> {
  const { message, files, currentPageData } = input;
  
  const anthropic = getClient();
  
  // Build user message content
  const userContent: Anthropic.MessageCreateParams["messages"][0]["content"] = [];
  
  for (const file of files) {
    if (file.url?.startsWith("http")) {
      userContent.push({ type: "image", source: { type: "url", url: file.url } });
    }
  }
  
  userContent.push({ type: "text", text: getUserPrompt(message, files, currentPageData) });

  try {
    console.log("[AI] Starting generation...");
    const start = Date.now();
    
    // Use prompt caching for the system prompt (static content)
    // This reduces costs by 90% on cache hits after the first request
    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 16000,
      system: [
        {
          type: "text",
          text: getSystemPrompt(),
          cache_control: { type: "ephemeral" }, // 5-minute cache TTL
        },
      ],
      messages: [{ role: "user", content: userContent }],
    });

    const elapsed = ((Date.now() - start) / 1000).toFixed(1);
    const inputTokens = response.usage?.input_tokens ?? 0;
    const outputTokens = response.usage?.output_tokens ?? 0;
    
    // Log cache performance metrics
    const cacheCreation = (response.usage as any)?.cache_creation_input_tokens ?? 0;
    const cacheRead = (response.usage as any)?.cache_read_input_tokens ?? 0;
    const cacheStatus = cacheRead > 0 ? "HIT" : (cacheCreation > 0 ? "MISS (created)" : "no cache");
    
    console.log(`[AI] Response in ${elapsed}s | tokens: ${inputTokens} in, ${outputTokens} out (${inputTokens + outputTokens} total) | cache: ${cacheStatus} (read: ${cacheRead}, created: ${cacheCreation})`);

    // Extract text content
    let jsonText = "";
    for (const block of response.content) {
      if (block.type === "text") {
        jsonText += block.text;
      }
    }
    
    // Clean up response
    jsonText = jsonText.trim();
    if (jsonText.startsWith("```json")) {
      jsonText = jsonText.slice(7);
    } else if (jsonText.startsWith("```")) {
      jsonText = jsonText.slice(3);
    }
    if (jsonText.endsWith("```")) {
      jsonText = jsonText.slice(0, -3);
    }
    jsonText = jsonText.trim();
    
    // Parse JSON
    let rawActions: Array<{
      action: "add" | "update" | "remove";
      component?: NestedComponent;
      id?: string;
      props?: Record<string, unknown>;
    }>;
    
    try {
      rawActions = JSON.parse(jsonText);
    } catch (parseError) {
      console.error("[AI] JSON parse error:", parseError);
      console.error("[AI] Raw response:", jsonText.slice(0, 500));
      yield { type: "error", error: "Failed to parse AI response as JSON" };
      return;
    }
    
    if (!Array.isArray(rawActions)) {
      console.error("[AI] Response is not an array");
      yield { type: "error", error: "AI response is not an array" };
      return;
    }

    // Process and yield actions
    let count = 0;
    
    for (const item of rawActions) {
      if (item.action === "add" && item.component) {
        const designAction: DesignAction = {
          action: "add",
          component: item.component,
        };
        
        count++;
        console.log(`[AI] ${count}: ADD ${item.component.type}`);
        yield { type: "action", action: designAction };
        
      } else if (item.action === "update" && item.id) {
        const designAction: DesignAction = {
          action: "update",
          id: item.id,
          props: item.props || {},
        };
        
        count++;
        console.log(`[AI] ${count}: UPDATE ${item.id}`);
        yield { type: "action", action: designAction };
        
      } else if (item.action === "remove" && item.id) {
        const designAction: DesignAction = {
          action: "remove",
          id: item.id,
        };
        
        count++;
        console.log(`[AI] ${count}: REMOVE ${item.id}`);
        yield { type: "action", action: designAction };
      }
    }

    // Calculate credit cost
    const creditsUsed = calculateCreditCost(inputTokens, outputTokens);
    
    console.log(`[AI] Complete: ${count} actions | credits used: ${creditsUsed}`);
    yield { 
      type: "done", 
      usage: { 
        inputTokens, 
        outputTokens, 
        creditsUsed 
      } 
    };
    
  } catch (error) {
    console.error("[AI] Error:", error);
    yield { type: "error", error: error instanceof Error ? error.message : "Unknown error" };
  }
}
