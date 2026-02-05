import BeforeStart from "@/components/dashboard/project-page/before-start";
import ProjectPageHeader from "@/components/dashboard/project-page/header";
import { db } from "@/lib/db";
import { projects } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const [project] = await db.select().from(projects).where(eq(projects.id, id)).limit(1);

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