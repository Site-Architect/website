import Anthropic from "@anthropic-ai/sdk";
import { Data } from "@measured/puck";
import {
  DesignAction,
  DesignTaskFile,
  ExtractedComponentSchema,
} from "./types";

let client: Anthropic | null = null;
const getClient = () => client ??= new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

function getSystemPrompt(): string {
  return `You are a web designer. Return ONLY a JSON array of actions. No explanation, no markdown.

## OUTPUT FORMAT
[
  {"action":"add","type":"ComponentType","id":"unique-id","props":{...}},
  {"action":"add","type":"ComponentType","id":"child-id","parentId":"parent-id","slot":"slotName","props":{...}},
  {"action":"update","id":"existing-id","props":{...}},
  {"action":"remove","id":"component-id"}
]

## NESTING
Create parent FIRST, then children with parentId + slot:
- ContainerBlock/CardBlock → slot: "content"
- FlexBlock → slot: "items"
- GridBlock → slot: "col1" | "col2" | "col3" | "col4"

## COMPONENT SCHEMAS (EXACT TYPES - ALL VALUES ARE STRINGS!)

### ContainerBlock
{
  "backgroundColor": "#hex",
  "padding": {"top":"0","right":"0","bottom":"0","left":"0"},
  "margin": {"top":"0","right":"0","bottom":"0","left":"0"},
  "position": {"align":"left|center|right","maxWidth":"none|640|768|1024|1280|full"},
  "border": {"top":"0|1|2|4","right":"0|1|2|4","bottom":"0|1|2|4","left":"0|1|2|4","color":"#hex","radius":"none|sm|md|lg|xl|2xl|full"}
}
Default: padding all "4", backgroundColor "transparent"

### FlexBlock
{
  "direction": "row|column",
  "justify": "flex-start|center|flex-end|space-between|space-around",
  "alignItems": "flex-start|center|flex-end|stretch",
  "gap": "0|1|2|3|4|5|6|8|10|12|16|20|24",
  "wrap": true|false,
  "backgroundColor": "#hex",
  "padding": {...}, "margin": {...}, "position": {...}, "border": {...}
}
Default: direction "row", justify "flex-start", alignItems "center", gap "4"

### GridBlock
{
  "columns": "2|3|4",
  "gap": "0|1|2|3|4|5|6|8|10|12|16|20|24",
  "alignItems": "start|center|end|stretch",
  "justifyItems": "start|center|end|stretch",
  "backgroundColor": "#hex",
  "padding": {...}, "margin": {...}, "position": {...}, "border": {...}
}
Default: columns "2", gap "4"

### CardBlock
{
  "backgroundColor": "#hex",
  "padding": {"top":"6","right":"6","bottom":"6","left":"6"},
  "shadow": "none|sm|md|lg|xl",
  "margin": {...}, "position": {...}, "border": {...}
}
Default: backgroundColor "#ffffff", padding all "6", shadow "md", border.radius "lg"

### HeadingBlock
{
  "text": "Your heading text",
  "level": "h1|h2|h3|h4|h5|h6",
  "align": "left|center|right",
  "fontWeight": "normal|medium|semibold|bold",
  "color": "#hex",
  "margin": {"top":"4","right":"0","bottom":"4","left":"0"}
}
Default: level "h2", align "left", fontWeight "bold", color "#111827"

### TextBlock
{
  "content": "Your text content",
  "fontSize": "xs|sm|base|lg|xl|2xl|3xl|4xl|5xl",
  "fontWeight": "normal|medium|semibold|bold",
  "align": "left|center|right",
  "color": "#hex",
  "lineHeight": "tight|normal|relaxed|loose",
  "margin": {...}
}
Default: fontSize "base", fontWeight "normal", color "#374151", lineHeight "relaxed"

### ButtonBlock
{
  "label": "Button text",
  "href": "#url",
  "backgroundColor": "#hex",
  "textColor": "#hex",
  "borderColor": "#hex",
  "size": "sm|md|lg",
  "borderRadius": "none|sm|md|lg|xl|2xl|full",
  "margin": {...}
}
Default: backgroundColor "#111827", textColor "#ffffff", borderColor "#111827", size "md", borderRadius "md"

### LinkBlock
{
  "text": "Link text",
  "href": "#url",
  "color": "#hex",
  "fontSize": "xs|sm|base|lg|xl",
  "fontWeight": "normal|medium|semibold|bold",
  "underline": true|false,
  "margin": {...}
}
Default: color "#2563eb", fontSize "base", underline true

### ImageBlock
{
  "src": "https://url-to-image",
  "alt": "Description",
  "objectFit": "cover|contain|fill|none",
  "position": {...},
  "border": {...},
  "margin": {...}
}
Default: objectFit "cover", use "https://placehold.co/800x400" for placeholders

### SpacerBlock
{
  "height": "0|1|2|3|4|5|6|8|10|12|16|20|24"
}
Default: height "8"

### DividerBlock
{
  "thickness": "1|2|4",
  "style": "solid|dashed|dotted",
  "color": "#hex",
  "margin": {...}
}
Default: thickness "1", style "solid", color "#d1d5db"

### ListBlock
{
  "items": "Item 1\\nItem 2\\nItem 3",
  "listType": "bullet|number|check",
  "fontSize": "xs|sm|base|lg|xl",
  "color": "#hex",
  "gap": "0|1|2|3|4|5|6|8",
  "margin": {...}
}
Default: listType "bullet", fontSize "base", gap "2"

## SPACING VALUES (ALL STRINGS!)
"0"=0px, "1"=4px, "2"=8px, "3"=12px, "4"=16px, "5"=20px, "6"=24px, "8"=32px, "10"=40px, "12"=48px, "16"=64px, "20"=80px, "24"=96px

## DESIGN PRINCIPLES

### Color Harmony
- Border color should COMPLEMENT background:
  - Purple button (#7c3aed) → lighter border (#a78bfa)
  - Blue button (#3b82f6) → lighter border (#93c5fd)
  - Dark bg (#1f2937) → lighter border (#374151)
- NEVER same color for background AND border
- Text: dark on light, light on dark

### Modern Styling
- Cards: shadow "md", border.radius "xl", padding all "6"
- Sections: padding top/bottom "16", position.maxWidth "1280", position.align "center"
- Buttons: borderRadius "lg" or "xl"

### Centering
- Container: position.align "center", position.maxWidth "1024"
- Text: align "center"
- Flex items: justify "center", alignItems "center"

## EDITING EXISTING PAGES
The current page structure is provided. Use existing IDs to:
- Add inside: parentId = existing container's id
- Update: action "update" with component id
- Remove: action "remove" with component id

## ORDER
First action = top of page. For full page: navbar first, footer last.

Return ONLY the JSON array.`;
}

/**
 * Serialize page data into a readable format for the AI
 */
function serializePageData(data: Data): string {
  const lines: string[] = [];
  
  // Serialize root content
  if (data.content && data.content.length > 0) {
    lines.push("ROOT COMPONENTS:");
    for (const comp of data.content) {
      const id = (comp.props as Record<string, unknown>)?.id || "no-id";
      lines.push(`  - ${comp.type} (id="${id}")`);
    }
  }
  
  // Serialize zones (nested content)
  if (data.zones && Object.keys(data.zones).length > 0) {
    lines.push("\nNESTED COMPONENTS:");
    for (const [zoneName, zoneContent] of Object.entries(data.zones)) {
      if (Array.isArray(zoneContent) && zoneContent.length > 0) {
        lines.push(`  ${zoneName}:`);
        for (const comp of zoneContent) {
          const id = (comp.props as Record<string, unknown>)?.id || "no-id";
          const props = comp.props as Record<string, unknown>;
          // Show key props for context
          let info = "";
          if (props.text) info = ` text="${props.text}"`;
          else if (props.content) info = ` content="${String(props.content).slice(0, 30)}..."`;
          else if (props.label) info = ` label="${props.label}"`;
          else if (props.src) info = ` src="..."`;
          lines.push(`    - ${comp.type} (id="${id}")${info}`);
        }
      }
    }
  }
  
  return lines.length > 0 ? lines.join("\n") : "Page is empty - no components yet.";
}

function getUserPrompt(message: string, files: DesignTaskFile[], pageData: Data): string {
  let prompt = "";
  
  // Show current page structure if not empty
  const pageStructure = serializePageData(pageData);
  if (pageStructure !== "Page is empty - no components yet.") {
    prompt += `CURRENT PAGE:\n${pageStructure}\n\n`;
  }
  
  if (files.length > 0) {
    prompt += "IMAGE PROVIDED - recreate this design.\n\n";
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

export type StreamEvent = 
  | { type: "action"; action: DesignAction }
  | { type: "text"; text: string }
  | { type: "error"; error: string }
  | { type: "done" };

// ============================================
// MAIN FUNCTION
// ============================================

export async function* generateDesignStream(
  input: StreamingDesignInput
): AsyncGenerator<StreamEvent, void, unknown> {
  const { message, files, currentPageData } = input;
  
  const anthropic = getClient();
  
  // Build initial user message
  const initialContent: Anthropic.MessageCreateParams["messages"][0]["content"] = [];
  
  for (const file of files) {
    if (file.url?.startsWith("http")) {
      initialContent.push({ type: "image", source: { type: "url", url: file.url } });
    }
  }
  
  initialContent.push({ type: "text", text: getUserPrompt(message, files, currentPageData) });

  try {
    console.log("[AI] Starting generation...");
    const start = Date.now();
    
    // Single API call - JSON response (no tools = fewer tokens)
    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 20000,
      system: getSystemPrompt(),
      messages: [{ role: "user", content: initialContent }],
    });

    const elapsed = ((Date.now() - start) / 1000).toFixed(1);
    const inputTokens = response.usage?.input_tokens ?? 0;
    const outputTokens = response.usage?.output_tokens ?? 0;
    
    console.log(`[AI] Response in ${elapsed}s | tokens: ${inputTokens} in, ${outputTokens} out (${inputTokens + outputTokens} total)`);

    // Extract text content
    let jsonText = "";
    for (const block of response.content) {
      if (block.type === "text") {
        jsonText += block.text;
      }
    }
    
    // Clean up the response - remove markdown code blocks if present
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
    let actions: Array<{
      action: "add" | "update" | "remove";
      type?: string;
      id: string;
      parentId?: string;
      slot?: string;
      props?: Record<string, unknown>;
    }>;
    
    try {
      actions = JSON.parse(jsonText);
    } catch (parseError) {
      console.error("[AI] JSON parse error:", parseError);
      console.error("[AI] Raw response:", jsonText.slice(0, 500));
      yield { type: "error", error: "Failed to parse AI response as JSON" };
      return;
    }
    
    if (!Array.isArray(actions)) {
      console.error("[AI] Response is not an array");
      yield { type: "error", error: "AI response is not an array" };
      return;
    }

    // Process actions
    let count = 0;
    
    for (const item of actions) {
      if (item.action === "add" && item.type && item.id) {
        let zone: string | undefined;
        if (item.parentId && item.slot) {
          zone = `${item.parentId}:${item.slot}`;
        }
        
        const designAction: DesignAction = {
          type: "insert",
          componentType: item.type,
          props: { ...item.props, id: item.id },
          position: "end",
          zone,
        };
        
        count++;
        console.log(`[AI] ${count}: ADD ${item.type} ${zone ? `→ ${zone}` : "(root)"}`);
        yield { type: "action", action: designAction };
        
      } else if (item.action === "update" && item.id) {
        const designAction: DesignAction = {
          type: "update",
          componentId: item.id,
          props: item.props || {},
        };
        
        count++;
        console.log(`[AI] ${count}: UPDATE ${item.id}`);
        yield { type: "action", action: designAction };
        
      } else if (item.action === "remove" && item.id) {
        const designAction: DesignAction = {
          type: "remove",
          componentId: item.id,
        };
        
        count++;
        console.log(`[AI] ${count}: REMOVE ${item.id}`);
        yield { type: "action", action: designAction };
      }
    }

    console.log(`[AI] ✓ Complete: ${count} actions`);
    yield { type: "done" };
    
  } catch (error) {
    console.error("[AI] Error:", error);
    yield { type: "error", error: error instanceof Error ? error.message : "Unknown error" };
  }
}
