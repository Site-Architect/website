import ProjectCard from "./project-card";
import AddProjectCard from "./add-project-card";

export type Project = {
    id: string;
    name: string;
    ownerId: string;
    active: boolean;
    aiCredits: number;
    submitted: boolean;
    createdAt: Date;
    updatedAt: Date;
    isInvited?: boolean;
}

interface ProjectsProps {
    projects: Project[];
    showAddCard?: boolean;
    ownedProjectCount?: number;
    maxProjects?: number;
}

export default function Projects({
    projects,
    showAddCard = true,
    ownedProjectCount = 0,
    maxProjects = 2,
}: ProjectsProps) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {showAddCard && (
                <AddProjectCard 
                    currentCount={ownedProjectCount} 
                    maxProjects={maxProjects} 
                />
            )}
            {projects.map((project) => (
                <ProjectCard key={project.id} project={project} />
            ))}
        </div>
    );
}
