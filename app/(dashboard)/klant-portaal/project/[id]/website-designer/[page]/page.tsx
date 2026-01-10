import WebsiteDesigner from "@/components/dashboard/website-designer";
import { initialData } from "@/lib/puck/config";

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
    
    return (
        <WebsiteDesigner 
            pageName={pageName} 
            projectId={id} 
            pageSlug={page}
            initialData={initialData} 
        />
    );
}