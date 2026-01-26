"use client";

import { Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useScroll, useTransform, motion, useMotionValue } from "framer-motion";

import Image from "next/image";

type ProcessCardProps = {
    title: string;
    heading: string;
    description: string;
    features: string[];
    chartData?: number[];
    image?: string;
    index: number;
    totalCards: number;
};

export default function ProcessCard({ 
    title, 
    heading, 
    description, 
    features,
    image,
    index,
    totalCards
}: ProcessCardProps) {
    const cardRef = useRef<HTMLDivElement>(null);
    const [isMounted, setIsMounted] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    
    const isLastCard = index === totalCards - 1;
    // Omgekeerde z-index: eerste card heeft hoogste z-index zodat deze bovenop blijft
    // Dit voorkomt dat nummers omgekeerd lijken op mobiel
    const zIndex = totalCards - index;

    // Default motion value for SSR
    const defaultProgress = useMotionValue(0);
    
    // Only use scroll tracking after hydration and for non-last cards
    const { scrollYProgress } = useScroll({
        target: isMounted && !isLastCard ? cardRef : undefined,
        offset: ["start start", "end start"]
    });
    
    // Use actual scroll progress only when mounted
    const progress = isMounted && !isLastCard ? scrollYProgress : defaultProgress;
    
    const y = useTransform(progress, [0, 1], [0, 500]);
    const opacity = useTransform(progress, [0, 0.5, 1], [1, 0.5, 0]);
    const scale = useTransform(progress, [0, 1], [1, 0.4]);
    const badgeScale = useTransform(progress, [0, 0.1, 1], [1, 1, 0.8]);
    const badgeOpacity = useTransform(progress, [0, 0.1, 1], [1, 1, 0.5]);

    useEffect(() => {
        setIsMounted(true);
        
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 1024);
        };
        
        checkMobile();
        window.addEventListener('resize', checkMobile);
        
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    // Last card renders normally without sticky/scroll animations
    if (isLastCard) {
        return (
            <div className="relative" style={{ zIndex: totalCards + 10 }}>
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ type: "spring", stiffness: 100, damping: 20 }}
                    className="bg-card grid gap-10 grid-cols-1 lg:grid-cols-2 items-center justify-between rounded-2xl p-8"
                >
                    <div className="h-96 bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5 rounded-2xl flex items-center justify-center relative overflow-hidden">
                        {image ? (
                            <Image
                                src={image}
                                alt={heading}
                                width={800}
                                height={600}
                                className="object-cover w-full h-full rounded-2xl"
                                onError={(e) => {
                                    // Fallback to gradient if image fails
                                    const parent = e.currentTarget.parentElement;
                                    if (parent) {
                                        parent.innerHTML = '<div class="absolute inset-0 flex items-center justify-center"><div class="w-64 h-64 bg-primary/20 rounded-full blur-3xl"></div></div>';
                                    }
                                }}
                            />
                        ) : (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="w-64 h-64 bg-primary/20 rounded-full blur-3xl" />
                            </div>
                        )}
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
                    <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        whileInView={{ scale: 1, rotate: 0 }}
                        viewport={{ once: true, margin: "-100px" }}
                        transition={{ type: "spring", stiffness: 200, damping: 20, mass: 0.8 }}
                        className="absolute -top-5 -left-5 w-12 h-12 rounded-full bg-primary shadow-lg flex items-center justify-center"
                    >
                        <motion.span 
                            initial={{ opacity: 0 }}
                            whileInView={{ opacity: 1 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.2 }}
                            className="text-white font-bold text-lg"
                        >
                            {index + 1}
                        </motion.span>
                    </motion.div>
                </motion.div>
            </div>
        );
    }

    return (
        <div 
            ref={cardRef}
            className="relative"
            style={{
                height: isMobile ? '110vh' : '60vh',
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
                <div className="h-96 bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5 rounded-2xl flex items-center justify-center relative overflow-hidden">
                    {image ? (
                        <Image
                            src={image}
                            alt={heading}
                            width={800}
                            height={600}
                            className="object-cover w-full h-full rounded-2xl"
                            onError={(e) => {
                                // Fallback to gradient if image fails
                                const parent = e.currentTarget.parentElement;
                                if (parent) {
                                    parent.innerHTML = '<div class="absolute inset-0 flex items-center justify-center"><div class="w-64 h-64 bg-primary/20 rounded-full blur-3xl"></div></div>';
                                }
                            }}
                        />
                    ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-64 h-64 bg-primary/20 rounded-full blur-3xl" />
                        </div>
                    )}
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
                <motion.div
                    style={{
                        scale: badgeScale,
                        opacity: badgeOpacity,
                    }}
                    initial={{ scale: 0, rotate: -180 }}
                    whileInView={{ 
                        scale: 1, 
                        rotate: 0,
                    }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ 
                        type: "spring",
                        stiffness: 200,
                        damping: 20,
                        mass: 0.8
                    }}
                    className="absolute -top-5 -left-5 w-12 h-12 rounded-full bg-primary shadow-lg flex items-center justify-center"
                >
                    <motion.span 
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="text-white font-bold text-lg"
                    >
                        {index + 1}
                    </motion.span>
                </motion.div>
            </motion.div>
        </div>
    );
}