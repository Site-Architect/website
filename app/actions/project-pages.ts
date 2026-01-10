"use server";

import { db } from "@/lib/db";
import { projectPages, projects } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

function nowMs() {
  return new Date();
}

export async function assertCanAccessProject(projectId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return { ok: false as const, error: "Unauthorized", session: null };
  }

  const project = await db
    .select()
    .from(projects)
    .where(eq(projects.id, projectId))
    .limit(1);

  if (project.length === 0) {
    return { ok: false as const, error: "Project not found", session };
  }

  if (session.user.role !== "admin" && project[0].ownerId !== session.user.id) {
    return { ok: false as const, error: "Forbidden", session };
  }

  return { ok: true as const, error: null, session };
}

export async function listProjectPages(projectId: string) {
  try {
    const perm = await assertCanAccessProject(projectId);
    if (!perm.ok) {
      return { success: false, error: perm.error, pages: [] as any[] };
    }

    const rows = await db
      .select()
      .from(projectPages)
      .where(eq(projectPages.projectId, projectId));

    return { success: true, pages: rows };
  } catch (error) {
    console.error("Error listing project pages:", error);
    return { success: false, error: "Failed to fetch pages", pages: [] as any[] };
  }
}

export async function createProjectPage(projectId: string, name: string, slug: string) {
  try {
    const perm = await assertCanAccessProject(projectId);
    if (!perm.ok) {
      return { success: false, error: perm.error };
    }

    const existing = await db
      .select()
      .from(projectPages)
      .where(eq(projectPages.projectId, projectId));

    const isHome = existing.length === 0;

    const id = crypto.randomUUID();
    const createdAt = nowMs();

    await db.insert(projectPages).values({
      id,
      projectId,
      name,
      slug,
      isHome,
      // default data via schema
      createdAt,
      updatedAt: createdAt,
    });

    const row = await db
      .select()
      .from(projectPages)
      .where(eq(projectPages.id, id))
      .limit(1);

    return { success: true, page: row[0] };
  } catch (error) {
    console.error("Error creating project page:", error);
    // Unique constraint errors will land here too
    return { success: false, error: "Failed to create page" };
  }
}

export async function deleteProjectPage(projectId: string, pageId: string) {
  try {
    const perm = await assertCanAccessProject(projectId);
    if (!perm.ok) {
      return { success: false, error: perm.error };
    }

    const row = await db
      .select()
      .from(projectPages)
      .where(and(eq(projectPages.id, pageId), eq(projectPages.projectId, projectId)))
      .limit(1);

    if (row.length === 0) {
      return { success: false, error: "Page not found" };
    }

    if (row[0].isHome) {
      return { success: false, error: "Cannot delete home page" };
    }

    await db
      .delete(projectPages)
      .where(and(eq(projectPages.id, pageId), eq(projectPages.projectId, projectId)));

    return { success: true };
  } catch (error) {
    console.error("Error deleting project page:", error);
    return { success: false, error: "Failed to delete page" };
  }
}

