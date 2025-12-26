"use client";

import { useState } from "react";
import CustomerPortal from "./customer-portal";
import Logo from "./logo";
import MobileNavigation from "./mobile-navigation";
import Navigation from "./navigation";
import { cn } from "@/lib/utils";

export default function NavigationBar() {

    const [isMobileNavigationOpen, setIsMobileNavigationOpen] = useState<boolean>(false);

    return (
        <div className={cn("fixed top-0 left-0 right-0 z-5 duration-300", isMobileNavigationOpen && "p-4")}>
            <div className={cn("container max-w-7xl flex justify-between items-center mx-auto px-4 py-8 duration-300", isMobileNavigationOpen && "bg-primary/50 rounded-xl")}>
                <Logo isMobileNavigationOpen={isMobileNavigationOpen} />
                <Navigation />
                <CustomerPortal />
                <MobileNavigation isMobileNavigationOpen={isMobileNavigationOpen} setIsMobileNavigationOpen={setIsMobileNavigationOpen} />
            </div>
        </div>
    );
}