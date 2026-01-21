"use server";

import { db } from "@/lib/db";
import { projects, submissionLogs, user } from "@/lib/db/schema";
import { eq, desc, and, gte } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export type CurrentSubmission = {
  id: string;
  name: string;
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
  lastSubmissionDate: Date | null;
  aiCredits: number;
  active: boolean;
};

export type SubmissionLogEntry = {
  id: string;
  projectId: string;
  projectName: string;
  userId: string;
  userName: string;
  userEmail: string;
  action: "submitted" | "withdrawn";
  createdAt: Date;
};

/**
 * Get all currently submitted projects with owner info
 * Admin only
 */
export async function getAllSubmittedProjects(): Promise<{
  success: boolean;
  projects?: CurrentSubmission[];
  error?: string;
}> {
  try {
    // Verify admin access
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session || session.user.role !== "admin") {
      return { success: false, error: "Unauthorized" };
    }

    // Get all submitted projects
    const submittedProjects = await db
      .select()
      .from(projects)
      .where(eq(projects.submitted, true));

    // Fetch owner info and last submission date for each project
    const projectsWithDetails: CurrentSubmission[] = await Promise.all(
      submittedProjects.map(async (p) => {
        // Get owner info
        const [owner] = await db
          .select({ name: user.name, email: user.email })
          .from(user)
          .where(eq(user.id, p.ownerId))
          .limit(1);

        // Get last submission date
        const [lastSubmission] = await db
          .select({ createdAt: submissionLogs.createdAt })
          .from(submissionLogs)
          .where(
            and(
              eq(submissionLogs.projectId, p.id),
              eq(submissionLogs.action, "submitted")
            )
          )
          .orderBy(desc(submissionLogs.createdAt))
          .limit(1);

        return {
          id: p.id,
          name: p.name,
          ownerId: p.ownerId,
          ownerName: owner?.name ?? "Onbekend",
          ownerEmail: owner?.email ?? "",
          lastSubmissionDate: lastSubmission?.createdAt ?? null,
          aiCredits: p.aiCredits,
          active: p.active,
        };
      })
    );

    // Sort by last submission date (newest first)
    projectsWithDetails.sort((a, b) => {
      if (!a.lastSubmissionDate) return 1;
      if (!b.lastSubmissionDate) return -1;
      return b.lastSubmissionDate.getTime() - a.lastSubmissionDate.getTime();
    });

    return { success: true, projects: projectsWithDetails };
  } catch (error) {
    console.error("Error fetching submitted projects:", error);
    return { success: false, error: "Failed to fetch submitted projects" };
  }
}

/**
 * Get all submission logs with project and user info
 * Admin only
 */
export async function getAllSubmissionLogs(filter?: "today" | "week" | "month" | "all"): Promise<{
  success: boolean;
  logs?: SubmissionLogEntry[];
  error?: string;
}> {
  try {
    // Verify admin access
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session || session.user.role !== "admin") {
      return { success: false, error: "Unauthorized" };
    }

    // Calculate filter date
    let filterDate: Date | null = null;
    const now = new Date();
    
    switch (filter) {
      case "today":
        filterDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case "week":
        filterDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case "month":
        filterDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      default:
        filterDate = null;
    }

    // Get all submission logs
    let logs;
    if (filterDate) {
      logs = await db
        .select()
        .from(submissionLogs)
        .where(gte(submissionLogs.createdAt, filterDate))
        .orderBy(desc(submissionLogs.createdAt));
    } else {
      logs = await db
        .select()
        .from(submissionLogs)
        .orderBy(desc(submissionLogs.createdAt));
    }

    // Fetch project and user info for each log
    const logsWithDetails: SubmissionLogEntry[] = await Promise.all(
      logs.map(async (log) => {
        // Get project info
        const [project] = await db
          .select({ name: projects.name })
          .from(projects)
          .where(eq(projects.id, log.projectId))
          .limit(1);

        // Get user info
        const [logUser] = await db
          .select({ name: user.name, email: user.email })
          .from(user)
          .where(eq(user.id, log.userId))
          .limit(1);

        return {
          id: log.id,
          projectId: log.projectId,
          projectName: project?.name ?? "Onbekend project",
          userId: log.userId,
          userName: logUser?.name ?? "Onbekend",
          userEmail: logUser?.email ?? "",
          action: log.action as "submitted" | "withdrawn",
          createdAt: log.createdAt,
        };
      })
    );

    return { success: true, logs: logsWithDetails };
  } catch (error) {
    console.error("Error fetching submission logs:", error);
    return { success: false, error: "Failed to fetch submission logs" };
  }
}

/**
 * Get submission logs for a specific project
 * Admin only
 */
export async function getProjectSubmissionLogs(projectId: string): Promise<{
  success: boolean;
  logs?: SubmissionLogEntry[];
  error?: string;
}> {
  try {
    // Verify admin access
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session || session.user.role !== "admin") {
      return { success: false, error: "Unauthorized" };
    }

    // Get project info
    const [project] = await db
      .select({ name: projects.name })
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1);

    if (!project) {
      return { success: false, error: "Project not found" };
    }

    // Get all logs for this project
    const logs = await db
      .select()
      .from(submissionLogs)
      .where(eq(submissionLogs.projectId, projectId))
      .orderBy(desc(submissionLogs.createdAt));

    // Fetch user info for each log
    const logsWithDetails: SubmissionLogEntry[] = await Promise.all(
      logs.map(async (log) => {
        const [logUser] = await db
          .select({ name: user.name, email: user.email })
          .from(user)
          .where(eq(user.id, log.userId))
          .limit(1);

        return {
          id: log.id,
          projectId: log.projectId,
          projectName: project.name,
          userId: log.userId,
          userName: logUser?.name ?? "Onbekend",
          userEmail: logUser?.email ?? "",
          action: log.action as "submitted" | "withdrawn",
          createdAt: log.createdAt,
        };
      })
    );

    return { success: true, logs: logsWithDetails };
  } catch (error) {
    console.error("Error fetching project submission logs:", error);
    return { success: false, error: "Failed to fetch submission logs" };
  }
}
