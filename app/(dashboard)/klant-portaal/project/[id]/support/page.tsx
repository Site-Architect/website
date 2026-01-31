import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { projects, projectCollaborators } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import Title from "@/components/dashboard/title";
import { AlertCircle } from "lucide-react";
import type { Role } from "@/lib/db/schema";
import SupportChat from "@/components/dashboard/support/support-chat";
import StreamProvider from "@/components/dashboard/support/stream-provider";

export default async function SupportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.email) {
    redirect("/inloggen");
  }

  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, id))
    .limit(1);

  if (!project) {
    return (
      <div className="space-y-6 max-w-5xl">
        <Title
          title="Support"
          description="Chat met support voor dit project"
        />
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-destructive">
              <AlertCircle className="size-5 shrink-0" />
              <p>Project niet gevonden</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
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
          eq(projectCollaborators.projectId, id),
          eq(projectCollaborators.userEmail, session.user.email)
        )
      )
      .limit(1);

    if (!collab) {
      return (
        <div className="space-y-6 max-w-5xl">
          <Title
            title="Support"
            description="Chat met support voor dit project"
          />
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 text-destructive">
                <AlertCircle className="size-5 shrink-0" />
                <p>Geen toegang</p>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }
  }

  const revalidateChats = async () => {
    const response = await fetch(`http://localhost:3001/get-message/${project.id}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      next: {
        revalidate: 3600,
      },
    });
    if (!response.ok) {
      return { success: false, error: "Failed to revalidate chats" };
    }
    const data = await response.json();
    console.log(data);
    return { success: true, message: "Chats revalidated" };
  }

  await revalidateChats();

  return (
    <div className="space-y-6">
      <Title
        title="Support"
        description="Chat met support voor dit project"
      />
      <StreamProvider>
        <SupportChat projectId={project.id} />
      </StreamProvider>
    </div>
  );
}
