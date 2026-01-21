import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { generateDesignStream, StreamingDesignInput, StreamEvent } from "@/lib/ai-design";
import { db } from "@/lib/db";
import { projects, promptLogs } from "@/lib/db/schema";
import { eq, sql } from "drizzle-orm";
import { MINIMUM_CREDITS_REQUIRED, hasEnoughCredits } from "@/lib/ai-design/credits";

export const runtime = "nodejs";
export const maxDuration = 300; // 5 minutes max for self-hosted

type RequestBody = StreamingDesignInput & {
  projectId: string;
  pageId: string;
};

export async function POST(request: NextRequest) {
  try {
    // Authenticate user
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Parse request body
    const body = await request.json() as RequestBody;

    if (!body.message || !body.componentSchemas || !body.projectId || !body.pageId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Check if project has enough credits
    const [project] = await db
      .select({ aiCredits: projects.aiCredits })
      .from(projects)
      .where(eq(projects.id, body.projectId))
      .limit(1);

    if (!project) {
      return NextResponse.json(
        { error: "Project not found" },
        { status: 404 }
      );
    }

    if (!hasEnoughCredits(project.aiCredits)) {
      return NextResponse.json(
        { 
          error: `Onvoldoende credits. Je hebt ${project.aiCredits} credits, maar er zijn minimaal ${MINIMUM_CREDITS_REQUIRED} credits nodig.`,
          code: "INSUFFICIENT_CREDITS",
          currentCredits: project.aiCredits,
          requiredCredits: MINIMUM_CREDITS_REQUIRED,
        },
        { status: 402 }
      );
    }

    // Create a readable stream for SSE
    const encoder = new TextEncoder();
    let isClosed = false;
    
    const stream = new ReadableStream({
      async start(controller) {
        const safeEnqueue = (data: string) => {
          if (!isClosed) {
            try {
              controller.enqueue(encoder.encode(data));
            } catch {
              // Controller may be closed by client disconnect
              isClosed = true;
            }
          }
        };
        
        const safeClose = () => {
          if (!isClosed) {
            isClosed = true;
            try {
              controller.close();
            } catch {
              // Already closed
            }
          }
        };
        
        try {
          // Stream events from Claude
          for await (const event of generateDesignStream(body)) {
            if (isClosed) break;
            
            // If this is the done event, subtract credits, save log, and add new balance
            if (event.type === "done") {
              const { creditsUsed, inputTokens, outputTokens } = event.usage;
              
              // Subtract credits from project (ensure it doesn't go below 0)
              const [updatedProject] = await db
                .update(projects)
                .set({
                  aiCredits: sql`MAX(0, ${projects.aiCredits} - ${creditsUsed})`,
                })
                .where(eq(projects.id, body.projectId))
                .returning({ aiCredits: projects.aiCredits });
              
              // Save prompt log
              await db.insert(promptLogs).values({
                id: crypto.randomUUID(),
                pageId: body.pageId,
                userId: session.user.id,
                message: body.message,
                inputTokens,
                outputTokens,
                creditsUsed,
              });
              
              // Enhance the done event with new balance
              const enhancedEvent: StreamEvent & { newBalance?: number } = {
                ...event,
                newBalance: updatedProject?.aiCredits ?? 0,
              };
              
              console.log(`[API] Credits deducted: ${creditsUsed} | New balance: ${updatedProject?.aiCredits} | Log saved for page ${body.pageId}`);
              safeEnqueue(`data: ${JSON.stringify(enhancedEvent)}\n\n`);
            } else {
              safeEnqueue(`data: ${JSON.stringify(event)}\n\n`);
            }
          }
          safeClose();
        } catch (error) {
          console.error("Streaming error:", error);
          const errorMessage = error instanceof Error ? error.message : "Unknown error";
          safeEnqueue(`data: ${JSON.stringify({ type: "error", error: errorMessage })}\n\n`);
          safeClose();
        }
      },
      cancel() {
        isClosed = true;
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
      },
    });
  } catch (error) {
    console.error("Design generation error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
