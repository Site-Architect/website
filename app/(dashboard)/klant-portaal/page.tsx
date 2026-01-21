import Title from "@/components/dashboard/title";
import Projects, { type Project } from "@/components/dashboard/projects";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { projects, projectCollaborators, user } from "@/lib/db/schema";
import { eq, inArray } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function KlantPortaal() {
    const session = await auth.api.getSession({
        headers: await headers()
    })

    if (!session) {
        redirect("/inloggen")
    }

    // Get user's maxProjects limit
    const [userData] = await db
        .select({ maxProjects: user.maxProjects })
        .from(user)
        .where(eq(user.id, session.user.id))
        .limit(1);

    // Get own projects
    const ownProjects: Project[] = await db.select().from(projects).where(eq(projects.ownerId, session.user.id))

    // Get invited projects (where user is a collaborator)
    let invitedProjects: Project[] = [];
    try {
        const collaborations = await db
            .select()
            .from(projectCollaborators)
            .where(eq(projectCollaborators.userEmail, session.user.email));
        
        if (collaborations.length > 0) {
            const invitedProjectIds = collaborations.map(c => c.projectId);
            const invitedProjectsData = await db
                .select()
                .from(projects)
                .where(inArray(projects.id, invitedProjectIds));
            
            invitedProjects = invitedProjectsData.map(p => ({
                ...p,
                isInvited: true
            }));
        }
    } catch (error) {
        // Table might not exist yet
        console.error("Error fetching invited projects:", error);
    }

    // Combine all projects
    const allProjects = [...ownProjects, ...invitedProjects];

    return (
        <div className="space-y-4">
            <Title title="Klant Portaal" description="Hier kunt u uw project (websites) beheren." />
            <Projects 
                projects={allProjects} 
                ownedProjectCount={ownProjects.length}
                maxProjects={userData?.maxProjects ?? 2}
            />
        </div>
    );
}