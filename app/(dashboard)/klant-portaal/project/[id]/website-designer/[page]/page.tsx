import WebsiteDesigner from "@/components/dashboard/website-designer";
import { db } from "@/lib/db";
import { projectPages, projects } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";

// Formateer slug naar leesbare naam
function formatPageName(slug: string): string {
    return slug
        .split("-")
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
}

export default async function WebsiteDesignerPage({
    params,
}: {
    params: Promise<{
        id: string;
        page: string;
    }>;
}) {
    const { id, page } = await params;
    const pageName = formatPageName(page);

    // Fetch page data and project credits
    const [pageRow, projectRow] = await Promise.all([
        db
            .select()
            .from(projectPages)
            .where(and(eq(projectPages.projectId, id), eq(projectPages.slug, page)))
            .limit(1),
        db
            .select({ aiCredits: projects.aiCredits })
            .from(projects)
            .where(eq(projects.id, id))
            .limit(1),
    ]);
    
    const pageData = pageRow[0];
    const initialData = JSON.parse(pageData.data);
    const aiCredits = projectRow[0]?.aiCredits ?? 0;

    return (
        <WebsiteDesigner 
            pageName={pageName} 
            projectId={id}
            pageId={pageData.id}
            pageSlug={page}
            initialData={initialData}
            aiCredits={aiCredits}
        />
    );
}