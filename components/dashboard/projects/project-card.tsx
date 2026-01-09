"use client";

import { Project } from ".";
import { motion } from "framer-motion";
import { Calendar, ExternalLink, Users } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export default function ProjectCard({
    project
}: {
    project: Project;
}) {
    const formatDate = (date: Date) => {
        return new Date(date).toLocaleDateString("nl-NL", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    };

    const formatShortDate = (date: Date) => {
        return new Date(date).toLocaleDateString("nl-NL", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
            className="w-full flex flex-col justify-between bg-[var(--dashboard-card)] shadow-md rounded-lg border-[var(--dashboard-card-border)] p-4 space-y-4 hover:border-primary/50 transition-colors"
        >
            <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xl font-semibold text-foreground">{project.name}</h3>
                    {project.isInvited && (
                        <Badge variant="secondary" className="gap-1 text-xs">
                            <Users className="size-3" />
                            Uitgenodigd
                        </Badge>
                    )}
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="size-4" />
                    <span>
                        Aangemaakt: {formatDate(project.createdAt)}
                    </span>
                </div>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-[var(--dashboard-card-border)]">
                <span className="text-xs text-muted-foreground">
                    Laatst bijgewerkt: {formatShortDate(project.updatedAt)}
                </span>
                <Link href={`/klant-portaal/project/${project.id}`}>
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="flex cursor-pointer items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
                    >
                        <span>Openen</span>
                        <ExternalLink className="size-4" />
                    </motion.button>
                </Link>
            </div>
        </motion.div>
    );
}