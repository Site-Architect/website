"use client";

import { FileCode, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  onCreateClick: () => void;
}

export default function EmptyState({ onCreateClick }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 border-2 border-dashed border-border rounded-xl">
      <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
        <FileCode className="size-8 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-medium text-foreground mb-1">Geen pagina's</h3>
      <p className="text-muted-foreground text-sm mb-4">Maak je eerste pagina aan om te beginnen</p>
      <Button onClick={onCreateClick} className="gap-2">
        <Plus className="size-4" />
        Nieuwe pagina
      </Button>
    </div>
  );
}
