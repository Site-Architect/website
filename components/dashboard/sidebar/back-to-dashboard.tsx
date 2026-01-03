"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeftRight } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { useSidebar } from "@/components/ui/sidebar";

export default function BackToDashboard() {
    const { open, animate } = useSidebar();

    return (
        <Link
            href="/klant-portaal"
            className={cn(
                "flex items-center justify-start gap-2 text-white  group/sidebar py-2",
            )}>
            <ArrowLeftRight />

            <motion.span
                animate={{
                    display: animate ? (open ? "inline-block" : "none") : "inline-block",
                    opacity: animate ? (open ? 1 : 0) : 1,
                }}
                className="text-neutral-200 text-sm group-hover/sidebar:translate-x-1 transition duration-150 whitespace-pre inline-block !p-0 !m-0"
            >
                Klanten Portaal
            </motion.span>
        </Link>
    );    
}