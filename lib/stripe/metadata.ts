import { db } from "@/lib/db";
import { projects } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

/**
 * Helper functions for working with Stripe metadata
 */

/**
 * Get projectId from Stripe metadata
 */
export function getProjectIdFromMetadata(metadata: Record<string, string> | null | undefined): string | null {
  if (!metadata) return null;
  const projectId = metadata.projectId;
  if (!projectId) return null;
  
  // Clean the projectId - remove quotes and whitespace that might have been added
  const cleanProjectId = typeof projectId === 'string' 
    ? projectId.trim().replace(/^["']|["']$/g, '') 
    : projectId;
  
  return cleanProjectId || null;
}

/**
 * Update metadata with projectId
 */
export function setProjectIdInMetadata(
  metadata: Record<string, string> | null | undefined,
  projectId: string | null
): Record<string, string> {
  const updated = { ...(metadata || {}) };
  if (projectId) {
    updated.projectId = projectId;
  } else {
    delete updated.projectId;
  }
  return updated;
}

/**
 * Get project name from projectId
 * This will be used to fetch project name from database
 */
export async function getProjectName(projectId: string | null): Promise<string | null> {
  if (!projectId || projectId === "none") return null;
  
  // Clean the projectId - remove quotes and whitespace
  const cleanProjectId = typeof projectId === 'string' ? projectId.trim().replace(/^["']|["']$/g, '') : projectId;
  
  if (!cleanProjectId || cleanProjectId === "") return null;
  
  try {
    // Use the same pattern as getUserProjects which works
    const projectResults = await db
      .select({ name: projects.name })
      .from(projects)
      .where(eq(projects.id, cleanProjectId))
      .limit(1);
    
    if (!projectResults || projectResults.length === 0) {
      console.warn(`Project not found for projectId: ${cleanProjectId}`);
      return null;
    }
    
    return projectResults[0]?.name || null;
  } catch (error: any) {
    // Log more details about the error
    const errorMessage = error?.message || String(error);
    const errorStack = error?.stack || 'No stack trace';
    const errorName = error?.name || 'Unknown error';
    const errorCode = (error as any)?.code;
    const errorCause = (error as any)?.cause;
    
    console.error(`Failed to get project name for projectId: ${cleanProjectId}`, {
      message: errorMessage,
      name: errorName,
      code: errorCode,
      cause: errorCause,
      stack: errorStack,
      fullError: error,
    });
    return null;
  }
}

