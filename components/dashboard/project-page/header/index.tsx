import { Package } from "lucide-react";
import Title from "../../title";
import ProjectPageHeaderRequest from "./request";

export default function ProjectPageHeader({
    id,
    submitted,
    active,
}: {
    id: string;
    submitted: boolean;
    active: boolean;
}) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-2">
            <Title badge={{
                icon: <Package />,
                text: id
            }} title="Project" description="Hier kunt u uw project beheren." />
            <ProjectPageHeaderRequest projectId={id} submitted={submitted} active={active} />
        </div>
    )
}