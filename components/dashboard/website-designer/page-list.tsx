"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageCard from "./page-card";
import AddPageCard from "./add-page-card";
import CreatePageDialog from "./create-page-dialog";
import EmptyState from "./empty-state";
import type { DesignerPage, CreatePageData } from "./types";

interface PageListProps {
  initialPages: DesignerPage[];
  projectId: string;
}

export default function PageList({ initialPages, projectId }: PageListProps) {
  const [pages, setPages] = useState<DesignerPage[]>(initialPages);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleCreatePage = (data: CreatePageData) => {
    // TODO: Implementeer API call om pagina aan te maken
    const newPage: DesignerPage = {
      id: Date.now().toString(),
      name: data.name,
      slug: data.slug,
      isHome: pages.length === 0,
      updatedAt: new Date(),
      projectId,
    };
    
    setPages([...pages, newPage]);
  };

  const handleDeletePage = (pageId: string) => {
    // TODO: Implementeer API call om pagina te verwijderen
    setPages(pages.filter(p => p.id !== pageId));
  };

  if (pages.length === 0) {
    return (
      <>
        <EmptyState onCreateClick={() => setIsDialogOpen(true)} />
        <CreatePageDialog 
          open={isDialogOpen} 
          onOpenChange={setIsDialogOpen}
          onSubmit={handleCreatePage}
        />
      </>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {pages.map((page) => (
          <PageCard
            key={page.id}
            page={page}
            onDelete={handleDeletePage}
          />
        ))}
        <AddPageCard onClick={() => setIsDialogOpen(true)} />
      </div>

      <CreatePageDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen}
        onSubmit={handleCreatePage}
      />
    </>
  );
}
