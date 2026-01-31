"use server";

import crypto from "crypto";
import { headers } from "next/headers";
import { eq, and, sql } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  projectPhases,
  phaseChangeLogs,
  projects,
  projectCollaborators,
} from "@/lib/db/schema";
import type { Role } from "@/lib/db/schema";
import { sendPhaseCompletedEmails } from "@/lib/phase-completed-email";

type PhaseStatus = "active" | "completed";
type ChangeType = "created" | "updated" | "completed" | "reactivated" | "deleted";

async function requireAdminSession(): Promise<
  { success: true; userId: string } | { success: false; error: string }
> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return { success: false, error: "Niet ingelogd" };
  }

  const role = session.user.role as Role | undefined;
  if (role !== "admin" && role !== "developer") {
    return { success: false, error: "Geen toegang - alleen admins kunnen dit uitvoeren" };
  }

  return { success: true, userId: session.user.id };
}

function clampProgress(value: number): number {
  return Math.min(100, Math.max(0, Math.round(value)));
}

export async function getProjectPhases(projectId: string) {
  const authResult = await requireAdminSession();
  if (!authResult.success) {
    return { success: false as const, error: authResult.error, phases: undefined };
  }

  try {
    const phases = await db
      .select()
      .from(projectPhases)
      .where(eq(projectPhases.projectId, projectId))
      .orderBy(projectPhases.order);

    return { success: true as const, phases };
  } catch (error) {
    console.error("Error fetching project phases:", error);
    return {
      success: false as const,
      error: "Kon fases niet ophalen",
      phases: undefined,
    };
  }
}

/** Fetches phases for the project status page. Authorized if user is owner, admin/developer, or collaborator. */
export async function getProjectPhasesForProjectPage(projectId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.email) {
    return { success: false as const, error: "Niet ingelogd", phases: undefined };
  }

  try {
    const [project] = await db
      .select()
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1);

    if (!project) {
      return { success: false as const, error: "Project niet gevonden", phases: undefined };
    }

    const isOwner = project.ownerId === session.user.id;
    const role = session.user.role as Role | undefined;
    const isAdminOrDeveloper = role === "admin" || role === "developer";

    if (!isOwner && !isAdminOrDeveloper) {
      const [collab] = await db
        .select()
        .from(projectCollaborators)
        .where(
          and(
            eq(projectCollaborators.projectId, projectId),
            eq(projectCollaborators.userEmail, session.user.email)
          )
        )
        .limit(1);
      if (!collab) {
        return { success: false as const, error: "Geen toegang", phases: undefined };
      }
    }

    const phases = await db
      .select()
      .from(projectPhases)
      .where(eq(projectPhases.projectId, projectId))
      .orderBy(projectPhases.order);

    return { success: true as const, phases };
  } catch (error) {
    console.error("Error fetching project phases for status page:", error);
    return {
      success: false as const,
      error: "Kon fases niet ophalen",
      phases: undefined,
    };
  }
}

export async function createPhase(
  projectId: string,
  data: { name: string; description?: string | null; order?: number }
) {
  const authResult = await requireAdminSession();
  if (!authResult.success) {
    return { success: false, error: authResult.error, phase: undefined };
  }

  const name = typeof data.name === "string" ? data.name.trim() : "";
  if (!name) {
    return { success: false, error: "Naam is verplicht", phase: undefined };
  }

  try {
    const [project] = await db
      .select({ id: projects.id })
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1);

    if (!project) {
      return { success: false, error: "Project niet gevonden", phase: undefined };
    }

    let order = typeof data.order === "number" && data.order >= 0 ? data.order : undefined;
    if (order === undefined) {
      const [maxOrder] = await db
        .select({
          maxOrder: sql<number>`COALESCE(MAX(${projectPhases.order}), -1) + 1`,
        })
        .from(projectPhases)
        .where(eq(projectPhases.projectId, projectId));
      order = maxOrder?.maxOrder ?? 0;
    }

    const id = crypto.randomUUID();
    const [phase] = await db
      .insert(projectPhases)
      .values({
        id,
        projectId,
        name,
        description: data.description ?? null,
        progress: 0,
        status: "active",
        order,
      })
      .returning();

    await db.insert(phaseChangeLogs).values({
      id: crypto.randomUUID(),
      phaseId: id,
      projectId,
      changeType: "created" as ChangeType,
      changedBy: authResult.userId,
      newProgress: 0,
      newStatus: "active",
    });

    return { success: true, phase };
  } catch (error) {
    console.error("Error creating phase:", error);
    return { success: false, error: "Kon fase niet aanmaken", phase: undefined };
  }
}

export async function createPhasesBulk(projectId: string, names: string[]) {
  const authResult = await requireAdminSession();
  if (!authResult.success) {
    return { success: false as const, error: authResult.error, phases: undefined };
  }

  const trimmedNames = Array.isArray(names)
    ? names.map((n) => (typeof n === "string" ? n.trim() : "")).filter(Boolean)
    : [];
  if (trimmedNames.length === 0) {
    return { success: false as const, error: "Geef minstens één fasenaam op", phases: undefined };
  }

  try {
    const [project] = await db
      .select({ id: projects.id })
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1);

    if (!project) {
      return { success: false as const, error: "Project niet gevonden", phases: undefined };
    }

    const [maxOrderRow] = await db
      .select({
        maxOrder: sql<number>`COALESCE(MAX(${projectPhases.order}), -1) + 1`,
      })
      .from(projectPhases)
      .where(eq(projectPhases.projectId, projectId));
    const baseOrder = maxOrderRow?.maxOrder ?? 0;

    const inserted = await db.transaction(async (tx) => {
      const rows: typeof projectPhases.$inferInsert[] = trimmedNames.map((name, index) => ({
        id: crypto.randomUUID(),
        projectId,
        name,
        description: null,
        progress: 0,
        status: "active" as const,
        order: baseOrder + index,
      }));

      const result = await tx.insert(projectPhases).values(rows).returning();

      for (const phase of result) {
        await tx.insert(phaseChangeLogs).values({
          id: crypto.randomUUID(),
          phaseId: phase.id,
          projectId,
          changeType: "created" as ChangeType,
          changedBy: authResult.userId,
          newProgress: 0,
          newStatus: "active",
        });
      }

      return result;
    });

    return { success: true as const, phases: inserted };
  } catch (error) {
    console.error("Error creating phases in bulk:", error);
    return {
      success: false as const,
      error: "Kon fases niet aanmaken",
      phases: undefined,
    };
  }
}

export async function updatePhase(
  phaseId: string,
  data: {
    name?: string;
    description?: string | null;
    progress?: number;
    status?: PhaseStatus;
  }
) {
  const authResult = await requireAdminSession();
  if (!authResult.success) {
    return { success: false, error: authResult.error, phase: undefined };
  }

  if (data.name !== undefined) {
    const name = typeof data.name === "string" ? data.name.trim() : "";
    if (!name) {
      return { success: false, error: "Naam mag niet leeg zijn", phase: undefined };
    }
  }

  if (
    data.progress !== undefined &&
    (typeof data.progress !== "number" || data.progress < 0 || data.progress > 100)
  ) {
    return { success: false, error: "Voortgang moet tussen 0 en 100 liggen", phase: undefined };
  }

  if (
    data.status !== undefined &&
    data.status !== "active" &&
    data.status !== "completed"
  ) {
    return { success: false, error: "Status moet 'active' of 'completed' zijn", phase: undefined };
  }

  try {
    const [existing] = await db
      .select()
      .from(projectPhases)
      .where(eq(projectPhases.id, phaseId))
      .limit(1);

    if (!existing) {
      return { success: false, error: "Fase niet gevonden", phase: undefined };
    }

    const updates: Partial<typeof projectPhases.$inferInsert> = {};
    if (data.name !== undefined) updates.name = data.name.trim();
    if (data.description !== undefined) updates.description = data.description;
    if (data.progress !== undefined) updates.progress = clampProgress(data.progress);
    if (data.status !== undefined) {
      updates.status = data.status;
      if (data.status === "completed" && existing.status !== "completed") {
        updates.completedAt = new Date();
      } else if (data.status === "active") {
        updates.completedAt = null;
      }
    }

    if (Object.keys(updates).length === 0) {
      return { success: true, phase: existing };
    }

    const [phase] = await db
      .update(projectPhases)
      .set(updates)
      .where(eq(projectPhases.id, phaseId))
      .returning();

    if (!phase) {
      return { success: false, error: "Fase niet bijgewerkt", phase: undefined };
    }

    const statusChanged = data.status !== undefined && data.status !== existing.status;
    let changeType: ChangeType = "updated";
    if (statusChanged) {
      changeType = data.status === "completed" ? "completed" : "reactivated";
    }

    await db.insert(phaseChangeLogs).values({
      id: crypto.randomUUID(),
      phaseId,
      projectId: existing.projectId,
      changeType,
      changedBy: authResult.userId,
      previousProgress: existing.progress,
      newProgress: phase.progress,
      previousStatus: existing.status,
      newStatus: phase.status,
    });

    if (data.status === "completed" && existing.status !== "completed") {
      sendPhaseCompletedEmails(existing.projectId, phase.name).catch((err) => {
        console.error("Phase-completed email failed:", err);
      });
    }

    return { success: true, phase };
  } catch (error) {
    console.error("Error updating phase:", error);
    return { success: false, error: "Kon fase niet bijwerken", phase: undefined };
  }
}

export async function deletePhase(phaseId: string) {
  const authResult = await requireAdminSession();
  if (!authResult.success) {
    return { success: false, error: authResult.error };
  }

  try {
    const [existing] = await db
      .select()
      .from(projectPhases)
      .where(eq(projectPhases.id, phaseId))
      .limit(1);

    if (!existing) {
      return { success: false, error: "Fase niet gevonden" };
    }

    await db.insert(phaseChangeLogs).values({
      id: crypto.randomUUID(),
      phaseId,
      projectId: existing.projectId,
      changeType: "deleted" as ChangeType,
      changedBy: authResult.userId,
      previousProgress: existing.progress,
      previousStatus: existing.status,
    });

    await db.delete(projectPhases).where(eq(projectPhases.id, phaseId));

    return { success: true };
  } catch (error) {
    console.error("Error deleting phase:", error);
    return { success: false, error: "Kon fase niet verwijderen" };
  }
}

export async function reorderPhases(projectId: string, orderedPhaseIds: string[]) {
  const authResult = await requireAdminSession();
  if (!authResult.success) {
    return { success: false, error: authResult.error };
  }

  if (!Array.isArray(orderedPhaseIds) || orderedPhaseIds.length === 0) {
    return { success: false, error: "Geef een niet-lege lijst van fase-ids op" };
  }

  try {
    const phasesInProject = await db
      .select({ id: projectPhases.id })
      .from(projectPhases)
      .where(eq(projectPhases.projectId, projectId));

    if (orderedPhaseIds.length !== phasesInProject.length) {
      return {
        success: false,
        error: "Geef exact alle fase-ids van dit project op in de gewenste volgorde",
      };
    }

    const inputIdSet = new Set(orderedPhaseIds);
    if (orderedPhaseIds.length !== inputIdSet.size) {
      return { success: false, error: "Dubbele fase-ids zijn niet toegestaan" };
    }

    const projectIdSet = new Set(phasesInProject.map((p) => p.id));
    const invalid = orderedPhaseIds.filter((id) => !projectIdSet.has(id));
    if (invalid.length > 0) {
      return { success: false, error: "Sommige fase-ids horen niet bij dit project" };
    }

    await db.transaction(async (tx) => {
      for (let i = 0; i < orderedPhaseIds.length; i++) {
        await tx
          .update(projectPhases)
          .set({ order: i })
          .where(
            and(
              eq(projectPhases.id, orderedPhaseIds[i]!),
              eq(projectPhases.projectId, projectId)
            )
          );
      }
    });

    const phasesAfterReorder = await db
      .select({ id: projectPhases.id, progress: projectPhases.progress, status: projectPhases.status })
      .from(projectPhases)
      .where(eq(projectPhases.projectId, projectId));

    for (const phase of phasesAfterReorder) {
      await db.insert(phaseChangeLogs).values({
        id: crypto.randomUUID(),
        phaseId: phase.id,
        projectId,
        changeType: "updated" as ChangeType,
        changedBy: authResult.userId,
        newProgress: phase.progress,
        newStatus: phase.status,
      });
    }

    return { success: true };
  } catch (error) {
    console.error("Error reordering phases:", error);
    return { success: false, error: "Kon volgorde niet bijwerken" };
  }
}

export async function toggleCompletion(phaseId: string) {
  const authResult = await requireAdminSession();
  if (!authResult.success) {
    return { success: false, error: authResult.error, phase: undefined };
  }

  try {
    const [existing] = await db
      .select()
      .from(projectPhases)
      .where(eq(projectPhases.id, phaseId))
      .limit(1);

    if (!existing) {
      return { success: false, error: "Fase niet gevonden", phase: undefined };
    }

    const newStatus: PhaseStatus =
      existing.status === "completed" ? "active" : "completed";
    const newProgress = newStatus === "completed" ? 100 : existing.progress;
    const completedAt = newStatus === "completed" ? new Date() : null;

    const [phase] = await db
      .update(projectPhases)
      .set({ status: newStatus, progress: newProgress, completedAt })
      .where(eq(projectPhases.id, phaseId))
      .returning();

    if (!phase) {
      return { success: false, error: "Fase niet bijgewerkt", phase: undefined };
    }

    const changeType: ChangeType =
      newStatus === "completed" ? "completed" : "reactivated";

    await db.insert(phaseChangeLogs).values({
      id: crypto.randomUUID(),
      phaseId,
      projectId: existing.projectId,
      changeType,
      changedBy: authResult.userId,
      previousProgress: existing.progress,
      newProgress: phase.progress,
      previousStatus: existing.status,
      newStatus: phase.status,
    });

    if (newStatus === "completed") {
      sendPhaseCompletedEmails(existing.projectId, phase.name).catch((err) => {
        console.error("Phase-completed email failed:", err);
      });
    }

    return { success: true, phase };
  } catch (error) {
    console.error("Error toggling phase completion:", error);
    return { success: false, error: "Kon voltooiing niet wijzigen", phase: undefined };
  }
}
