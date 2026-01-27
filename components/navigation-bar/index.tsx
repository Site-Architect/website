"use client";

import { useState, useEffect } from "react";
import CustomerPortal from "./customer-portal";
import Logo from "./logo";
import MobileNavigation from "./mobile/mobile-navigation";
import Navigation from "./navigation";
import { cn } from "@/lib/utils";
import MobileNavigationList from "./mobile/mobile-navigation-list";

export default function NavigationBar() {

    const [isMobileNavigationOpen, setIsMobileNavigationOpen] = useState<boolean>(false);
    const [isAtTop, setIsAtTop] = useState<boolean>(true);

    useEffect(() => {
        const handleScroll = () => {
            setIsAtTop(window.scrollY <= 10);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <div className={cn("fixed top-0 left-0 right-0 z-50 duration-300", (isMobileNavigationOpen || !isAtTop) && "p-4")}>
            <div className={cn("container max-w-[1400px] mx-auto p-8 duration-300", (isMobileNavigationOpen) ? "bg-primary rounded-xl" : (!isAtTop) && "bg-primary/10 backdrop-blur-md rounded-xl")}>
                <div className="flex justify-between items-center">
                    <Logo isMobileNavigationOpen={isMobileNavigationOpen} />
                    <Navigation />
                    <div className="flex items-center gap-4">
                        <CustomerPortal />
                    </div>
                    <MobileNavigation isMobileNavigationOpen={isMobileNavigationOpen} setIsMobileNavigationOpen={setIsMobileNavigationOpen} />
                </div>
                {isMobileNavigationOpen && <MobileNavigationList />}
            </div>
        </div>
    );
}