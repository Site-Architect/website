import PageList from "@/components/dashboard/website-designer/page-list";
import type { DesignerPage } from "@/components/dashboard/website-designer/types";
import { db } from "@/lib/db";
import { projectPages } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import Title from "@/components/dashboard/title";

export default async function WebsiteDesignerPage({ 
  params 
}: { 
  params: Promise<{ id: string }> 
}) {
  const { id } = await params;

  const rows = await db
    .select()
    .from(projectPages)
    .where(eq(projectPages.projectId, id))
    .orderBy(desc(projectPages.updatedAt));

  const pages: DesignerPage[] = rows.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    isHome: row.isHome,
    updatedAt: row.updatedAt,
    projectId: row.projectId,
  }));

  return (
    <div className="space-y-6 max-w-5xl">
      <Title title="Website Designer" description="Maak je website eenvoudig aan met de Website Designer" />

      <PageList initialPages={pages} projectId={id} />
    </div>
  );
}
