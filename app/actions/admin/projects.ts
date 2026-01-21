"use server";

import { db } from "@/lib/db";
import { projects, user, projectPages, projectDescriptions } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import type { Data } from "@measured/puck";

export type ProjectFile = {
  url: string;
  name: string;
  size: number;
};

export async function toggleProjectActive(projectId: string) {
  try {
    // Get current state
    const [project] = await db
      .select({ active: projects.active })
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1);

    if (!project) {
      return { success: false, error: "Project niet gevonden" };
    }

    // Toggle the state
    await db
      .update(projects)
      .set({ active: !project.active })
      .where(eq(projects.id, projectId));

    revalidatePath("/klant-portaal/admin/projecten-beheren");
    
    return { success: true, active: !project.active };
  } catch (error) {
    console.error("Error toggling project active:", error);
    return { success: false, error: "Kon project status niet wijzigen" };
  }
}

export async function updateProjectCredits(projectId: string, credits: number) {
  try {
    // Validate credits
    if (credits < 0) {
      return { success: false, error: "Credits kunnen niet negatief zijn" };
    }

    await db
      .update(projects)
      .set({ aiCredits: credits })
      .where(eq(projects.id, projectId));

    revalidatePath("/klant-portaal/admin/projecten-beheren");
    
    return { success: true };
  } catch (error) {
    console.error("Error updating project credits:", error);
    return { success: false, error: "Kon credits niet bijwerken" };
  }
}

/**
 * Update the maximum number of projects a user can create (admin only)
 */
export async function updateUserMaxProjects(userId: string, maxProjects: number) {
  try {
    // Verify current user is admin
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return { success: false, error: "Niet ingelogd" };
    }

    if (session.user.role !== "admin" && session.user.role !== "developer") {
      return { success: false, error: "Geen toegang - alleen admins kunnen dit aanpassen" };
    }

    // Validate maxProjects
    if (maxProjects < 0) {
      return { success: false, error: "Maximum projecten kan niet negatief zijn" };
    }

    if (maxProjects > 100) {
      return { success: false, error: "Maximum projecten kan niet hoger zijn dan 100" };
    }

    // Check if user exists
    const [existingUser] = await db
      .select({ id: user.id })
      .from(user)
      .where(eq(user.id, userId))
      .limit(1);

    if (!existingUser) {
      return { success: false, error: "Gebruiker niet gevonden" };
    }

    // Update user's maxProjects
    await db
      .update(user)
      .set({ maxProjects })
      .where(eq(user.id, userId));

    revalidatePath("/klant-portaal/admin");
    
    return { success: true, maxProjects };
  } catch (error) {
    console.error("Error updating user max projects:", error);
    return { success: false, error: "Kon maximum projecten niet bijwerken" };
  }
}

/**
 * Get page data for admin preview (admin only)
 */
export async function getPageDataAdmin(pageId: string): Promise<{ success: boolean; data?: Data; name?: string; error?: string }> {
  try {
    // Verify current user is admin
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return { success: false, error: "Niet ingelogd" };
    }

    if (session.user.role !== "admin" && session.user.role !== "developer") {
      return { success: false, error: "Geen toegang - alleen admins kunnen dit bekijken" };
    }

    // Get page data
    const [page] = await db
      .select({
        name: projectPages.name,
        data: projectPages.data,
      })
      .from(projectPages)
      .where(eq(projectPages.id, pageId))
      .limit(1);

    if (!page) {
      return { success: false, error: "Pagina niet gevonden" };
    }

    // Parse the JSON data
    const parsedData = JSON.parse(page.data) as Data;

    return { success: true, data: parsedData, name: page.name };
  } catch (error) {
    console.error("Error fetching page data for admin:", error);
    return { success: false, error: "Kon pagina data niet ophalen" };
  }
}

/**
 * Remove a file from a project (admin only)
 */
export async function removeProjectFileAdmin(projectId: string, fileUrl: string): Promise<{ success: boolean; files?: ProjectFile[]; error?: string }> {
  try {
    // Verify current user is admin
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return { success: false, error: "Niet ingelogd" };
    }

    if (session.user.role !== "admin" && session.user.role !== "developer") {
      return { success: false, error: "Geen toegang - alleen admins kunnen bestanden verwijderen" };
    }

    // Get existing description
    const [existing] = await db
      .select()
      .from(projectDescriptions)
      .where(eq(projectDescriptions.projectId, projectId))
      .limit(1);

    if (!existing) {
      return { success: false, error: "Project beschrijving niet gevonden" };
    }

    // Parse and filter files
    const currentFiles: ProjectFile[] = JSON.parse(existing.files || "[]");
    const updatedFiles = currentFiles.filter((f) => f.url !== fileUrl);

    // Update the database
    await db
      .update(projectDescriptions)
      .set({ files: JSON.stringify(updatedFiles) })
      .where(eq(projectDescriptions.projectId, projectId));

    return { success: true, files: updatedFiles };
  } catch (error) {
    console.error("Error removing project file (admin):", error);
    return { success: false, error: "Kon bestand niet verwijderen" };
  }
}
