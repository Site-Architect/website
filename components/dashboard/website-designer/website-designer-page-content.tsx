"use client";

import { useIsMobile } from "@/hooks/use-mobile";
import MobileRestriction from "./mobile-restriction";
import PageList from "./page-list";
import Title from "@/components/dashboard/title";
import ExportProjectButton from "./export-project-button";
import type { DesignerPage } from "./types";

type WebsiteDesignerPageContentProps = {
  pages: DesignerPage[];
  projectId: string;
  isAdmin: boolean;
};

export default function WebsiteDesignerPageContent({
  pages,
  projectId,
  isAdmin,
}: WebsiteDesignerPageContentProps) {
  const isMobile = useIsMobile();

  if (isMobile) {
    return <MobileRestriction projectId={projectId} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Title title="Website Designer" description="Maak je website eenvoudig aan met de Website Designer" />
        {isAdmin && <ExportProjectButton projectId={projectId} />}
      </div>
      <PageList initialPages={pages} projectId={projectId} />
    </div>
  );
}
