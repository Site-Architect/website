import WebsiteDesignerWrapper from "@/components/dashboard/website-designer/website-designer-wrapper";
import { db } from "@/lib/db";
import { projectPages, projects } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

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

    const session = await auth.api.getSession({
        headers: await headers(),
    });

    const isAdmin = session?.user?.role === "admin";

    return (
        <WebsiteDesignerWrapper
            pageName={pageName}
            projectId={id}
            pageId={pageData.id}
            pageSlug={page}
            initialData={initialData}
            aiCredits={aiCredits}
            isAdmin={isAdmin}
        />
    );
}