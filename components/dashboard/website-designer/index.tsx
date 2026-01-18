"use client"

import { overrides } from "@/components/overrides";
import { config } from "@/lib/puck/config";
import { Config, Data, Overrides, Puck } from "@measured/puck";
import "@measured/puck/puck.css";
import { useCallback, useEffect, useState, useMemo } from "react";
import WebsiteDesignerSidebar from "./sidebar";
import { savePageDesign } from "@/app/actions/design/save";
import { Toaster } from "@/components/ui/sonner"
import { toast } from "sonner";
import { DesignAction } from "@/lib/ai-design/types";
import { applySingleAction } from "@/lib/ai-design/apply-actions";

function stableStringify(value: unknown): string {
  const seen = new WeakSet<object>();

  const normalize = (v: any): any => {
    if (v === null) return null;
    if (v === undefined) return undefined;
    if (typeof v !== "object") return v;

    if (seen.has(v)) return "[Circular]";
    seen.add(v);

    if (Array.isArray(v)) return v.map(normalize);

    const out: Record<string, any> = {};
    for (const key of Object.keys(v).sort()) {
      const next = normalize(v[key]);
      if (next !== undefined) out[key] = next;
    }
    return out;
  };

  return JSON.stringify(normalize(value));
}

export type WebsiteDesignerProps = {
    pageName: string;
    projectId: string;
    pageSlug: string;
    initialData: Data;
}

export default function WebsiteDesigner({
    pageName,
    projectId,
    pageSlug,
    initialData,
}: WebsiteDesignerProps) {
    const [data, setData] = useState<Data>(initialData);
    const [lastSavedHash, setLastSavedHash] = useState(() => stableStringify(initialData));

    const handleSave = useCallback(async (saveData: Data) => {
      
      // Robuuste check: vergelijk met laatst opgeslagen snapshot (niet met de initiële props)
      const nextHash = stableStringify(saveData);
      if (nextHash === lastSavedHash) {
        toast.error("Website designer", {
          descriptionClassName: "text-sm text-foreground/80",
          description: "U heeft geen wijzigingen aangebracht.",
          position: "top-center",
          duration: 3000,
        });
        return;
      }
      
      const result = await savePageDesign(projectId, pageSlug, saveData);
      if (!result?.success) {
        toast.error("Website designer", {
          descriptionClassName: "text-sm text-foreground/80",
          description: result?.error || "Opslaan mislukt.",
          position: "top-center",
          duration: 4000,
        });
        return;
      }

      // Bewaar nieuwe snapshot als "laatst opgeslagen"
      setLastSavedHash(nextHash);
      setData(saveData);

      toast.success("Website designer", {
        descriptionClassName: "text-sm text-foreground/80",
        description: "Uw wijzigingen zijn opgeslagen.",
        position: "top-center",
        duration: 3000,
      });
    }, [projectId, pageSlug, lastSavedHash]);

    // Track version for forcing Puck re-render
    const [dataVersion, setDataVersion] = useState(0);
    
    // Apply a single action in real-time as it streams in
    const handleApplyAction = useCallback((action: DesignAction) => {
      console.log("[WebsiteDesigner] Applying action:", action);
      setData(currentData => {
        const newData = applySingleAction(currentData, action);
        console.log("[WebsiteDesigner] Data updated, content count:", newData.content.length);
        return newData;
      });
      setDataVersion(v => v + 1); // Force Puck re-render
    }, []);
  
    // Luister naar custom save event van de header button
    useEffect(() => {
      const handleCustomSave = (event: CustomEvent<Data>) => {
        handleSave(event.detail);
      };
  
      window.addEventListener("puck:save", handleCustomSave as EventListener);
      return () => {
        window.removeEventListener("puck:save", handleCustomSave as EventListener);
      };
    }, [handleSave]);
  
    return (
      <div className="fixed flex inset-0 z-50 bg-background">
        <WebsiteDesignerSidebar 
          projectId={projectId} 
          pageSlug={pageSlug} 
          currentData={data}
          onApplyAction={handleApplyAction}
        />
        <div className="flex-1 puck-editor-container">
          <Puck
            key={dataVersion}
            headerTitle={pageName}
            overrides={overrides as Partial<Overrides<Config>>}
            config={config}
            data={data}
            onPublish={handleSave}
          />
        </div>
        <Toaster />
      </div>
    );
}
