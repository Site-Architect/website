"use server";

import { db } from "@/lib/db";
import { projects } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

/**
 * Get all projects for a specific user
 */
export async function getUserProjects(userId: string) {
  try {
    const userProjects = await db
      .select()
      .from(projects)
      .where(eq(projects.ownerId, userId));

    return { success: true, projects: userProjects };
  } catch (error) {
    console.error("Error fetching user projects:", error);
    return { success: false, error: "Failed to fetch projects", projects: [] };
  }
}

/**
 * Update active status of a project
 */
export async function updateProjectActive(projectId: string, active: boolean) {
  try {
    // Verify user has permission (is admin or owns the project)
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return { success: false, error: "Unauthorized" };
    }

    // Check if user owns the project or is admin
    const project = await db
      .select()
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1);

    if (project.length === 0) {
      return { success: false, error: "Project not found" };
    }

    if (session.user.role !== "admin" && project[0].ownerId !== session.user.id) {
      return { success: false, error: "Forbidden" };
    }

    // Update project
    await db
      .update(projects)
      .set({ active, updatedAt: new Date() })
      .where(eq(projects.id, projectId));

    return { success: true };
  } catch (error) {
    console.error("Error updating project active status:", error);
    return { success: false, error: "Failed to update project" };
  }
}

