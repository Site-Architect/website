import Link from "next/link";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";

type MobileNavigationItemProps = {
    href: string;
    label: string;
}

export default function MobileNavigationItem({ href, label }: MobileNavigationItemProps) {
    const isActive = usePathname() === href;
    return (
        <Link href={href}>
            <h3 className={cn("font-medium px-4 rounded-full py-2 text-white text-xl transition-all duration-300 cursor-pointer hover:bg-white/15 border border-transparent hover:border-white/15", isActive && "bg-white/15 border border-white/15")}>{label}</h3>
        </Link>
    );
}