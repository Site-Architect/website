"use client";

import { RocketIcon } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import ProcessCard from "./card";
import WorkflowBeam from "./workflow-beam";
import SectionHeader from "../section-header";

export default function Process() {
    const sectionRef = useRef<HTMLDivElement>(null);
    const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
    const [isSnapping, setIsSnapping] = useState(false);

    const getClosestStepIndex = useCallback(() => {
        let closestIndex = 0;
        let closestDistance = Number.POSITIVE_INFINITY;
        const viewportCenter = window.innerHeight / 2;

        cardRefs.current.forEach((card, index) => {
            if (!card) return;
            const rect = card.getBoundingClientRect();
            const cardCenter = rect.top + rect.height / 2;
            const distance = Math.abs(cardCenter - viewportCenter);

            if (distance < closestDistance) {
                closestDistance = distance;
                closestIndex = index;
            }
        });

        return closestIndex;
    }, []);

    const snapToStep = useCallback((nextIndex: number) => {
        const target = cardRefs.current[nextIndex];
        if (!target) return;

        setIsSnapping(true);
        target.scrollIntoView({ behavior: "smooth", block: "start" });

        window.setTimeout(() => {
            setIsSnapping(false);
        }, 650);
    }, []);

    const isProcessInView = useCallback(() => {
        const section = sectionRef.current;
        if (!section) return false;

        const rect = section.getBoundingClientRect();
        const viewportHeight = window.innerHeight;

        return rect.top < viewportHeight * 0.8 && rect.bottom > viewportHeight * 0.2;
    }, []);

    useEffect(() => {
        const onWheel = (event: WheelEvent) => {
            if (!isProcessInView()) return;
            if (Math.abs(event.deltaY) < 8) return;

            if (isSnapping) {
                event.preventDefault();
                return;
            }

            const currentIndex = getClosestStepIndex();
            const direction = event.deltaY > 0 ? 1 : -1;
            const lastIndex = cardRefs.current.length - 1;
            const atTopBoundary = currentIndex === 0 && direction < 0;
            const atBottomBoundary = currentIndex === lastIndex && direction > 0;

            if (atTopBoundary || atBottomBoundary) return;

            const nextIndex = Math.min(Math.max(currentIndex + direction, 0), lastIndex);
            event.preventDefault();
            snapToStep(nextIndex);
        };

        window.addEventListener("wheel", onWheel, { passive: false });
        return () => window.removeEventListener("wheel", onWheel);
    }, [getClosestStepIndex, isProcessInView, isSnapping, snapToStep]);

    const cards = [
        {
            title: "Stap 1: Consultatie",
            heading: "We luisteren naar uw visie",
            description: "Tijdens een uitgebreide consultatie bespreken we uw doelen, doelgroep en wensen. Ons doel is om uw unieke verhaal te begrijpen en een strategie te ontwikkelen die uw bedrijf helpt groeien. We analyseren uw huidige online aanwezigheid en identificeren concrete kansen voor verbetering.",
            features: [
                "Gratis intakegesprek",
                "Strategische behoefteanalyse",
                "Doelgroep onderzoek & persona's",
                "Competitor analyse & marktpositie"
            ],
            image: "/screenshots/consultatie.png"
        },
        {
            title: "Stap 2: Ontwerp & Planning",
            heading: "Creatief concept op maat",
            description: "Ons design team creëert een uniek ontwerp dat perfect aansluit bij uw merkidentiteit. Het doel is om een visuele ervaring te creëren die uw bezoekers betrekt en converteert. We presenteren wireframes en mockups voor uw goedkeuring, zodat u precies ziet wat u krijgt voordat we beginnen met de ontwikkeling.",
            features: [
                "Visueel ontwerp & branding",
                "User experience (UX) design",
                "Responsive layouts voor alle apparaten",
                "Brand identity integratie"
            ],
            image: "/screenshots/ontwerp.png"
        },
        {
            title: "Stap 3: Ontwikkeling",
            heading: "Moderne technologie, solide code",
            description: "Onze ontwikkelaars bouwen uw website met de nieuwste technologieën en best practices. Het doel is om een snelle, veilige en schaalbare website te creëren die uitblinkt in prestaties. We zorgen voor snelle laadtijden, optimale SEO en een perfecte gebruikerservaring op alle apparaten.",
            features: [
                "Next.js & React ontwikkeling",
                "Mobile-first responsive design",
                "SEO optimalisatie & Core Web Vitals",
                "Performance optimalisatie & snelheid"
            ],
            image: "/screenshots/ontwikkeling.png"
        },
        {
            title: "Stap 4: Lancering & Ondersteuning",
            heading: "Uw website gaat live",
            description: "Na grondige tests en kwaliteitscontroles lanceren we uw website. Ons doel is om ervoor te zorgen dat uw website vanaf dag één optimaal presteert en uw bedrijfsdoelen ondersteunt. We blijven beschikbaar voor ondersteuning, updates en optimalisaties om uw online succes te garanderen.",
            features: [
                "Uitgebreide testing & QA",
                "Professionele hosting & deployment",
                "Training & documentatie",
                "Doorlopende ondersteuning & updates"
            ],
            image: "/screenshots/lancering.png"
        }
    ];
    
    return (
        <div ref={sectionRef} className="container mx-auto space-y-4 max-w-7xl px-8">
            <SectionHeader indicator={{ icon: <RocketIcon className="size-4" />, title: "Process" }} title="Ons Proces" />
            <WorkflowBeam />
            <div className="py-5">
                {cards.map((card, index) => (
                    <div
                        key={index}
                        ref={(element) => {
                            cardRefs.current[index] = element;
                        }}
                    >
                        <ProcessCard
                            index={index}
                            totalCards={cards.length}
                            {...card}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
}