"use client";

import { useEffect, useCallback, useState } from "react";
import { Puck, Data } from "@measured/puck";
import "@measured/puck/puck.css";
import { config, initialData } from "@/lib/puck/config";
import type { Config, Overrides } from "@measured/puck";
import { overrides } from "@/components/overrides";

export default function WebsiteDesignerPage() {
  const [data, setData] = useState<Data>(initialData);

  const handleSave = useCallback((saveData: Data) => {
    console.log("💾 Pagina opgeslagen:", saveData);
    setData(saveData);
    
    // TODO: Implementeer API call om data op te slaan
    // await fetch('/api/save-design', {
    //   method: 'POST',
    //   body: JSON.stringify(saveData),
    // });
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
    <div className="puck-editor-container max-h-[calc(100vh-300px)]">
      <Puck
        headerTitle="Website Designer"
        overrides={overrides as Partial<Overrides<Config>>}
        config={config}
        data={data}
        onPublish={handleSave}
      />
    </div>
  );
}
