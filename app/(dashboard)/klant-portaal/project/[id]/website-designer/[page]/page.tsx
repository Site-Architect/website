import WebsiteDesigner from "@/components/dashboard/website-designer";
import { db } from "@/lib/db";
import { projectPages } from "@/lib/db/schema";
import { initialData } from "@/lib/puck/config";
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

    const row = await db
    .select()
    .from(projectPages)
    .where(and(eq(projectPages.projectId, id), eq(projectPages.slug, page)))
    .limit(1);
    
    const initialData = JSON.parse(row[0].data);

    return (
        <WebsiteDesigner 
            pageName={pageName} 
            projectId={id} 
            pageSlug={page}
            initialData={initialData} 
        />
    );
}