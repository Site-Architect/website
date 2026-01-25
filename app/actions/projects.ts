"use server";

import { db } from "@/lib/db";
import { projects, projectPages, projectDescriptions, user, submissionLogs } from "@/lib/db/schema";
import { eq, and, gte, desc } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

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
    const { logger } = await import("@/lib/logger");
    logger.error("Error fetching user projects", error, { userId });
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
    const { logger } = await import("@/lib/logger");
    logger.error("Error updating project active status", error, { projectId, active });
    return { success: false, error: "Failed to update project" };
  }
}

/**
 * Create a new project for the current user
 */
export async function createProject(name: string) {
  try {
    // Get current session
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return { success: false, error: "Je moet ingelogd zijn om een project aan te maken" };
    }

    // Validate name
    const trimmedName = name.trim();
    if (!trimmedName || trimmedName.length < 2) {
      return { success: false, error: "Projectnaam moet minimaal 2 karakters bevatten" };
    }

    if (trimmedName.length > 100) {
      return { success: false, error: "Projectnaam mag maximaal 100 karakters bevatten" };
    }

    // Get user's maxProjects limit
    const [userData] = await db
      .select({ maxProjects: user.maxProjects })
      .from(user)
      .where(eq(user.id, session.user.id))
      .limit(1);

    if (!userData) {
      return { success: false, error: "Gebruiker niet gevonden" };
    }

    // Count current projects owned by user
    const userProjects = await db
      .select()
      .from(projects)
      .where(eq(projects.ownerId, session.user.id));

    if (userProjects.length >= userData.maxProjects) {
      return { 
        success: false, 
        error: `Je hebt het maximum aantal projecten (${userData.maxProjects}) bereikt` 
      };
    }

    // Generate unique IDs
    const projectId = crypto.randomUUID();
    const pageId = crypto.randomUUID();
    const descriptionId = crypto.randomUUID();

    // Create project
    await db.insert(projects).values({
      id: projectId,
      name: trimmedName,
      ownerId: session.user.id,
      active: false,
      aiCredits: 100,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Create default home page
    await db.insert(projectPages).values({
      id: pageId,
      projectId: projectId,
      name: "Home",
      slug: "home",
      isHome: true,
      data: '{"content":[],"root":{}}',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Create project description record
    await db.insert(projectDescriptions).values({
      id: descriptionId,
      projectId: projectId,
      description: null,
      files: "[]",
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    revalidatePath("/klant-portaal");

    return { 
      success: true, 
      projectId,
      message: "Project succesvol aangemaakt" 
    };
  } catch (error) {
    const { logger } = await import("@/lib/logger");
    // Get session for logging if available
    try {
      const session = await auth.api.getSession({ headers: await headers() });
      logger.error("Error creating project", error, { userId: session?.user?.id || "unknown", name: name.trim() });
    } catch {
      logger.error("Error creating project", error, { name: name.trim() });
    }
    return { success: false, error: "Er is een fout opgetreden bij het aanmaken van het project" };
  }
}

/**
 * Submit a project (mark as submitted)
 * Rate limited: max 2 submissions per 10 minutes
 */
export async function submitProject(projectId: string) {
  try {
    // Get current session
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return { success: false, error: "Je moet ingelogd zijn om een project in te dienen" };
    }

    // Check if project exists and user owns it
    const [project] = await db
      .select()
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1);

    if (!project) {
      return { success: false, error: "Project niet gevonden" };
    }

    if (project.ownerId !== session.user.id) {
      return { success: false, error: "Je hebt geen toestemming om dit project in te dienen" };
    }

    // Check if already submitted
    if (project.submitted) {
      return { success: false, error: "Dit project is al ingediend" };
    }

    // Rate limiting: Check recent submissions in last 10 minutes
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
    const recentSubmissions = await db
      .select()
      .from(submissionLogs)
      .where(
        and(
          eq(submissionLogs.projectId, projectId),
          eq(submissionLogs.action, "submitted"),
          gte(submissionLogs.createdAt, tenMinutesAgo)
        )
      )
      .orderBy(submissionLogs.createdAt);

    if (recentSubmissions.length >= 2) {
      // Calculate time until rate limit resets
      const oldestSubmission = recentSubmissions[0];
      const resetTime = new Date(oldestSubmission.createdAt.getTime() + 10 * 60 * 1000);
      const minutesLeft = Math.ceil((resetTime.getTime() - Date.now()) / 60000);
      
      return { 
        success: false, 
        error: `Je kunt maximaal 2x per 10 minuten indienen. Probeer het over ${minutesLeft} ${minutesLeft === 1 ? 'minuut' : 'minuten'} opnieuw.`
      };
    }

    // Update project to submitted
    await db
      .update(projects)
      .set({ submitted: true, updatedAt: new Date() })
      .where(eq(projects.id, projectId));

    // Log the submission
    await db.insert(submissionLogs).values({
      id: crypto.randomUUID(),
      projectId: projectId,
      userId: session.user.id,
      action: "submitted",
      createdAt: new Date(),
    });

    revalidatePath("/klant-portaal");
    revalidatePath(`/klant-portaal/project/${projectId}`);
    revalidatePath("/klant-portaal/admin/indieningen");

    return { 
      success: true, 
      message: "Project succesvol ingediend" 
    };
  } catch (error) {
    const { logger } = await import("@/lib/logger");
    logger.error("Error submitting project", error, { projectId });
    return { success: false, error: "Er is een fout opgetreden bij het indienen van het project" };
  }
}

/**
 * Withdraw a project submission (mark as not submitted)
 */
export async function withdrawProject(projectId: string) {
  try {
    // Get current session
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return { success: false, error: "Je moet ingelogd zijn om een indiening in te trekken" };
    }

    // Check if project exists and user owns it
    const [project] = await db
      .select()
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1);

    if (!project) {
      return { success: false, error: "Project niet gevonden" };
    }

    if (project.ownerId !== session.user.id) {
      return { success: false, error: "Je hebt geen toestemming om dit project in te trekken" };
    }

    // Check if project is submitted
    if (!project.submitted) {
      return { success: false, error: "Dit project is niet ingediend" };
    }

    // Update project to not submitted
    await db
      .update(projects)
      .set({ submitted: false, updatedAt: new Date() })
      .where(eq(projects.id, projectId));

    // Log the withdrawal
    await db.insert(submissionLogs).values({
      id: crypto.randomUUID(),
      projectId: projectId,
      userId: session.user.id,
      action: "withdrawn",
      createdAt: new Date(),
    });

    revalidatePath("/klant-portaal");
    revalidatePath(`/klant-portaal/project/${projectId}`);
    revalidatePath("/klant-portaal/admin/indieningen");

    return { 
      success: true, 
      message: "Indiening succesvol ingetrokken" 
    };
  } catch (error) {
    const { logger } = await import("@/lib/logger");
    logger.error("Error withdrawing project", error, { projectId });
    return { success: false, error: "Er is een fout opgetreden bij het intrekken van de indiening" };
  }
}

/**
 * Get user's project limit info
 */
export async function getUserProjectLimit() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return { success: false, error: "Unauthorized", currentCount: 0, maxProjects: 2 };
    }

    // Get user's maxProjects limit
    const [userData] = await db
      .select({ maxProjects: user.maxProjects })
      .from(user)
      .where(eq(user.id, session.user.id))
      .limit(1);

    // Count current projects
    const userProjects = await db
      .select()
      .from(projects)
      .where(eq(projects.ownerId, session.user.id));

    return {
      success: true,
      currentCount: userProjects.length,
      maxProjects: userData?.maxProjects ?? 2,
    };
  } catch (error) {
    const { logger } = await import("@/lib/logger");
    try {
      const session = await auth.api.getSession({ headers: await headers() });
      logger.error("Error getting project limit", error, { userId: session?.user?.id || "unknown" });
    } catch {
      logger.error("Error getting project limit", error);
    }
    return { success: false, error: "Failed to get limit", currentCount: 0, maxProjects: 2 };
  }
}

