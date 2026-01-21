"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createProject } from "@/app/actions/projects";
import { Loader2, Globe } from "lucide-react";
import { toast } from "sonner";

interface CreateProjectDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    currentCount: number;
    maxProjects: number;
}

export default function CreateProjectDialog({
    open,
    onOpenChange,
    currentCount,
    maxProjects,
}: CreateProjectDialogProps) {
    const router = useRouter();
    const [name, setName] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const canCreate = currentCount < maxProjects;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!canCreate) {
            setError(`Je hebt het maximum aantal projecten (${maxProjects}) bereikt`);
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const result = await createProject(name);

            if (result.success && result.projectId) {
                toast.success("Project aangemaakt!", {
                    description: "Je wordt doorgestuurd naar je nieuwe project.",
                });
                setName("");
                onOpenChange(false);
                router.push(`/klant-portaal/project/${result.projectId}`);
            } else {
                setError(result.error || "Er is een fout opgetreden");
            }
        } catch {
            setError("Er is een fout opgetreden bij het aanmaken van het project");
        } finally {
            setIsLoading(false);
        }
    };

    const handleClose = (open: boolean) => {
        if (!isLoading) {
            setName("");
            setError(null);
            onOpenChange(open);
        }
    };

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-primary/10">
                            <Globe className="size-5 text-primary" />
                        </div>
                        <div>
                            <DialogTitle>Nieuwe Website Aanvragen</DialogTitle>
                            <DialogDescription>
                                Geef je nieuwe project een naam om te beginnen.
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit}>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Projectnaam</Label>
                            <Input
                                id="name"
                                placeholder="Bijv. Mijn Bedrijf Website"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                disabled={isLoading || !canCreate}
                                autoFocus
                            />
                        </div>

                        {error && (
                            <p className="text-sm text-destructive">{error}</p>
                        )}

                        {!canCreate && (
                            <div className="p-3 rounded-lg bg-muted text-sm text-muted-foreground">
                                Je hebt het maximum aantal projecten ({maxProjects}) bereikt. 
                                Neem contact op met een beheerder om meer projecten te kunnen aanmaken.
                            </div>
                        )}

                        <p className="text-xs text-muted-foreground">
                            Projecten: {currentCount} / {maxProjects}
                        </p>
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleClose(false)}
                            disabled={isLoading}
                        >
                            Annuleren
                        </Button>
                        <Button 
                            type="submit" 
                            disabled={isLoading || !name.trim() || !canCreate}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 size-4 animate-spin" />
                                    Aanmaken...
                                </>
                            ) : (
                                "Project Aanmaken"
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
