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
import { Eye, Sparkles, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import type { CurrentSubmission } from "@/app/actions/admin/submissions";

interface CurrentSubmissionsTableProps {
    projects: CurrentSubmission[];
}

export default function CurrentSubmissionsTable({ projects }: CurrentSubmissionsTableProps) {
    const formatDate = (date: Date | null) => {
        if (!date) return "-";
        return new Date(date).toLocaleDateString("nl-NL", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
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
                        <TableHead>Laatste Indiening</TableHead>
                        <TableHead>AI Credits</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Acties</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {projects.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                                <CheckCircle2 className="size-8 mx-auto mb-2 text-muted-foreground/50" />
                                Geen ingediende projecten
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
                                <TableCell className="text-muted-foreground">
                                    {formatDate(project.lastSubmissionDate)}
                                </TableCell>
                                <TableCell>
                                    <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium ${getCreditsColor(project.aiCredits)}`}>
                                        <Sparkles className="size-3" />
                                        <span>{project.aiCredits}</span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <Badge variant={project.active ? "default" : "secondary"}>
                                        {project.active ? "Actief" : "Inactief"}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                    <Link href={`/klant-portaal/admin/projecten-beheren`}>
                                        <Button size="sm" variant="outline" className="h-8 px-2">
                                            <Eye className="size-3 mr-1" />
                                            Details
                                        </Button>
                                    </Link>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    );
}
