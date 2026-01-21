"use client";

import { useState } from "react";
import BackButton from "./back-button";
import { Data } from "@measured/puck";
import CreateDesignTask from "./create-design-task";
import PromptHistory from "./prompt-history";
import { DesignAction } from "@/lib/ai-design/types";
import { Sparkles } from "lucide-react";

export type WebsiteDesignerSidebarProps = {
    projectId: string;
    pageId: string;
    pageSlug: string;
    currentData: Data;
    onApplyAction: (action: DesignAction) => void;
    aiCredits: number;
    onCreditsUpdated: (newBalance: number, creditsUsed: number) => void;
}

export default function WebsiteDesignerSidebar({ 
    projectId,
    pageId,
    pageSlug, 
    currentData, 
    onApplyAction,
    aiCredits,
    onCreditsUpdated,
}: WebsiteDesignerSidebarProps) {
    // Track when to refresh prompt history (incremented after each generation)
    const [historyRefreshTrigger, setHistoryRefreshTrigger] = useState(0);

    // Wrap onCreditsUpdated to also refresh history
    const handleCreditsUpdated = (newBalance: number, creditsUsed: number) => {
        onCreditsUpdated(newBalance, creditsUsed);
        // Trigger refresh of prompt history after successful generation
        setHistoryRefreshTrigger(prev => prev + 1);
    };

    return (
        <aside className="w-80 border-r justify-between flex-col border-border bg-primary flex">
            <div>
                <div className="p-5 bg-primary-foreground/20">
                    <div className="flex items-center justify-between">
                        <h2 className="font-semibold text-lg text-white">Website Designer</h2>
                        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                            aiCredits > 50 
                                ? "bg-green-500/20 text-green-300" 
                                : aiCredits > 10 
                                    ? "bg-yellow-500/20 text-yellow-300" 
                                    : "bg-red-500/20 text-red-300"
                        }`}>
                            <Sparkles className="size-3" />
                            <span>{aiCredits}</span>
                        </div>
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    <BackButton url={`/klant-portaal/project/${projectId}/website-designer`} />
                    <PromptHistory 
                        pageId={pageId} 
                        refreshTrigger={historyRefreshTrigger} 
                    />
                </div>    
            </div>
            <CreateDesignTask 
                projectId={projectId}
                pageId={pageId}
                pageSlug={pageSlug} 
                currentData={currentData}
                onApplyAction={onApplyAction}
                aiCredits={aiCredits}
                onCreditsUpdated={handleCreditsUpdated}
            />
        </aside>
    )
}
