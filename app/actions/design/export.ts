"use server";

import { db } from "@/lib/db";
import { projectPages, projects } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import { assertCanAccessProject } from "../project-pages";
import { logger } from "@/lib/logger";

/**
 * Export a single page design as JSON
 */
export async function exportPageDesign(projectId: string, pageSlug: string): Promise<{
  success: boolean;
  data?: any;
  error?: string;
}> {
  try {
    const perm = await assertCanAccessProject(projectId);
    if (!perm.ok) {
      return { success: false, error: perm.error };
    }

    const [page] = await db
      .select({
        id: projectPages.id,
        name: projectPages.name,
        slug: projectPages.slug,
        data: projectPages.data,
        isHome: projectPages.isHome,
        createdAt: projectPages.createdAt,
        updatedAt: projectPages.updatedAt,
      })
      .from(projectPages)
      .where(and(eq(projectPages.projectId, projectId), eq(projectPages.slug, pageSlug)))
      .limit(1);

    if (!page) {
      return { success: false, error: "Pagina niet gevonden" };
    }

    const pageData = JSON.parse(page.data);
    
    return {
      success: true,
      data: {
        page: {
          id: page.id,
          name: page.name,
          slug: page.slug,
          isHome: page.isHome,
          createdAt: page.createdAt.toISOString(),
          updatedAt: page.updatedAt.toISOString(),
        },
        design: pageData,
      },
    };
  } catch (error) {
    logger.error("Error exporting page design", error, { projectId, pageSlug });
    return { success: false, error: "Fout bij exporteren van pagina" };
  }
}

/**
 * Export all pages of a project as JSON
 */
export async function exportProjectDesign(projectId: string): Promise<{
  success: boolean;
  data?: any;
  error?: string;
}> {
  try {
    const perm = await assertCanAccessProject(projectId);
    if (!perm.ok) {
      return { success: false, error: perm.error };
    }

    // Get project info
    const [project] = await db
      .select({
        id: projects.id,
        name: projects.name,
        createdAt: projects.createdAt,
        updatedAt: projects.updatedAt,
      })
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1);

    if (!project) {
      return { success: false, error: "Project niet gevonden" };
    }

    // Get all pages
    const pages = await db
      .select({
        id: projectPages.id,
        name: projectPages.name,
        slug: projectPages.slug,
        data: projectPages.data,
        isHome: projectPages.isHome,
        createdAt: projectPages.createdAt,
        updatedAt: projectPages.updatedAt,
      })
      .from(projectPages)
      .where(eq(projectPages.projectId, projectId))
      .orderBy(projectPages.createdAt);

    const exportedPages = pages.map(page => ({
      page: {
        id: page.id,
        name: page.name,
        slug: page.slug,
        isHome: page.isHome,
        createdAt: page.createdAt.toISOString(),
        updatedAt: page.updatedAt.toISOString(),
      },
      design: JSON.parse(page.data),
    }));

    return {
      success: true,
      data: {
        project: {
          id: project.id,
          name: project.name,
          createdAt: project.createdAt.toISOString(),
          updatedAt: project.updatedAt.toISOString(),
        },
        pages: exportedPages,
        exportedAt: new Date().toISOString(),
      },
    };
  } catch (error) {
    logger.error("Error exporting project design", error, { projectId });
    return { success: false, error: "Fout bij exporteren van project" };
  }
}

