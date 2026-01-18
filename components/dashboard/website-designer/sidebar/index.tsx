import BackButton from "./back-button";
import { Data } from "@measured/puck";
import CreateDesignTask from "./create-design-task";
import { DesignAction } from "@/lib/ai-design/types";

export type WebsiteDesignerSidebarProps = {
    projectId: string;
    pageSlug: string;
    currentData: Data;
    onApplyAction: (action: DesignAction) => void; // Single action for real-time auto-apply
}

export default function WebsiteDesignerSidebar({ 
    projectId, 
    pageSlug, 
    currentData, 
    onApplyAction 
}: WebsiteDesignerSidebarProps) {
    return (
        <aside className="w-80 border-r justify-between flex-col border-border bg-primary flex">
            <div>
                <div className="p-5 bg-primary-foreground/20">
                    <h2 className="font-semibold text-lg text-white">Website Designer</h2>
                </div>
                <div className="flex-1 overflow-y-auto p-4">
                    <BackButton url={`/klant-portaal/project/${projectId}/website-designer`} />
                </div>    
            </div>
            <CreateDesignTask 
                projectId={projectId} 
                pageSlug={pageSlug} 
                currentData={currentData}
                onApplyAction={onApplyAction}
            />
        </aside>
    )
}
