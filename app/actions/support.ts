"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { projects, projectCollaborators } from "@/lib/db/schema";
import { headers } from "next/headers";
import { eq, and } from "drizzle-orm";

export async function sendSupportMessage(projectId: string, content: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.email) {
    return { success: false, error: "Unauthorized" };
  }

  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, projectId))
    .limit(1);

  if (!project) {
    return { success: false, error: "Project not found" };
  }

  const isOwner = project.ownerId === session.user.id;

  if (!isOwner) {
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
      return { success: false, error: "Forbidden" };
    }
  }

  console.log(projectId, session.user.id, content);

  const sendMessage = await fetch("https://backend-production-8931.up.railway.app/send-message", {
    method: "POST",
    body: JSON.stringify({
      projectId,
      userId: session.user.id,
      message: content,
    }),
    headers: {
      "Content-Type": "application/json",
    },
  });

  const data = await sendMessage.json();
  if (!sendMessage.ok) {
    return { success: false, error: data.error };
  }

  return { success: true, message: data.message };
}
