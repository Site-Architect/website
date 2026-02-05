import InviteColleaguesContent from "@/components/dashboard/invite-colleagues";
import { db } from "@/lib/db";
import { projects } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { headers } from "next/headers";

export default async function InviteColleaguesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // Get session server-side
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.email) {
    redirect("/inloggen");
  }

  const project = await db.select().from(projects).where(eq(projects.id, id)).limit(1);

  if (!project.length) {
    redirect("/klant-portaal");
  }

  return (
    <InviteColleaguesContent
      projectId={id}
      projectName={project[0].name}
      userEmail={session.user.email}
      userName={session.user.name || "Gebruiker"}
    />
  );
}
