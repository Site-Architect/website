"use server";

import { db } from "@/lib/db";
import { projectPages } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import { assertCanAccessProject } from "../project-pages";

export async function savePageDesign(projectId: string, pageSlug: string, data: any) {
  try {
    const perm = await assertCanAccessProject(projectId);
    if (!perm.ok) {
      return { success: false, error: perm.error };
    }

    await db.update(projectPages).set({
      data: JSON.stringify(data),
    }).where(and(eq(projectPages.projectId, projectId), eq(projectPages.slug, pageSlug)));

    return { success: true };
  } catch (error) {
    console.error("Error saving design:", error);
    return { success: false, error: "Failed to save design" };
  }
}