import ProjectCard from "./project-card";
import AddProjectCard from "./add-project-card";

export type Project = {
    id: string;
    name: string;
    ownerId: string;
    createdAt: Date;
    updatedAt: Date;
    isInvited?: boolean;
}

export default function Projects({
    projects,
    showAddCard = true
}: {
    projects: Project[];
    showAddCard?: boolean;
}) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {showAddCard && <AddProjectCard />}
            {projects.map((project) => (
                <ProjectCard key={project.id} project={project} />
            ))}
        </div>
    );
}
