"use server";

import { db } from "@/lib/db";
import { promptLogs, projectPages, user } from "@/lib/db/schema";
import { desc, eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export type PromptLog = {
  id: string;
  message: string;
  inputTokens: number;
  outputTokens: number;
  creditsUsed: number;
  createdAt: Date;
  userName?: string;
};

export type PageWithLogs = {
  id: string;
  name: string;
  slug: string;
  totalCreditsUsed: number;
  logs: PromptLog[];
};

/**
 * Get prompt logs for a specific page
 * Used by both user sidebar and admin dashboard
 */
export async function getPagePromptLogs(pageId: string, limit = 10): Promise<PromptLog[]> {
  try {
    const logs = await db
      .select({
        id: promptLogs.id,
        message: promptLogs.message,
        inputTokens: promptLogs.inputTokens,
        outputTokens: promptLogs.outputTokens,
        creditsUsed: promptLogs.creditsUsed,
        createdAt: promptLogs.createdAt,
        userName: user.name,
      })
      .from(promptLogs)
      .leftJoin(user, eq(promptLogs.userId, user.id))
      .where(eq(promptLogs.pageId, pageId))
      .orderBy(desc(promptLogs.createdAt))
      .limit(limit);

    return logs.map((log) => ({
      id: log.id,
      message: log.message,
      inputTokens: log.inputTokens,
      outputTokens: log.outputTokens,
      creditsUsed: log.creditsUsed,
      createdAt: log.createdAt,
      userName: log.userName ?? undefined,
    }));
  } catch (error) {
    console.error("Error fetching prompt logs:", error);
    return [];
  }
}

/**
 * Get all pages with their prompt logs for a project
 * Admin only - used in project management dialog
 */
export async function getProjectPagesWithLogs(projectId: string): Promise<PageWithLogs[]> {
  try {
    // Verify admin access
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session || (session.user.role !== "admin" && session.user.role !== "developer")) {
      return [];
    }

    // Get all pages for the project
    const pages = await db
      .select({
        id: projectPages.id,
        name: projectPages.name,
        slug: projectPages.slug,
      })
      .from(projectPages)
      .where(eq(projectPages.projectId, projectId));

    // Get logs for each page
    const pagesWithLogs: PageWithLogs[] = await Promise.all(
      pages.map(async (page) => {
        const logs = await getPagePromptLogs(page.id, 50); // Get more logs for admin view
        const totalCreditsUsed = logs.reduce((sum, log) => sum + log.creditsUsed, 0);

        return {
          id: page.id,
          name: page.name,
          slug: page.slug,
          totalCreditsUsed,
          logs,
        };
      })
    );

    return pagesWithLogs;
  } catch (error) {
    console.error("Error fetching project pages with logs:", error);
    return [];
  }
}
