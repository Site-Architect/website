import HeroCta from "./cta";
import HeroQuote from "./quote";

export default function Hero() {
    return (
        <div className="grid container mx-auto max-w-7xl px-8 lg:grid-cols-5 grid-cols-1 pt-48 gap-8">
            <HeroCta />
            <HeroQuote />
        </div>
    );
}