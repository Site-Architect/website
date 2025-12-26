import { MenuIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

type MobileNavigationProps = {
    isMobileNavigationOpen: boolean;
    setIsMobileNavigationOpen: (isMobileNavigationOpen: boolean) => void;
}

export default function MobileNavigation({ isMobileNavigationOpen, setIsMobileNavigationOpen }: MobileNavigationProps) {
    return (
        <div className="lg:hidden">
            <Button onClick={() => setIsMobileNavigationOpen(!isMobileNavigationOpen)} size="icon" className="rounded-full cursor-pointer h-10 w-10">
                {
                    isMobileNavigationOpen ? <XIcon className="size-6 text-white" /> : <MenuIcon className="size-6 text-white" />
                }
            </Button>
        </div>
    );
}