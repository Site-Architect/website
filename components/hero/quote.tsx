"use client";

export default function HeroQuote() {
    return (
        <div className="lg:col-span-1 relative">
            <div className="relative border-gray-100">
                <div className="relative w-12 h-12">
                    <div className="absolute top-1/2 left-0 right-0 h-px bg-primary transform -translate-y-1/2"></div>
                    <div className="absolute left-1/2 top-0 bottom-0 w-px bg-primary transform -translate-x-1/2"></div>
                    <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-white rounded-full transform -translate-x-1/2 -translate-y-1/2"></div>
                </div>

                <div className="mt-4">
                    <p className="text-sm lg:text-base text-foreground leading-relaxed">
                        Vereenvoudig uw online aanwezigheid. Onze
                        intuïtieve aanpak maakt het bouwen van
                        uw website moeiteloos.
                    </p>
                </div>
            </div>
        </div>
    );
}