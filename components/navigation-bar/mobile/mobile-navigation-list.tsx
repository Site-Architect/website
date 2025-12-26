import { motion } from "framer-motion";
import CustomerPortal from "../customer-portal";
import { navigationItems } from "../navigation";
import MobileNavigationItem from "./mobile-navigation-item";
import Link from "next/link";

export default function MobileNavigationList() {
    return (
        <div className="flex mt-4 flex-col gap-4 justify-center items-center">
            {navigationItems.map((item) => (
                <MobileNavigationItem key={item.href} href={item.href} label={item.label} />
            ))}
            <div className="w-full h-[2px] bg-white/15"></div>
            <Link href="/klant-portaal" className="w-full">
                <motion.button
                    className="px-6 py-3 cursor-pointer w-full bg-white text-primary font-semibold rounded-lg shadow-lg"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                >Klant Portaal</motion.button>
            </Link>
        </div>
    );
}