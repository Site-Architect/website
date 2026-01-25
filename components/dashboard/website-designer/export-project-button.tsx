"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { IconDownload, IconLoader2 } from "@tabler/icons-react";
import { toast } from "sonner";
import { exportProjectDesign } from "@/app/actions/design/export";

interface ExportProjectButtonProps {
  projectId: string;
}

export default function ExportProjectButton({ projectId }: ExportProjectButtonProps) {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const result = await exportProjectDesign(projectId);
      
      if (!result.success) {
        toast.error("Export mislukt", {
          description: result.error || "Er is een fout opgetreden bij het exporteren",
        });
        return;
      }

      // Download the JSON file
      const jsonString = JSON.stringify(result.data, null, 2);
      const blob = new Blob([jsonString], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `project-export-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success("Project geëxporteerd", {
        description: "Alle pagina's zijn geëxporteerd als JSON",
      });
    } catch (error) {
      toast.error("Export mislukt", {
        description: "Er is een fout opgetreden bij het exporteren",
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Button
      onClick={handleExport}
      disabled={isExporting}
      variant="outline"
      className="gap-2"
    >
      {isExporting ? (
        <>
          <IconLoader2 className="size-4 animate-spin" />
          Exporteren...
        </>
      ) : (
        <>
          <IconDownload className="size-4" />
          Exporteer volledig project
        </>
      )}
    </Button>
  );
}

