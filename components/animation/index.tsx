"use client";

import { motion, MotionProps } from "framer-motion";

export default function AnimationBtn({ children, ...props }: React.ComponentProps<"button"> & MotionProps) {
    return (
        <motion.button
            {...props}
        >
            {children}
        </motion.button>
    );
}

export function AnimationDiv({ children, ...props }: React.ComponentProps<"div"> & MotionProps) {
    return (
        <motion.div
            {...props}
        >
            {children}
        </motion.div>
    );
}