"use server";

import { db } from "@/lib/db";
import { projects, user, projectDescriptions, submissionLogs } from "@/lib/db/schema";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { eq, desc, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { logger } from "@/lib/logger";
import { resend } from "@/lib/resend";
import { ProjectApprovedEmail } from "@/components/email-template/project-approved";
import { ProjectRejectedEmail } from "@/components/email-template/project-rejected";
import { shouldSendEmail } from "@/lib/utils/email-preferences";

export type ProjectRequest = {
  id: string;
  name: string;
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
  submitted: boolean;
  createdAt: Date;
  updatedAt: Date;
  description?: string;
  filesCount: number;
  lastSubmissionDate?: Date;
};

/**
 * Get all submitted projects for admin review
 */
export async function getProjectRequests(): Promise<{
  success: boolean;
  requests?: ProjectRequest[];
  error?: string;
}> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return { success: false, error: "Niet ingelogd" };
    }

    if (session.user.role !== "admin") {
      return { success: false, error: "Geen toegang" };
    }

    // Get all submitted projects with owner info
    const submittedProjects = await db
      .select({
        id: projects.id,
        name: projects.name,
        ownerId: projects.ownerId,
        submitted: projects.submitted,
        createdAt: projects.createdAt,
        updatedAt: projects.updatedAt,
      })
      .from(projects)
      .where(eq(projects.submitted, true))
      .orderBy(desc(projects.updatedAt));

    // Get owner info for each project
    const requests: ProjectRequest[] = await Promise.all(
      submittedProjects.map(async (project) => {
        const [owner] = await db
          .select({
            name: user.name,
            email: user.email,
          })
          .from(user)
          .where(eq(user.id, project.ownerId))
          .limit(1);

        // Get project description
        const [description] = await db
          .select({
            description: projectDescriptions.description,
            files: projectDescriptions.files,
          })
          .from(projectDescriptions)
          .where(eq(projectDescriptions.projectId, project.id))
          .limit(1);

        // Get last submission date
        const [lastSubmission] = await db
          .select({
            createdAt: submissionLogs.createdAt,
          })
          .from(submissionLogs)
          .where(
            and(
              eq(submissionLogs.projectId, project.id),
              eq(submissionLogs.action, "submitted")
            )
          )
          .orderBy(desc(submissionLogs.createdAt))
          .limit(1);

        const files = description?.files ? JSON.parse(description.files) : [];
        const filesCount = Array.isArray(files) ? files.length : 0;

        return {
          id: project.id,
          name: project.name,
          ownerId: project.ownerId,
          ownerName: owner?.name || "Onbekend",
          ownerEmail: owner?.email || "Onbekend",
          submitted: project.submitted,
          createdAt: project.createdAt,
          updatedAt: project.updatedAt,
          description: description?.description || undefined,
          filesCount,
          lastSubmissionDate: lastSubmission?.createdAt,
        };
      })
    );

    return { success: true, requests };
  } catch (error) {
    logger.error("Error getting project requests", error);
    return { success: false, error: "Fout bij ophalen project aanvragen" };
  }
}

/**
 * Approve a project (mark as active)
 */
export async function approveProject(projectId: string): Promise<{
  success: boolean;
  message?: string;
  error?: string;
}> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return { success: false, error: "Niet ingelogd" };
    }

    if (session.user.role !== "admin") {
      return { success: false, error: "Geen toegang" };
    }

    // Get project and owner info before updating
    const [project] = await db
      .select({
        name: projects.name,
        ownerId: projects.ownerId,
      })
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1);

    if (!project) {
      return { success: false, error: "Project niet gevonden" };
    }

    const [owner] = await db
      .select({
        name: user.name,
        email: user.email,
      })
      .from(user)
      .where(eq(user.id, project.ownerId))
      .limit(1);

    // Update project to active and remove submitted status
    await db
      .update(projects)
      .set({ 
        active: true, 
        submitted: false, 
        updatedAt: new Date() 
      })
      .where(eq(projects.id, projectId));

    logger.info("Project approved", { projectId, adminId: session.user.id });

    // Send email notification if user has email notifications enabled
    if (owner?.email) {
      const shouldSend = await shouldSendEmail(project.ownerId, 'projectUpdates');
      if (shouldSend) {
        const headersList = await headers();
        const host = headersList.get("host") || "localhost:3000";
        const protocol = process.env.NODE_ENV === "production" ? "https" : "http";
        const projectUrl = `${protocol}://${host}/klant-portaal/project/${projectId}`;

        try {
          await resend.emails.send({
            from: "Site Architect <info@mail.sitearchitect.be>",
            to: owner.email,
            subject: `Je project "${project.name}" is goedgekeurd!`,
            react: ProjectApprovedEmail({
              projectName: project.name,
              userName: owner.name || "Gebruiker",
              projectUrl,
            }),
          });
        } catch (error) {
          logger.error("Error sending approval email", error, { projectId, ownerEmail: owner.email });
        }
      }
    }

    revalidatePath("/klant-portaal/admin/project-aanvragen");
    revalidatePath(`/klant-portaal/project/${projectId}`);

    return { success: true, message: "Project goedgekeurd" };
  } catch (error) {
    logger.error("Error approving project", error, { projectId });
    return { success: false, error: "Fout bij goedkeuren project" };
  }
}

/**
 * Reject a project (mark as not submitted and not active)
 */
export async function rejectProject(projectId: string, reason?: string): Promise<{
  success: boolean;
  message?: string;
  error?: string;
}> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return { success: false, error: "Niet ingelogd" };
    }

    if (session.user.role !== "admin") {
      return { success: false, error: "Geen toegang" };
    }

    // Get project and owner info before updating
    const [project] = await db
      .select({
        name: projects.name,
        ownerId: projects.ownerId,
      })
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1);

    if (!project) {
      return { success: false, error: "Project niet gevonden" };
    }

    const [owner] = await db
      .select({
        name: user.name,
        email: user.email,
      })
      .from(user)
      .where(eq(user.id, project.ownerId))
      .limit(1);

    // Update project to not submitted and not active
    await db
      .update(projects)
      .set({ 
        submitted: false, 
        active: false, 
        updatedAt: new Date() 
      })
      .where(eq(projects.id, projectId));

    logger.info("Project rejected", { 
      projectId, 
      adminId: session.user.id,
      reason: reason || "Geen reden opgegeven"
    });

    // Send email notification if user has email notifications enabled
    if (owner?.email) {
      const shouldSend = await shouldSendEmail(project.ownerId, 'projectUpdates');
      if (shouldSend) {
        const headersList = await headers();
        const host = headersList.get("host") || "localhost:3000";
        const protocol = process.env.NODE_ENV === "production" ? "https" : "http";
        const projectUrl = `${protocol}://${host}/klant-portaal/project/${projectId}`;

        try {
          await resend.emails.send({
            from: "Site Architect <info@mail.sitearchitect.be>",
            to: owner.email,
            subject: `Status update voor project "${project.name}"`,
            react: ProjectRejectedEmail({
              projectName: project.name,
              userName: owner.name || "Gebruiker",
              reason: reason || undefined,
              projectUrl,
            }),
          });
        } catch (error) {
          logger.error("Error sending rejection email", error, { projectId, ownerEmail: owner.email });
        }
      }
    }

    revalidatePath("/klant-portaal/admin/project-aanvragen");
    revalidatePath(`/klant-portaal/project/${projectId}`);

    return { success: true, message: "Project afgewezen" };
  } catch (error) {
    logger.error("Error rejecting project", error, { projectId });
    return { success: false, error: "Fout bij afwijzen project" };
  }
}

