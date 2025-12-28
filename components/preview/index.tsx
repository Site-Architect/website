"use client";

import { ImageIcon } from "lucide-react";
import SectionHeader from "../section-header";

export default function Preview() {
    return (
        <div className="container mx-auto max-w-7xl px-8">
            <SectionHeader indicator={{ icon: <ImageIcon className="size-4" />, title: "Portfolio" }} title="Onze Projecten" description="Bekijk een selectie van websites die wij hebben gemaakt voor onze klanten." />
        </div>
    );
}