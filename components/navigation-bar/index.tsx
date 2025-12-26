"use client";

import { useState } from "react";
import CustomerPortal from "./customer-portal";
import Logo from "./logo";
import MobileNavigation from "./mobile/mobile-navigation";
import Navigation from "./navigation";
import { cn } from "@/lib/utils";
import MobileNavigationList from "./mobile/mobile-navigation-list";

export default function NavigationBar() {

    const [isMobileNavigationOpen, setIsMobileNavigationOpen] = useState<boolean>(false);

    return (
        <div className={cn("fixed top-0  left-0 right-0 z-5 duration-300", isMobileNavigationOpen && "p-4")}>
            <div className="absolute inset-0 backdrop-blur-gradient pointer-events-none"></div>
            <div className={cn("container max-w-[1400px] mx-auto p-8 duration-300 relative z-20", isMobileNavigationOpen && "bg-primary rounded-xl")}>
                <div className="flex justify-between items-center">
                    <Logo isMobileNavigationOpen={isMobileNavigationOpen} />
                    <Navigation />
                    <CustomerPortal />
                    <MobileNavigation isMobileNavigationOpen={isMobileNavigationOpen} setIsMobileNavigationOpen={setIsMobileNavigationOpen} />
                </div>
                {isMobileNavigationOpen && <MobileNavigationList />}
            </div>
        </div>
    );
}