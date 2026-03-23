import BeforeStart from "@/components/dashboard/project-page/before-start";
import ProjectPageHeader from "@/components/dashboard/project-page/header";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { projectCollaborators, projects, type Role } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session?.user?.email) {
        redirect("/inloggen");
    }

    const [project] = await db.select().from(projects).where(eq(projects.id, id)).limit(1);

    if (!project) {
        return (
            <div className="space-y-4 max-w-5xl">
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
                <div className="space-y-4 max-w-5xl">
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

    return (
        <div className="space-y-4">
            <ProjectPageHeader
                id={id}
                submitted={project?.submitted ?? false}
                active={project?.active ?? false}
            />
            <BeforeStart id={id} />
        </div>
    )
}