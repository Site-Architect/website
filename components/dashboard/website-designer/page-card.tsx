"use client";

import { FileText, Home, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import type { DesignerPage } from "./types";

interface PageCardProps {
  page: DesignerPage;
  onDelete?: (pageId: string) => void;
}

export default function PageCard({ page, onDelete }: PageCardProps) {
  const router = useRouter();

  const handleEdit = () => {
    router.push(`/klant-portaal/project/${page.projectId}/website-designer/${page.slug}`);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete?.(page.id);
  };

  return (
    <div
      onClick={handleEdit}
      className="group relative bg-card border border-border rounded-xl p-4 hover:border-primary/50 hover:shadow-md transition-all duration-200 cursor-pointer"
    >
      {/* Page Icon & Info */}
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${page.isHome ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
          {page.isHome ? <Home className="size-5" /> : <FileText className="size-5" />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-medium text-foreground truncate">{page.name}</h3>
            {page.isHome && (
              <span className="text-[10px] font-medium bg-primary/10 text-primary px-1.5 py-0.5 rounded">
                HOME
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground truncate">/{page.slug}</p>
        </div>
      </div>

      {/* Actions */}
      <div className="absolute top-3 right-3 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          size="sm"
          variant="ghost"
          className="size-8 p-0"
          onClick={(e) => {
            e.stopPropagation();
            handleEdit();
          }}
        >
          <Pencil className="size-4" />
        </Button>
        {!page.isHome && onDelete && (
          <Button
            size="sm"
            variant="ghost"
            className="size-8 p-0 text-destructive hover:text-destructive"
            onClick={handleDelete}
          >
            <Trash2 className="size-4" />
          </Button>
        )}
      </div>

      {/* Footer */}
      <div className="mt-4 pt-3 border-t border-border">
        <p className="text-xs text-muted-foreground">
          Laatst bewerkt: {page.updatedAt.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric' })}
        </p>
      </div>
    </div>
  );
}
