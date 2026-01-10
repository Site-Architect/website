"use client"

import { overrides } from "@/components/overrides";
import { config } from "@/lib/puck/config";
import { Config, Data, Overrides, Puck } from "@measured/puck";
import "@measured/puck/puck.css";
import { useCallback, useEffect, useState } from "react";
import WebsiteDesignerSidebar from "./sidebar";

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

    const handleSave = useCallback((saveData: Data) => {
      console.log("💾 Pagina opgeslagen:", {
        projectId,
        pageSlug,
        data: saveData,
      });
      setData(saveData);
      
      // TODO: Implementeer API call om data op te slaan
      // await fetch('/api/save-design', {
      //   method: 'POST',
      //   body: JSON.stringify({
      //     projectId,
      //     pageSlug,
      //     data: saveData,
      //   }),
      // });
    }, [projectId, pageSlug]);
  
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
        <WebsiteDesignerSidebar projectId={projectId} pageSlug={pageSlug} initialData={initialData} />
        <div className="flex-1 puck-editor-container">
          <Puck
            headerTitle={pageName}
            overrides={overrides as Partial<Overrides<Config>>}
            config={config}
            data={data}
            onPublish={handleSave}
          />
        </div>
      </div>
    );
}