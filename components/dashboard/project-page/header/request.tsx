"use client";

import { Plus } from "lucide-react";
import { motion } from "motion/react";

export default function ProjectPageHeaderRequest() {
    return (
        <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex cursor-pointer items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
        >
            <Plus />
            <span>Indienen</span>
        </motion.button>
    )
}