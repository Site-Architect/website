"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import CreateProjectDialog from "./create-project-dialog";

interface AddProjectCardProps {
    currentCount: number;
    maxProjects: number;
}

export default function AddProjectCard({ currentCount, maxProjects }: AddProjectCardProps) {
    const [dialogOpen, setDialogOpen] = useState(false);

    return (
        <>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 100, damping: 20 }}
                className="w-full bg-[var(--dashboard-card)] group shadow-md rounded-lg border-[var(--dashboard-card-border)] border-dashed p-4 hover:border-primary/50 transition-colors cursor-pointer flex items-center justify-center min-h-[200px]"
                onClick={() => setDialogOpen(true)}
            >
                <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex-col items-center max-w-48 select-none"
                >
                    <Plus className="size-12 text-muted-foreground group-hover:text-primary mx-auto transition-colors" strokeWidth={1.5} />
                    <p className="text-sm text-muted-foreground w-full text-wrap text-center">Nieuwe <span className="font-semibold">Website</span> Aanvragen</p>
                </motion.div>
            </motion.div>

            <CreateProjectDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                currentCount={currentCount}
                maxProjects={maxProjects}
            />
        </>
    );
}
