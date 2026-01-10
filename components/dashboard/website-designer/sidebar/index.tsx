import BackButton from "./back-button";
import { Data } from "@measured/puck";

export type WebsiteDesignerSidebarProps = {
    projectId: string;
    pageSlug: string;
    initialData: Data;
}

export default function WebsiteDesignerSidebar({ projectId, pageSlug, initialData }: WebsiteDesignerSidebarProps) {
    return (
        <aside className="w-64 border-r border-border bg-primary flex flex-col">
            <div className="p-5 bg-primary-foreground/20">
                <h2 className="font-semibold text-lg text-white">Website Designer</h2>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
                <BackButton url={`/klant-portaal/project/${projectId}/website-designer`} />
            </div>
        </aside>
    )
}