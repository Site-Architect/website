"use client";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProjectWithOwner } from ".";
import { useState, useTransition } from "react";
import { Check, X, Sparkles, Loader2, Edit2, Save, Eye, CheckCircle2 } from "lucide-react";
import { toggleProjectActive, updateProjectCredits } from "@/app/actions/admin/projects";
import { toast } from "sonner";
import ProjectDialog from "./project-dialog";

export default function ProjectTable({ projects }: { projects: ProjectWithOwner[] }) {
    const [isPending, startTransition] = useTransition();
    const [editingCredits, setEditingCredits] = useState<string | null>(null);
    const [creditsValue, setCreditsValue] = useState<number>(0);
    const [selectedProject, setSelectedProject] = useState<ProjectWithOwner | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);

    const handleOpenDialog = (project: ProjectWithOwner) => {
        setSelectedProject(project);
        setDialogOpen(true);
    };

    const formatDate = (date: Date) => {
        return new Date(date).toLocaleDateString("nl-NL", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    const handleToggleActive = (projectId: string, currentState: boolean) => {
        startTransition(async () => {
            const result = await toggleProjectActive(projectId);
            if (result.success) {
                toast.success(`Project ${result.active ? "geactiveerd" : "gedeactiveerd"}`);
            } else {
                toast.error(result.error);
            }
        });
    };

    const handleStartEditCredits = (projectId: string, currentCredits: number) => {
        setEditingCredits(projectId);
        setCreditsValue(currentCredits);
    };

    const handleSaveCredits = (projectId: string) => {
        startTransition(async () => {
            const result = await updateProjectCredits(projectId, creditsValue);
            if (result.success) {
                toast.success("Credits bijgewerkt");
                setEditingCredits(null);
            } else {
                toast.error(result.error);
            }
        });
    };

    const handleCancelEdit = () => {
        setEditingCredits(null);
    };

    const getCreditsColor = (credits: number) => {
        if (credits > 50) return "text-green-600 bg-green-500/10";
        if (credits > 10) return "text-yellow-600 bg-yellow-500/10";
        return "text-red-600 bg-red-500/10";
    };

    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Project</TableHead>
                        <TableHead>Eigenaar</TableHead>
                        <TableHead>AI Credits</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Ingediend</TableHead>
                        <TableHead>Aangemaakt</TableHead>
                        <TableHead className="text-right">Acties</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {projects.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={7} className="text-center text-muted-foreground">
                                Geen projecten gevonden
                            </TableCell>
                        </TableRow>
                    ) : (
                        projects.map((project) => (
                            <TableRow key={project.id}>
                                <TableCell>
                                    <div className="flex flex-col">
                                        <span className="font-medium">{project.name}</span>
                                        <span className="text-xs text-muted-foreground">{project.id.slice(0, 8)}...</span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex flex-col">
                                        <span className="font-medium">{project.ownerName}</span>
                                        <span className="text-xs text-muted-foreground">{project.ownerEmail}</span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    {editingCredits === project.id ? (
                                        <div className="flex items-center gap-2">
                                            <Input
                                                type="number"
                                                value={creditsValue}
                                                onChange={(e) => setCreditsValue(parseInt(e.target.value) || 0)}
                                                className="w-20 h-8"
                                                min={0}
                                            />
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => handleSaveCredits(project.id)}
                                                disabled={isPending}
                                                className="h-8 w-8 p-0"
                                            >
                                                {isPending ? (
                                                    <Loader2 className="size-4 animate-spin" />
                                                ) : (
                                                    <Save className="size-4 text-green-600" />
                                                )}
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={handleCancelEdit}
                                                className="h-8 w-8 p-0"
                                            >
                                                <X className="size-4 text-red-600" />
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-2">
                                            <div className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium ${getCreditsColor(project.aiCredits)}`}>
                                                <Sparkles className="size-3" />
                                                <span>{project.aiCredits}</span>
                                            </div>
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => handleStartEditCredits(project.id, project.aiCredits)}
                                                className="h-8 w-8 p-0"
                                            >
                                                <Edit2 className="size-3 text-muted-foreground" />
                                            </Button>
                                        </div>
                                    )}
                                </TableCell>
                                <TableCell>
                                    <button
                                        onClick={() => handleToggleActive(project.id, project.active)}
                                        disabled={isPending}
                                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                                            project.active ? "bg-green-500" : "bg-gray-300"
                                        }`}
                                    >
                                        <span
                                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                                project.active ? "translate-x-6" : "translate-x-1"
                                            }`}
                                        />
                                    </button>
                                </TableCell>
                                <TableCell>
                                    {project.submitted ? (
                                        <Badge variant="outline" className="gap-1 border-green-500 text-green-600">
                                            <CheckCircle2 className="size-3" />
                                            Ingediend
                                        </Badge>
                                    ) : (
                                        <span className="text-sm text-muted-foreground">Niet ingediend</span>
                                    )}
                                </TableCell>
                                <TableCell className="text-muted-foreground">
                                    {formatDate(project.createdAt)}
                                </TableCell>
                                <TableCell className="text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => handleOpenDialog(project)}
                                            className="h-8 px-2"
                                        >
                                            <Eye className="size-3 mr-1" />
                                            Details
                                        </Button>
                                        <Badge variant={project.active ? "default" : "secondary"}>
                                            {project.active ? (
                                                <><Check className="size-3 mr-1" /> Actief</>
                                            ) : (
                                                <><X className="size-3 mr-1" /> Inactief</>
                                            )}
                                        </Badge>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>

            <ProjectDialog
                project={selectedProject}
                open={dialogOpen}
                onOpenChange={setDialogOpen}
            />
        </div>
    );
}
