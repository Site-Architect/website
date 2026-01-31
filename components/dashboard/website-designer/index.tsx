"use client"

import { getOverrides } from "@/components/overrides";
import { config } from "@/lib/puck/config";
import { Config, Data, Overrides, Puck } from "@measured/puck";
import "@measured/puck/puck.css";
import { useCallback, useEffect, useState, useRef } from "react";
import WebsiteDesignerSidebar from "./sidebar";
import { savePageDesign } from "@/app/actions/design/save";
import { Toaster } from "@/components/ui/sonner"
import { toast } from "sonner";
import { DesignAction } from "@/lib/ai-design/types";
import { applySingleAction } from "@/lib/ai-design/apply-actions";
import { useIsMobile } from "@/hooks/use-mobile";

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
    pageId: string;
    pageSlug: string;
    initialData: Data;
    aiCredits: number;
    isAdmin?: boolean;
}

export default function WebsiteDesigner({
    pageName,
    projectId,
    pageId,
    pageSlug,
    initialData,
    aiCredits: initialCredits,
    isAdmin = false,
}: WebsiteDesignerProps) {
    const [data, setData] = useState<Data>(initialData);
    const [lastSavedHash, setLastSavedHash] = useState(() => stableStringify(initialData));
    
    // Track credits in local state so they update in real-time after generation
    const [credits, setCredits] = useState(initialCredits);

    // Waarschuwing tonen als venster wordt verkleind onder 768px
    const isMobile = useIsMobile();
    useEffect(() => {
      if (isMobile) {
        toast.warning("Website Designer", {
          description: "Waarschuwing: De Website Designer werkt het beste op grotere schermen.",
          descriptionClassName: "text-sm text-foreground/80",
          position: "top-center",
          duration: 5000,
        });
      }
    }, [isMobile]);
    
    // Callback to update credits after AI generation
    const handleCreditsUpdated = useCallback((newBalance: number, creditsUsed: number) => {
        console.log("[WebsiteDesigner] Credits updated:", { newBalance, creditsUsed });
        setCredits(newBalance);
    }, []);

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

    // Key to force Puck re-mount when AI adds components
    const [puckKey, setPuckKey] = useState(0);
    
    // Track if we're applying AI actions (to ignore onChange during that time)
    const isApplyingAIRef = useRef(false);
    
    // Handle Puck's internal state changes - keeps our state in sync
    // But ignore changes while AI is applying actions
    const handlePuckChange = useCallback((newData: Data) => {
      if (isApplyingAIRef.current) {
        console.log("[WebsiteDesigner] Ignoring Puck onChange during AI apply");
        return;
      }
      setData(newData);
    }, []);
    
    // Apply a single action in real-time as it streams in
    const handleApplyAction = useCallback((action: DesignAction) => {
      console.log("[WebsiteDesigner] Applying action:", action);
      isApplyingAIRef.current = true;
      
      setData(currentData => {
        const newData = applySingleAction(currentData, action);
        console.log("[WebsiteDesigner] Data updated, content count:", newData.content.length);
        return newData;
      });
      
      // Force Puck to re-mount with new data
      setPuckKey(k => k + 1);
      
      // Reset the flag after a short delay to allow Puck to re-mount
      setTimeout(() => {
        isApplyingAIRef.current = false;
      }, 100);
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
          pageId={pageId}
          pageSlug={pageSlug} 
          currentData={data}
          onApplyAction={handleApplyAction}
          aiCredits={credits}
          onCreditsUpdated={handleCreditsUpdated}
        />
        <div className="flex-1 puck-editor-container">
          <Puck
            key={puckKey}
            headerTitle={pageName}
            overrides={getOverrides(isAdmin) as Partial<Overrides<Config>>}
            config={config}
            data={data}
            onChange={handlePuckChange}
            onPublish={handleSave}
          />
        </div>
        <Toaster />
      </div>
    );
}
