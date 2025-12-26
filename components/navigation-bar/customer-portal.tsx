"use client";

import Link from "next/link";
import { Button } from "../ui/button";
import { motion } from "framer-motion";

export default function CustomerPortal() {
    return (
        <Link href="/klant-portaal" className="hidden lg:block">
            <motion.button
                className="px-6 py-3 cursor-pointer bg-primary text-white font-semibold rounded-lg shadow-lg"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
            >Klant Portaal</motion.button>
        </Link>
    );
}