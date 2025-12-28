import { RocketIcon } from "lucide-react";
import ProcessCard from "./card";
import SectionHeader from "../section-header";

export default function Process() {
    const cards = [
        {
            title: "Inloggen Klantportaal",
            heading: "Log gemakkelijk in op onze klantportaal",
            description: "Wij helpen u gemakkelijk in te loggen op onze klantportaal. U kunt uw klantportaal openen met uw e-mailadres en wachtwoord.",
            features: []
        },
        {
            title: "Inloggen Klantportaal",
            heading: "Log gemakkelijk in op onze klantportaal",
            description: "Wij helpen u gemakkelijk in te loggen op onze klantportaal. U kunt uw klantportaal openen met uw e-mailadres en wachtwoord.",
            features: []
        },
        {
            title: "Inloggen Klantportaal",
            heading: "Log gemakkelijk in op onze klantportaal",
            description: "Wij helpen u gemakkelijk in te loggen op onze klantportaal. U kunt uw klantportaal openen met uw e-mailadres en wachtwoord.",
            features: []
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