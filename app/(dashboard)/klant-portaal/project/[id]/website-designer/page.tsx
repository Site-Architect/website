import type { DesignerPage } from "@/components/dashboard/website-designer/types";
import WebsiteDesignerPageContent from "@/components/dashboard/website-designer/website-designer-page-content";
import { db } from "@/lib/db";
import { projectPages } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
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
    <WebsiteDesignerPageContent pages={pages} projectId={id} isAdmin={!!isAdmin} />
  );
}
