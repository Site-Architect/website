"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogTrigger,
} from "@/components/ui/dialog";

interface PageHeaderProps {
  onNewPageClick: () => void;
}

export default function PageHeader({ onNewPageClick }: PageHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Website Pagina's</h1>
        <p className="text-muted-foreground mt-1">Beheer en bewerk de pagina's van je website</p>
      </div>
      
      <Button onClick={onNewPageClick} className="gap-2">
        <Plus className="size-4" />
        Nieuwe pagina
      </Button>
    </div>
  );
}
