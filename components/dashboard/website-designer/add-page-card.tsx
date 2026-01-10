"use client";

import { Plus } from "lucide-react";

interface AddPageCardProps {
  onClick: () => void;
}

export default function AddPageCard({ onClick }: AddPageCardProps) {
  return (
    <div
      onClick={onClick}
      className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-border rounded-xl hover:border-primary/50 hover:bg-muted/30 transition-all duration-200 cursor-pointer min-h-[140px]"
    >
      <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center mb-2">
        <Plus className="size-5 text-muted-foreground" />
      </div>
      <span className="text-sm font-medium text-muted-foreground">Nieuwe pagina</span>
    </div>
  );
}
