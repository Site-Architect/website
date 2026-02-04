import { RocketIcon } from "lucide-react";
import ProcessCard from "./card";
import SectionHeader from "../section-header";

export default function Process() {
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
        <div className="container mx-auto space-y-4 max-w-7xl px-8">
            <SectionHeader indicator={{ icon: <RocketIcon className="size-4" />, title: "Process" }} title="Ons Proces" />
            <div className="py-5">
                {cards.map((card, index) => (
                    <ProcessCard 
                        key={index}
                        index={index}
                        totalCards={cards.length}
                        {...card}
                    />
                ))}
            </div>
        </div>
    );
}