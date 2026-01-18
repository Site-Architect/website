import Anthropic from "@anthropic-ai/sdk";
import { Data } from "@measured/puck";
import {
  DesignAction,
  DesignTaskFile,
  ExtractedComponentSchema,
} from "./types";

let client: Anthropic | null = null;
const getClient = () => client ??= new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const COMPONENT_TYPES = ["ContainerBlock", "FlexBlock", "GridBlock", "CardBlock", "HeadingBlock", "TextBlock", "ListBlock", "ButtonBlock", "LinkBlock", "ImageBlock", "SpacerBlock", "DividerBlock"];

const tools: Anthropic.Tool[] = [
  {
    name: "add_component",
    description: "Add a new component to the page.",
    input_schema: {
      type: "object" as const,
      properties: {
        componentType: { type: "string", enum: COMPONENT_TYPES },
        id: { type: "string", description: "Unique ID like 'container-hero' or 'btn-cta-1'" },
        parentId: { type: "string", description: "Parent component ID to nest inside (optional)" },
        slotName: { type: "string", description: "Slot: 'content' for Container/Card, 'items' for Flex, 'col1'/'col2'/'col3' for Grid" },
        props: { type: "object" },
      },
      required: ["componentType", "id", "props"],
    },
  },
  {
    name: "update_component",
    description: "Update an existing component's props. Use this to change text, colors, styles, etc.",
    input_schema: {
      type: "object" as const,
      properties: {
        componentId: { type: "string", description: "The ID of the component to update" },
        props: { type: "object", description: "The props to update (merged with existing props)" },
      },
      required: ["componentId", "props"],
    },
  },
  {
    name: "remove_component",
    description: "Remove a component from the page.",
    input_schema: {
      type: "object" as const,
      properties: {
        componentId: { type: "string", description: "The ID of the component to remove" },
      },
      required: ["componentId"],
    },
  },
];

function getSystemPrompt(): string {
  return `You are a professional web designer. Build and edit page designs.

## AVAILABLE TOOLS

1. **add_component**: Add new components
   - Use parentId + slotName to nest inside existing containers
   - Without parentId: adds to root (page level)

2. **update_component**: Modify existing component props
   - Use when user asks to change text, colors, styles, etc.
   - Only provide the props you want to change

3. **remove_component**: Delete a component
   - Use when user asks to remove something

## CORE RULES

1. ORDER: First call = top of page, last call = bottom
2. NESTING: Create parent first, then children with parentId + slotName
3. LOOK AT EXISTING STRUCTURE: The current page structure is provided. Use existing IDs to:
   - Add inside existing containers (use parentId = their ID)
   - Update existing components (use update_component with their ID)
   - Remove components (use remove_component with their ID)

## SLOT NAMES
- ContainerBlock/CardBlock → "content"
- FlexBlock → "items"
- GridBlock → "col1", "col2", "col3", "col4"

## EDITING EXISTING PAGES

When the user asks to modify something:
- "add a team member" → find the team grid ID, use add_component with that parentId
- "change the title to X" → find the heading ID, use update_component
- "remove the footer" → find the footer ID, use remove_component
- "add a button in the hero" → find the hero container ID, add button there

## REQUEST SCOPE FOR NEW CONTENT
- "section" = one complete section with all elements
- "page" = FULL page: header, multiple content sections, footer
→ Build EVERYTHING needed to fulfill the request completely

## DESIGN PRINCIPLES

### Color Harmony
- Pick colors that work together
- Border color should COMPLEMENT background, not match it:
  - Purple button (#7c3aed) → lighter purple border (#a78bfa)
  - Blue button (#3b82f6) → lighter blue border (#93c5fd)
  - Dark background → lighter border for contrast
- NEVER use identical colors for background AND border
- Text must be readable: dark text on light bg, light text on dark bg

### Modern Styling
Cards should have:
- shadow: "md" or "lg"
- border with radius: "lg" or "xl"
- padding: {top:"6",right:"6",bottom:"6",left:"6"} minimum
- border: {top:"1",right:"1",bottom:"1",left:"1",color:"#e5e7eb",radius:"xl"}

Sections should have:
- Generous padding: {top:"16",right:"8",bottom:"16",left:"8"}
- Centered content: position:{align:"center",maxWidth:"1280"}

### Centering & Layout
- Center a container: position:{align:"center", maxWidth:"1024"}
- Center text: align:"center"
- Center items in FlexBlock: justify:"center", alignItems:"center"
- Horizontal spacing between items: use FlexBlock with gap

## COMPLETE COMPONENT REFERENCE

### ContainerBlock (wrapper for sections)
- backgroundColor: "#hex"
- padding: {top:"0-24", right:"0-24", bottom:"0-24", left:"0-24"}
- margin: {top:"0-24", right:"0-24", bottom:"0-24", left:"0-24"}
- position: {align:"left"|"center"|"right", maxWidth:"none"|"640"|"768"|"1024"|"1280"|"full"}
- border: {top:"0"|"1"|"2"|"4", right:"0"|"1"|"2"|"4", bottom:"0"|"1"|"2"|"4", left:"0"|"1"|"2"|"4", color:"#hex", radius:"none"|"sm"|"md"|"lg"|"xl"|"2xl"|"full"}

### FlexBlock (horizontal/vertical layout)
- direction: "row" | "column"
- justify: "flex-start" | "center" | "flex-end" | "space-between" | "space-around"
- alignItems: "flex-start" | "center" | "flex-end" | "stretch"
- gap: "0"|"1"|"2"|"3"|"4"|"5"|"6"|"8"|"10"|"12"|"16"|"20"|"24"
- wrap: true | false
- backgroundColor, padding, margin, position, border (same as ContainerBlock)

### GridBlock (2-4 columns)
- columns: "2" | "3" | "4"
- gap: "0"-"24"
- alignItems: "start" | "center" | "end" | "stretch"
- justifyItems: "start" | "center" | "end" | "stretch"
- backgroundColor, padding, margin, position, border (same as ContainerBlock)

### CardBlock (styled container with shadow)
- backgroundColor: "#hex"
- padding: {top,right,bottom,left}
- margin: {top,right,bottom,left}
- position: {align, maxWidth}
- border: {top,right,bottom,left,color,radius}
- shadow: "none" | "sm" | "md" | "lg" | "xl"

### HeadingBlock
- text: "Your heading" (REQUIRED)
- level: "h1" | "h2" | "h3" | "h4" | "h5" | "h6"
- align: "left" | "center" | "right"
- fontWeight: "normal" | "medium" | "semibold" | "bold"
- color: "#hex"
- margin: {top,right,bottom,left}

### TextBlock
- content: "Your text" (REQUIRED)
- fontSize: "xs" | "sm" | "base" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl"
- fontWeight: "normal" | "medium" | "semibold" | "bold"
- align: "left" | "center" | "right"
- color: "#hex"
- lineHeight: "tight" | "normal" | "relaxed" | "loose"
- margin: {top,right,bottom,left}

### ButtonBlock
- label: "Button text" (REQUIRED)
- href: "#url"
- backgroundColor: "#hex"
- textColor: "#hex"
- borderColor: "#hex" (should contrast with backgroundColor!)
- size: "sm" | "md" | "lg"
- borderRadius: "none" | "sm" | "md" | "lg" | "xl" | "2xl" | "full"
- margin: {top,right,bottom,left}

### LinkBlock
- text: "Link text" (REQUIRED)
- href: "#url"
- color: "#hex"
- fontSize: "xs" | "sm" | "base" | "lg" | "xl"
- fontWeight: "normal" | "medium" | "semibold" | "bold"
- underline: true | false

### ImageBlock
- src: "https://..." (URL)
- alt: "Description"
- objectFit: "cover" | "contain" | "fill" | "none"
- position: {align, maxWidth}
- border: {top,right,bottom,left,color,radius}
- margin: {top,right,bottom,left}

### SpacerBlock
- height: "0"|"1"|"2"|"3"|"4"|"5"|"6"|"8"|"10"|"12"|"16"|"20"|"24"

### DividerBlock
- thickness: "1" | "2" | "4"
- style: "solid" | "dashed" | "dotted"
- color: "#hex"
- margin: {top,right,bottom,left}

### ListBlock
- items: "Item 1\\nItem 2\\nItem 3" (newline separated, REQUIRED)
- listType: "bullet" | "number" | "check"
- fontSize: "xs" | "sm" | "base" | "lg" | "xl"
- color: "#hex"
- gap: "0"-"24"

## SPACING VALUES
"0"=0px, "1"=4px, "2"=8px, "3"=12px, "4"=16px, "5"=20px, "6"=24px, "8"=32px, "10"=40px, "12"=48px, "16"=64px, "20"=80px, "24"=96px

## CRITICAL: DO NOT STOP EARLY

You will be called multiple times. After each batch of tool calls, you MUST continue adding more components until the ENTIRE design is complete.

Example workflow for "about page with navbar, hero, team grid, footer":
1. First batch: Add navbar container + its contents
2. Continue: Add hero container + heading + text + buttons
3. Continue: Add team section container + grid + cards with images/names
4. Continue: Add footer container + links + copyright
5. ONLY stop when everything is built

NEVER stop after just adding containers. Fill them with content!
NEVER say "I've added the structure" - add ALL the content too!

## STYLING REMINDERS
- Use modern styling: shadows, rounded corners, good spacing
- Colors should harmonize: borders lighter/darker than backgrounds
- Always include required props (text, content, label, items)`;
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
  
  // Show current page structure
  const pageStructure = serializePageData(pageData);
  prompt += `## CURRENT PAGE STRUCTURE\n${pageStructure}\n\n`;
  
  if (files.length > 0) {
    prompt += "## REFERENCE IMAGE\nRecreate the design from this image. Match the layout, colors, and style.\n\n";
  }
  
  prompt += `## USER REQUEST\n${message}\n\n`;
  prompt += `## YOUR TASK
Fulfill the user's request:
- To ADD new components: use add_component with parentId + slotName to place inside existing containers
- To MODIFY existing components: use update_component with the component's ID
- To REMOVE components: use remove_component with the component's ID
- For new sections/pages: add all needed components with proper nesting

If the page already has content and user asks to add something specific (like "add a team member"), find the right container and add there.`;
  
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

  // Conversation history for multi-turn
  const messages: Anthropic.MessageParam[] = [
    { role: "user", content: initialContent }
  ];

  try {
    console.log("[AI] Starting generation...");
    const start = Date.now();
    let totalCount = 0;
    let totalInputTokens = 0;
    let totalOutputTokens = 0;
    let iteration = 0;
    const maxIterations = 10; // Safety limit
    
    // Loop until Claude is done (stop_reason = "end_turn")
    while (iteration < maxIterations) {
      iteration++;
      
      const response = await anthropic.messages.create({
        model: "claude-opus-4-5-20251101",
        max_tokens: 16000,
        system: getSystemPrompt(),
        tools,
        messages,
      });

      const elapsed = ((Date.now() - start) / 1000).toFixed(1);
      const inputTokens = response.usage?.input_tokens ?? 0;
      const outputTokens = response.usage?.output_tokens ?? 0;
      totalInputTokens += inputTokens;
      totalOutputTokens += outputTokens;
      console.log(`[AI] Iteration ${iteration} in ${elapsed}s | tokens: ${inputTokens} in, ${outputTokens} out | stop: ${response.stop_reason}`);

      // Collect tool uses from this response
      const toolUses: { id: string; name: string; info: string }[] = [];

      for (const block of response.content) {
        if (block.type === "tool_use") {
          if (block.name === "add_component") {
            const input = block.input as {
              componentType: string;
              id: string;
              parentId?: string;
              slotName?: string;
              props: Record<string, unknown>;
            };
            
            let zone: string | undefined;
            if (input.parentId && input.slotName) {
              zone = `${input.parentId}:${input.slotName}`;
            }
            
            const action: DesignAction = {
              type: "insert",
              componentType: input.componentType,
              props: { ...input.props, id: input.id },
              position: "end",
              zone,
            };
            
            totalCount++;
            console.log(`[AI] ${totalCount}: ADD ${input.componentType} ${zone ? `→ ${zone}` : "(root)"}`);
            yield { type: "action", action };
            
            toolUses.push({ id: block.id, name: "add_component", info: input.componentType });
          } else if (block.name === "update_component") {
            const input = block.input as {
              componentId: string;
              props: Record<string, unknown>;
            };
            
            const action: DesignAction = {
              type: "update",
              componentId: input.componentId,
              props: input.props,
            };
            
            totalCount++;
            console.log(`[AI] ${totalCount}: UPDATE ${input.componentId}`);
            yield { type: "action", action };
            
            toolUses.push({ id: block.id, name: "update_component", info: input.componentId });
          } else if (block.name === "remove_component") {
            const input = block.input as {
              componentId: string;
            };
            
            const action: DesignAction = {
              type: "remove",
              componentId: input.componentId,
            };
            
            totalCount++;
            console.log(`[AI] ${totalCount}: REMOVE ${input.componentId}`);
            yield { type: "action", action };
            
            toolUses.push({ id: block.id, name: "remove_component", info: input.componentId });
          }
        } else if (block.type === "text" && block.text.trim()) {
          yield { type: "text", text: block.text };
        }
      }

      // If no tool uses or stop_reason is "end_turn", we're done
      if (response.stop_reason === "end_turn" || toolUses.length === 0) {
        const totalElapsed = ((Date.now() - start) / 1000).toFixed(1);
        console.log(`[AI] ✓ Complete: ${totalCount} components in ${iteration} iterations`);
        console.log(`[AI] ✓ Total time: ${totalElapsed}s | Total tokens: ${totalInputTokens} in, ${totalOutputTokens} out (${totalInputTokens + totalOutputTokens} total)`);
        break;
      }

      // If stop_reason is "tool_use", send tool results and continue
      if (response.stop_reason === "tool_use") {
        // Add assistant's response to history
        messages.push({ role: "assistant", content: response.content });
        
        // Add tool results with strong continuation prompt
        const toolResults: Anthropic.ToolResultBlockParam[] = toolUses.map((tu, idx) => ({
          type: "tool_result" as const,
          tool_use_id: tu.id,
          content: idx === toolUses.length - 1 
            ? `OK. Continue with any remaining changes. If the request is fully complete, you can stop.`
            : `OK`,
        }));
        
        messages.push({ role: "user", content: toolResults });
        
        console.log(`[AI] Sent ${toolUses.length} tool results, continuing...`);
      } else if (response.stop_reason === "max_tokens") {
        const totalElapsed = ((Date.now() - start) / 1000).toFixed(1);
        console.log(`[AI] ⚠ Hit max_tokens limit at ${totalCount} components`);
        console.log(`[AI] ⚠ Total time: ${totalElapsed}s | Total tokens: ${totalInputTokens} in, ${totalOutputTokens} out`);
        break;
      } else {
        // Unknown stop reason, exit
        const totalElapsed = ((Date.now() - start) / 1000).toFixed(1);
        console.log(`[AI] Unknown stop_reason: ${response.stop_reason}`);
        console.log(`[AI] Total time: ${totalElapsed}s | Total tokens: ${totalInputTokens} in, ${totalOutputTokens} out`);
        break;
      }
    }

    yield { type: "done" };
    
  } catch (error) {
    console.error("[AI] Error:", error);
    yield { type: "error", error: error instanceof Error ? error.message : "Unknown error" };
  }
}
