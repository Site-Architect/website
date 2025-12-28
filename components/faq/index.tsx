"use client";

import { HelpCircleIcon } from "lucide-react";
import SectionHeader from "../section-header";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";

export default function FAQ() {
    const faq = [
        {
            question: "Wat is Site Architect?",
            answer: "Site Architect is een webdesign bedrijf dat websites maakt voor bedrijven. Wij specialiseren ons in het bouwen van moderne, professionele websites die uw bedrijf helpen groeien."
        },
        {
            question: "Hoe lang duurt het om een website te bouwen?",
            answer: "De doorlooptijd hangt af van de complexiteit van uw project. Een standaard website neemt meestal 2-4 weken in beslag, terwijl complexere projecten zoals e-commerce websites 4-6 weken kunnen duren."
        },
        {
            question: "Kunnen jullie ook bestaande websites onderhouden?",
            answer: "Ja, wij bieden ook onderhoudsdiensten aan voor bestaande websites. Dit omvat regelmatige updates, beveiligingspatches, en technische ondersteuning."
        },
        {
            question: "Wat zijn jullie tarieven?",
            answer: "Onze tarieven variëren afhankelijk van de omvang en complexiteit van uw project. Neem contact met ons op voor een vrijblijvende offerte op maat."
        },
        {
            question: "Bieden jullie ook SEO-diensten aan?",
            answer: "Ja, wij bieden uitgebreide SEO-diensten aan om ervoor te zorgen dat uw website goed gevonden wordt in zoekmachines. Dit omvat technische SEO, content optimalisatie, en link building."
        },
    ];

    return (
        <div className="container mx-auto space-y-8 max-w-[1400px] px-8">
            <SectionHeader 
                indicator={{ icon: <HelpCircleIcon className="size-4" />, title: "FAQ" }} 
                title="Veelgestelde Vragen" 
            />
            
            <Accordion 
                type="single" 
                collapsible 
                className="w-full max-w-5xl mx-auto"
                defaultValue="item-0"
            >
                {faq.map((item, index) => (
                    <AccordionItem 
                        key={index} 
                        value={`item-${index}`}
                        className="border-b border-border"
                    >
                        <AccordionTrigger className="data-[state=open]:text-primary text-left cursor-pointer text-lg font-semibold hover:no-underline">
                            {item.question}
                        </AccordionTrigger>
                        <AccordionContent className="text-muted-foreground text-base leading-relaxed">
                            {item.answer}
                        </AccordionContent>
                    </AccordionItem>
                ))}
            </Accordion>
        </div>
    );
}