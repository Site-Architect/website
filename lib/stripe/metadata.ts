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
    // Wrap in a try-catch to handle any connection issues gracefully
    const projectResults = await db
      .select({ name: projects.name })
      .from(projects)
      .where(eq(projects.id, cleanProjectId))
      .limit(1);
    
    if (!projectResults || projectResults.length === 0) {
      // Don't log as error, just return null - project might not exist
      return null;
    }
    
    return projectResults[0]?.name || null;
  } catch (error: any) {
    // Silently fail - don't log errors for missing projects
    // This prevents console spam when projects don't exist
    // Only log if it's a real database connection error
    if (error?.message?.includes('connection') || error?.message?.includes('database')) {
      console.error(`Database error getting project name for projectId: ${cleanProjectId}`, {
        message: error?.message,
        name: error?.name,
      });
    }
    return null;
  }
}

