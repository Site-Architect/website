import HeroCta from "./cta";
import HeroQuote from "./quote";
import HeroWorkflow from "./workflow";

export default function Hero() {
    return (
        <div className="container mx-auto max-w-[1400px] px-8 pt-52 gap-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-8">
                <HeroCta />
                <HeroQuote />
            </div>
            <HeroWorkflow />
        </div>
    );
}