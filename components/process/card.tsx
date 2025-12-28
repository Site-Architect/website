"use client";

import { Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useScroll, useTransform, motion } from "framer-motion";

type ProcessCardProps = {
    title: string;
    heading: string;
    description: string;
    features: string[];
    chartData?: number[];
    index: number;
    totalCards: number;
};

export default function ProcessCard({ 
    title, 
    heading, 
    description, 
    features,
    index,
    totalCards
}: ProcessCardProps) {
    const cardRef = useRef<HTMLDivElement>(null);
    
    const { scrollYProgress } = useScroll({
        target: cardRef,
        offset: ["start start", "end start"]
    });
    
    const y = useTransform(
        scrollYProgress,
        [0, 1],
        [0, 500]
    );
    
    const opacity = useTransform(
        scrollYProgress,
        [0, 0.5, 1],
        [1, 0.5, 0]
    );
    
    const scale = useTransform(
        scrollYProgress,
        [0, 1],
        [1, 0.4]
    );
    
    const isLastCard = index === totalCards - 1;
    
    const zIndex = index + 1;

    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 1024);
        };
        
        // Check on mount
        checkMobile();
        
        // Listen for resize events
        window.addEventListener('resize', checkMobile);
        
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    return (
        <div 
            ref={cardRef}
            className="relative"
            style={{
                height: isLastCard ? 'auto' : isMobile ? '110vh' : '60vh',
            }}
        >
            <motion.div
                style={{
                    position: 'sticky',
                    top: '15vh',
                    y,
                    opacity,
                    scale,
                    zIndex,
                }}
                className="bg-card grid gap-10 grid-cols-1 lg:grid-cols-2 items-center justify-between rounded-2xl p-8"
            >
                <div className="h-96 bg-primary/10 rounded-2xl">

                </div>
                <div className="space-y-6">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-primary"></div>
                        <span className="text-primary font-medium">{title}</span>
                    </div>
                    
                    <h2 className="text-4xl font-bold leading-tight">{heading}</h2>
                    
                    <p className="text-muted-foreground text-lg leading-relaxed">{description}</p>
                    
                    <div className="space-y-4">
                        {features.map((feature, idx) => (
                            <div key={idx} className="flex items-center gap-3">
                                <Check className="size-5 text-primary shrink-0" />
                                <span className="text-foreground text-lg">{feature}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </motion.div>
        </div>
    );
}