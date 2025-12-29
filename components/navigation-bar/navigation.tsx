"use client";

import { useState } from "react";
import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export const navigationItems = [
    {
        href: "/",
        label: "Thuis"
    },
    {
        href: "/about",
        label: "Over ons"
    },
    {
        href: "/contact",
        label: "Contact"
    }
]

export default function Navigation() {
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
    const pathname = usePathname();
    
    // Find the index of the active route
    const activeIndex = navigationItems.findIndex(item => item.href === pathname);
    
    // Use hovered index if hovering, otherwise fall back to active route
    const highlightedIndex = hoveredIndex !== null ? hoveredIndex : activeIndex;

    return (
        <nav 
            className="hidden lg:flex items-center w-max overflow-hidden bg-[var(--navigation-bar)] rounded-full"
            onMouseLeave={() => setHoveredIndex(null)}
        >
            {navigationItems.map((item, idx) => {
                const isActive = pathname === item.href;
                const isHighlighted = highlightedIndex === idx;
                
                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        className="relative block"
                        onMouseEnter={() => setHoveredIndex(idx)}
                    >
                        {isHighlighted && (
                            <motion.span
                                className="absolute inset-0 bg-primary/15 rounded-full"
                                layoutId="navHoverBackground"
                                transition={{
                                    type: "spring",
                                    stiffness: 500,
                                    damping: 30,
                                }}
                            />
                        )}
                        <span
                            className={cn(
                                "relative z-10 block text-base font-medium px-4 py-2 transition-colors duration-200",
                                (isActive || isHighlighted) ? "text-primary" : ""
                            )}
                        >
                            {item.label}
                        </span>
                    </Link>
                );
            })}
        </nav>
    );
}