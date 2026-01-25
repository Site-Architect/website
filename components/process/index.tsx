import { RocketIcon } from "lucide-react";
import ProcessCard from "./card";
import SectionHeader from "../section-header";

export default function Process() {
    const cards = [
        {
            title: "Stap 1: Consultatie",
            heading: "We luisteren naar uw visie",
            description: "Tijdens een uitgebreide consultatie bespreken we uw doelen, doelgroep en wensen. We analyseren uw huidige online aanwezigheid en identificeren kansen voor verbetering.",
            features: [
                "Gratis intakegesprek",
                "Behoefteanalyse",
                "Doelgroep onderzoek",
                "Competitor analyse"
            ],
            image: "/screenshots/consultatie.png" // Screenshot van contact/intake pagina
        },
        {
            title: "Stap 2: Ontwerp & Planning",
            heading: "Creatief concept op maat",
            description: "Ons design team creëert een uniek ontwerp dat perfect aansluit bij uw merkidentiteit. We presenteren wireframes en mockups voor uw goedkeuring voordat we beginnen met de ontwikkeling.",
            features: [
                "Visueel ontwerp",
                "User experience design",
                "Responsive layouts",
                "Brand identity integratie"
            ],
            image: "/screenshots/ontwerp.png" // Screenshot van website designer
        },
        {
            title: "Stap 3: Ontwikkeling",
            heading: "Moderne technologie, solide code",
            description: "Onze ontwikkelaars bouwen uw website met de nieuwste technologieën. We zorgen voor snelle laadtijden, veiligheid en een perfecte gebruikerservaring op alle apparaten.",
            features: [
                "Next.js & React ontwikkeling",
                "Mobile-first approach",
                "SEO optimalisatie",
                "Performance optimalisatie"
            ],
            image: "/screenshots/ontwikkeling.png" // Screenshot van project dashboard/beheer
        },
        {
            title: "Stap 4: Lancering & Ondersteuning",
            heading: "Uw website gaat live",
            description: "Na grondige tests lanceren we uw website. We blijven beschikbaar voor ondersteuning, updates en optimalisaties om ervoor te zorgen dat uw website optimaal presteert.",
            features: [
                "Uitgebreide testing",
                "Hosting & deployment",
                "Training & documentatie",
                "Doorlopende ondersteuning"
            ],
            image: "/screenshots/lancering.png" // Screenshot van live website of klantportaal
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