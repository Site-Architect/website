import Title from "@/components/dashboard/title";
import ProjectManage from "@/components/dashboard/project-manage";

export default function ProjectenBeherenPage() {
    return (
        <div className="space-y-4">
            <Title title="Projecten Beheren" description="Hier kunt u alle projecten beheren, credits toewijzen en project status wijzigen." />
            <ProjectManage />
        </div>
    );
}
