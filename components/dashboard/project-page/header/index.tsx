import { Package } from "lucide-react";
import Title from "../../title";
import ProjectPageHeaderRequest from "./request";

export default function ProjectPageHeader({ id, submitted }: { id: string; submitted: boolean }) {
    return (
        <div className="flex items-center justify-between gap-2">
            <Title badge={{
                icon: <Package />,
                text: id
            }} title="Project" description="Hier kunt u uw project beheren." />
            <ProjectPageHeaderRequest projectId={id} submitted={submitted} />
        </div>
    )
}