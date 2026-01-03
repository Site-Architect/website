import ProjectCard from "./project-card";
import AddProjectCard from "./add-project-card";

export type Project = {
    id: string;
    name: string;
    ownerId: string;
    createdAt: Date;
    updatedAt: Date;
}

export default function Projects({
    projects
}: {
    projects: Project[];
}) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <AddProjectCard />
            {projects.map((project) => (
                <ProjectCard key={project.id} project={project} />
            ))}
        </div>
    );
}
