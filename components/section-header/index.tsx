"use client";

import { motion } from "framer-motion";

export default function SectionHeader({ indicator, title, description }: { indicator: {
    icon: React.ReactNode;
    title: string;
}, title: string, description?: string }) {
    return (
        <div className="text-center space-y-4 mb-12">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="text-primary flex gap-2 items-center text-sm text-center px-5 border border-primary/50 py-1 rounded-full bg-primary/10 w-max mx-auto"
            >
                {indicator.icon}
                <span>{indicator.title}</span>
            </motion.div>
            
            <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="text-4xl font-semibold"
            >
                {title}
            </motion.h2>
            
            {description && <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-muted-foreground text-lg max-w-2xl mx-auto"
            >
                {description}
            </motion.p>}
        </div>
    );
}