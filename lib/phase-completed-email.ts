import { eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { projects, user } from "@/lib/db/schema";
import { resend } from "@/lib/resend";
import { shouldSendEmail } from "@/lib/utils/email-preferences";
import { PhaseCompletedEmail } from "@/components/email-template/phase-completed";

const FROM_EMAIL = "Site Architect <info@mail.sitearchitect.be>";

function getStatusPageUrl(projectId: string): string {
  const baseUrl =
    process.env.BETTER_AUTH_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.NEXT_PUBLIC_BASE_URL ||
    "http://localhost:3000";
  return `${baseUrl}/klant-portaal/project/${projectId}/status`;
}

/**
 * Sends phase-completed email to project owner and platform admins (role admin/developer)
 * who have projectUpdates enabled. Uses Resend like other project emails.
 */
export async function sendPhaseCompletedEmails(
  projectId: string,
  phaseName: string
): Promise<void> {
  try {
    const [project] = await db
      .select({ name: projects.name, ownerId: projects.ownerId })
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1);

    if (!project) {
      console.error("sendPhaseCompletedEmails: project not found", projectId);
      return;
    }

    const projectName = project.name;
    const statusPageUrl = getStatusPageUrl(projectId);

    const ownerUser = await db
      .select({ id: user.id, name: user.name, email: user.email })
      .from(user)
      .where(eq(user.id, project.ownerId))
      .limit(1);

    const adminUsers = await db
      .select({ id: user.id, name: user.name, email: user.email })
      .from(user)
      .where(inArray(user.role, ["admin", "developer"]));

    const seenIds = new Set<string>();
    const recipients: { id: string; name: string; email: string }[] = [];

    if (ownerUser[0]) {
      seenIds.add(ownerUser[0].id);
      recipients.push({
        id: ownerUser[0].id,
        name: ownerUser[0].name ?? "Gebruiker",
        email: ownerUser[0].email,
      });
    }

    for (const u of adminUsers) {
      if (!seenIds.has(u.id)) {
        seenIds.add(u.id);
        recipients.push({
          id: u.id,
          name: u.name ?? "Gebruiker",
          email: u.email,
        });
      }
    }

    for (const recipient of recipients) {
      const ok = await shouldSendEmail(recipient.id, "projectUpdates");
      if (!ok) continue;

      try {
        const { error } = await resend.emails.send({
          from: FROM_EMAIL,
          to: [recipient.email],
          subject: `Fase voltooid: ${phaseName} – ${projectName}`,
          react: PhaseCompletedEmail({
            recipientName: recipient.name,
            phaseName,
            projectName,
            statusPageUrl,
          }),
        });

        if (error) {
          console.error("Failed to send phase-completed email:", error, {
            to: recipient.email,
            projectId,
            phaseName,
          });
        }
      } catch (err) {
        console.error("Error sending phase-completed email:", err, {
          to: recipient.email,
          projectId,
          phaseName,
        });
      }
    }
  } catch (error) {
    console.error("Error in sendPhaseCompletedEmails:", error, {
      projectId,
      phaseName,
    });
  }
}
