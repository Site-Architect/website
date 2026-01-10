import Title from "@/components/dashboard/title";
import PageList from "@/components/dashboard/website-designer/page-list";
import type { DesignerPage } from "@/components/dashboard/website-designer/types";

// Mock data - vervang later met database fetch
const mockPages: DesignerPage[] = [
  { id: "1", name: "Home", slug: "home", isHome: true, updatedAt: new Date(), projectId: "" },
  { id: "2", name: "Over ons", slug: "over-ons", isHome: false, updatedAt: new Date(), projectId: "" },
  { id: "3", name: "Contact", slug: "contact", isHome: false, updatedAt: new Date(), projectId: "" },
];

export default async function WebsiteDesignerPage({ 
  params 
}: { 
  params: Promise<{ id: string }> 
}) {
  const { id } = await params;

  // TODO: Fetch pages from database
  // const pages = await db.select().from(designerPages).where(eq(designerPages.projectId, id));
  
  const pages = mockPages.map(page => ({ ...page, projectId: id }));

  return (
    <div className="space-y-6 max-w-5xl">
      <Title title="Website Designer" description="Maak je website eenvoudig aan met de Website Designer" />

      <PageList initialPages={pages} projectId={id} />
    </div>
  );
}
