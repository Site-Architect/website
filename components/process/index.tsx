import { RocketIcon } from "lucide-react";
import ProcessCard from "./card";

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
        <div className="container mx-auto space-y-4 max-w-[1400px] px-8">
            <div className="text-primary flex gap-2 items-center text-sm text-center px-5 border border-primary/50 py-1 rounded-full bg-primary/10 w-max mx-auto">
                <RocketIcon className="size-4" />
                <span>Process</span>
            </div>
            <h2 className="text-4xl font-semibold text-center">Ons Proces</h2>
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