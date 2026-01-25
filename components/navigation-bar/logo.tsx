import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

type LogoProps = {
    isMobileNavigationOpen: boolean;
}

export default function Logo({ isMobileNavigationOpen }: LogoProps) {
    return (
        <Link href="/" className="flex items-center gap-2">
            <Image
                src="/site-architect.png"
                alt="Site Architect Logo"
                width={60}
                height={60}
                className="shrink-0"
                unoptimized
            />
            <h2 className={cn("text-2xl font-semibold duration-300 hidden sm:block", isMobileNavigationOpen ? "text-white" : "text-black")}>
                Site <span className={cn("text-primary duration-300", isMobileNavigationOpen ? "text-white" : "text-primary")}>Architect</span>
            </h2>
        </Link>
    );
}
