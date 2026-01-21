import { db } from "@/lib/db";
import { projects, user } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import ProjectTable from "./project-table";

export type ProjectWithOwner = {
    id: string;
    name: string;
    ownerId: string;
    ownerName: string;
    ownerEmail: string;
    active: boolean;
    aiCredits: number;
    submitted: boolean;
    createdAt: Date;
    updatedAt: Date;
};

export default async function ProjectManage() {
    // Fetch all projects with owner info
    const allProjects = await db.select().from(projects);
    
    // Fetch owner info for each project
    const projectsWithOwners: ProjectWithOwner[] = await Promise.all(
        allProjects.map(async (p) => {
            const [owner] = await db
                .select({ name: user.name, email: user.email })
                .from(user)
                .where(eq(user.id, p.ownerId))
                .limit(1);
            
            return {
                id: p.id,
                name: p.name,
                ownerId: p.ownerId,
                ownerName: owner?.name ?? "Onbekend",
                ownerEmail: owner?.email ?? "",
                active: p.active,
                aiCredits: p.aiCredits,
                submitted: p.submitted,
                createdAt: p.createdAt,
                updatedAt: p.updatedAt,
            };
        })
    );

    return <ProjectTable projects={projectsWithOwners} />;
}
