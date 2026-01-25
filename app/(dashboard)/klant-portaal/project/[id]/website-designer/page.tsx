import PageList from "@/components/dashboard/website-designer/page-list";
import type { DesignerPage } from "@/components/dashboard/website-designer/types";
import { db } from "@/lib/db";
import { projectPages } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import Title from "@/components/dashboard/title";
import ExportProjectButton from "@/components/dashboard/website-designer/export-project-button";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export default async function WebsiteDesignerPage({ 
  params 
}: { 
  params: Promise<{ id: string }> 
}) {
  const { id } = await params;

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const isAdmin = session?.user?.role === "admin";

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
      <div className="flex items-center justify-between">
        <Title title="Website Designer" description="Maak je website eenvoudig aan met de Website Designer" />
        {isAdmin && <ExportProjectButton projectId={id} />}
      </div>

      <PageList initialPages={pages} projectId={id} />
    </div>
  );
}
