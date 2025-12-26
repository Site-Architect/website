"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

type NavigationItemProps = {
    href: string;
    label: string;
}

export default function NavigationItem({ href, label }: NavigationItemProps) {
    
    const isActive = usePathname() === href;
    
    return (
        <Link href={href}>
            <h3 className={cn("text-base font-medium px-4 rounded-full py-2 hover:bg-primary/15 hover:text-primary transition-all duration-300", isActive ? "bg-primary/15 text-primary" : "")}>{label}</h3>
        </Link>
    );
}