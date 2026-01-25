"use server";

import { db } from "@/lib/db";
import { projectInvites, projectCollaborators, projects, user } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { resend } from "@/lib/resend";
import { ProjectInviteEmail } from "@/components/email-template/project-invite";
import { ColleagueRemovedEmail } from "@/components/email-template/colleague-removed";
import { shouldSendEmail } from "@/lib/utils/email-preferences";
import crypto from "crypto";
import { headers } from "next/headers";

export async function getProjectInvitesAndCollaborators(
  projectId: string,
  userEmail: string
) {
  try {
    // Check if user is project owner
    const project = await db
      .select()
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1);

    if (!project.length) {
      return { error: "Project niet gevonden" };
    }

    const owner = await db
      .select()
      .from(user)
      .where(eq(user.id, project[0].ownerId))
      .limit(1);

    if (!owner.length || owner[0].email !== userEmail) {
      return { error: "Niet geautoriseerd" };
    }

    // Get all invites for this project
    let invites: any[] = [];
    let collaborators: any[] = [];
    
    try {
      invites = await db
        .select()
        .from(projectInvites)
        .where(eq(projectInvites.projectId, projectId));
    } catch (err) {
      console.error("Error fetching invites (table may not exist yet):", err);
    }

    // Get all collaborators for this project
    try {
      collaborators = await db
        .select()
        .from(projectCollaborators)
        .where(eq(projectCollaborators.projectId, projectId));
    } catch (err) {
      console.error("Error fetching collaborators (table may not exist yet):", err);
    }

    return {
      invites,
      collaborators,
      projectName: project[0].name,
    };
  } catch (error) {
    console.error("Error fetching invites:", error);
    return { 
      error: "Database tabellen nog niet aangemaakt. Run: npx drizzle-kit generate && npx drizzle-kit migrate",
      invites: [],
      collaborators: []
    };
  }
}

export async function sendProjectInvite(
  projectId: string,
  inviterEmail: string,
  inviterName: string,
  inviteeEmail: string,
  projectName: string
) {
  try {
    // Check if invite already exists
    const existingInvite = await db
      .select()
      .from(projectInvites)
      .where(
        and(
          eq(projectInvites.projectId, projectId),
          eq(projectInvites.inviteeEmail, inviteeEmail)
        )
      )
      .limit(1);

    if (existingInvite.length > 0) {
      return { error: "Een uitnodiging naar dit e-mailadres bestaat al" };
    }

    // Check if already a collaborator
    const existingCollaborator = await db
      .select()
      .from(projectCollaborators)
      .where(
        and(
          eq(projectCollaborators.projectId, projectId),
          eq(projectCollaborators.userEmail, inviteeEmail)
        )
      )
      .limit(1);

    if (existingCollaborator.length > 0) {
      return { error: "Deze persoon is al een collega op dit project" };
    }

    // Generate token
    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    // Create invite
    const inviteId = crypto.randomUUID();
    await db.insert(projectInvites).values({
      id: inviteId,
      projectId,
      inviterEmail,
      inviteeEmail,
      status: "pending",
      token,
      expiresAt: expiresAt,
      createdAt: new Date(),
    });

    // Check if invitee has email notifications enabled
    const inviteeUser = await db
      .select()
      .from(user)
      .where(eq(user.email, inviteeEmail))
      .limit(1);

    let shouldSend = true;
    if (inviteeUser.length > 0) {
      shouldSend = await shouldSendEmail(inviteeUser[0].id, 'projectUpdates');
    }

    // Send email only if user preferences allow it
    if (shouldSend) {
      const headersList = await headers();
      const host = headersList.get("host") || "localhost:3000";
      const protocol = process.env.NODE_ENV === "production" ? "https" : "http";
      const acceptUrl = `${protocol}://${host}/klant-portaal/accept-invite?token=${token}`;

      const { data, error } = await resend.emails.send({
        from: "Site Architect <info@mail.sitearchitect.be>",
        to: inviteeEmail,
        subject: `Uitnodiging voor project: ${projectName}`,
        react: ProjectInviteEmail({
          inviterName,
          inviterEmail,
          projectName,
          acceptUrl,
        }),
      });

      if (error) {
        console.error("Error sending invite:", error);
        return { error: "Fout bij verzenden uitnodiging" };
      }
    }

    return { success: true, inviteId };
  } catch (error) {
    console.error("Error sending invite:", error);
    return { error: "Fout bij verzenden uitnodiging" };
  }
}

export async function cancelProjectInvite(inviteId: string) {
  try {
    await db.delete(projectInvites).where(eq(projectInvites.id, inviteId));
    return { success: true };
  } catch (error) {
    console.error("Error deleting invite:", error);
    return { error: "Fout bij verwijderen uitnodiging" };
  }
}

export async function removeProjectCollaborator(
  collaboratorId: string,
  removedByEmail: string,
  removedByName: string,
  projectName: string,
  collaboratorEmail: string,
  projectId: string
) {
  try {
    // Delete collaborator
    await db
      .delete(projectCollaborators)
      .where(eq(projectCollaborators.id, collaboratorId));

    // Also delete the corresponding invite
    await db
      .delete(projectInvites)
      .where(
        and(
          eq(projectInvites.projectId, projectId),
          eq(projectInvites.inviteeEmail, collaboratorEmail)
        )
      );

    // Check if collaborator has email notifications enabled
    const collaboratorUser = await db
      .select()
      .from(user)
      .where(eq(user.email, collaboratorEmail))
      .limit(1);

    let shouldSend = true;
    if (collaboratorUser.length > 0) {
      shouldSend = await shouldSendEmail(collaboratorUser[0].id, 'projectUpdates');
    }

    // Send email only if user preferences allow it
    if (shouldSend) {
      await resend.emails.send({
        from: "Site Architect <noreply@sitearchitect.nl>",
        to: collaboratorEmail,
        subject: `Toegang ingetrokken voor project: ${projectName}`,
        react: ColleagueRemovedEmail({
          removedByName,
          removedByEmail,
          projectName,
        }),
      });
    }

    return { success: true };
  } catch (error) {
    console.error("Error removing collaborator:", error);
    return { error: "Fout bij verwijderen collega" };
  }
}

export async function getInviteInfo(token: string) {
  try {
    const invite = await db
      .select()
      .from(projectInvites)
      .where(eq(projectInvites.token, token))
      .limit(1);

    if (!invite.length) {
      return { error: "Uitnodiging niet gevonden" };
    }

    const inviteData = invite[0];

    // Check if expired
    if (new Date(inviteData.expiresAt) < new Date()) {
      return { error: "Uitnodiging verlopen" };
    }

    // Check if already accepted
    if (inviteData.status === "accepted") {
      return { error: "Uitnodiging al geaccepteerd" };
    }

    // Get project info
    const project = await db
      .select()
      .from(projects)
      .where(eq(projects.id, inviteData.projectId))
      .limit(1);

    if (!project.length) {
      return { error: "Project niet gevonden" };
    }

    return {
      inviterEmail: inviteData.inviterEmail,
      inviteeEmail: inviteData.inviteeEmail,
      projectName: project[0].name,
      projectId: inviteData.projectId,
      createdAt: inviteData.createdAt,
    };
  } catch (error) {
    console.error("Error getting invite info:", error);
    return { error: "Fout bij ophalen uitnodiging" };
  }
}

export async function acceptProjectInvite(token: string, userEmail: string) {
  try {
    // Find invite
    const invite = await db
      .select()
      .from(projectInvites)
      .where(eq(projectInvites.token, token))
      .limit(1);

    if (!invite.length) {
      return { error: "Uitnodiging niet gevonden" };
    }

    const inviteData = invite[0];

    // Check if the email matches
    if (inviteData.inviteeEmail !== userEmail) {
      return { error: "Deze uitnodiging is niet voor dit account" };
    }

    // Check if expired
    if (new Date(inviteData.expiresAt) < new Date()) {
      return { error: "Uitnodiging verlopen" };
    }

    // Check if already accepted
    if (inviteData.status === "accepted") {
      return { error: "Uitnodiging al geaccepteerd" };
    }

    // Create collaborator
    const collaboratorId = crypto.randomUUID();
    await db.insert(projectCollaborators).values({
      id: collaboratorId,
      projectId: inviteData.projectId,
      userEmail: inviteData.inviteeEmail,
      addedBy: inviteData.inviterEmail,
      createdAt: new Date(),
    });

    // Update invite status
    await db
      .update(projectInvites)
      .set({
        status: "accepted",
        acceptedAt: new Date(),
      })
      .where(eq(projectInvites.id, inviteData.id));

    return {
      success: true,
      projectId: inviteData.projectId,
    };
  } catch (error) {
    console.error("Error accepting invite:", error);
    return { error: "Fout bij accepteren uitnodiging" };
  }
}
