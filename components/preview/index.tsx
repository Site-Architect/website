"use client";

import { ImageIcon, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import SectionHeader from "../section-header";
import { portfolioProjects } from "@/lib/portfolio";

export default function Preview() {
    return (
        <div className="container mx-auto max-w-7xl px-8 py-16">
            <SectionHeader 
                indicator={{ icon: <ImageIcon className="size-4" />, title: "Portfolio" }} 
                title="Onze Projecten" 
                description="Bekijk een selectie van websites die wij hebben gemaakt voor onze klanten." 
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
                {portfolioProjects.map((project) => {
                    const content = (
                        <>
                            <div className="relative w-full aspect-video overflow-hidden bg-muted rounded-t-lg">
                                <Image
                                    src={project.image}
                                    alt={project.title}
                                    fill
                                    className="object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                                />
                            </div>
                            <div className="p-6 space-y-2 flex-1">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="space-y-2 flex-1">
                                        <h3 className="text-xl font-semibold leading-tight">
                                            {project.title}
                                        </h3>
                                        <p className="text-muted-foreground text-sm leading-relaxed">
                                            {project.description}
                                        </p>
                                    </div>
                                    {project.link && (
                                        <ArrowRight className="size-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0 mt-1" />
                                    )}
                                </div>
                            </div>
                        </>
                    );

                    if (project.link) {
                        return (
                            <Link
                                key={project.id}
                                href={project.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group flex flex-col rounded-lg border overflow-hidden hover:border-primary transition-colors bg-card"
                            >
                                {content}
                            </Link>
                        );
                    }

                    return (
                        <div
                            key={project.id}
                            className="group flex flex-col rounded-lg border overflow-hidden bg-card"
                        >
                            {content}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}