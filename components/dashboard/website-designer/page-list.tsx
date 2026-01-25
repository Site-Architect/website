"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import PageCard from "./page-card";
import AddPageCard from "./add-page-card";
import CreatePageDialog from "./create-page-dialog";
import EmptyState from "./empty-state";
import type { DesignerPage, CreatePageData } from "./types";
import { createProjectPage, deleteProjectPage } from "@/app/actions/project-pages";

interface PageListProps {
  initialPages: DesignerPage[];
  projectId: string;
}

export default function PageList({ initialPages, projectId }: PageListProps) {
  const [pages, setPages] = useState<DesignerPage[]>(initialPages);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleCreatePage = async (data: CreatePageData) => {
    const res = await createProjectPage(projectId, data.name, data.slug);
    if (!res.success || !res.page) {
      toast.error("Fout bij aanmaken pagina", {
        description: res.error ?? "Kon pagina niet aanmaken",
      });
      return;
    }

    const created: DesignerPage = {
      id: res.page.id,
      name: res.page.name,
      slug: res.page.slug,
      isHome: res.page.isHome,
      updatedAt: res.page.updatedAt,
      projectId: res.page.projectId,
    };

    setPages((prev) => [created, ...prev]);
    toast.success("Pagina aangemaakt", {
      description: `${data.name} is succesvol aangemaakt`,
    });
  };

  const handleDeletePage = (pageId: string) => {
    startTransition(async () => {
      const res = await deleteProjectPage(projectId, pageId);
      if (!res.success) {
        toast.error("Fout bij verwijderen pagina", {
          description: res.error ?? "Kon pagina niet verwijderen",
        });
        return;
      }
      setPages((prev) => prev.filter((p) => p.id !== pageId));
      toast.success("Pagina verwijderd", {
        description: "De pagina is succesvol verwijderd",
      });
    });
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
            onDelete={isPending ? undefined : handleDeletePage}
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
