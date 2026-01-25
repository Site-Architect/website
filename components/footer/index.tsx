"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Send } from "lucide-react";
import { useState } from "react";

const mainPages = [
    { name: "Home", href: "/" },
    { name: "Over Ons", href: "/over-ons" },
    { name: "Diensten", href: "/diensten" },
    { name: "Portfolio", href: "/portfolio" },
    { name: "Contact", href: "/contact" },
];

const services = [
    { name: "Webdesign", href: "/diensten/webdesign" },
    { name: "Webontwikkeling", href: "/diensten/webontwikkeling" },
    { name: "E-commerce", href: "/diensten/e-commerce" },
    { name: "SEO", href: "/diensten/seo" },
    { name: "Onderhoud", href: "/diensten/onderhoud" },
];

const legal = [
    { name: "Privacy Policy", href: "/privacy" },
    { name: "Algemene Voorwaarden", href: "/voorwaarden" },
    { name: "Cookies", href: "/cookies" },
];

export default function Footer() {
    const [email, setEmail] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!email || !email.includes("@")) {
            setMessage({ type: "error", text: "Voer een geldig e-mailadres in" });
            return;
        }

        setIsLoading(true);
        setMessage(null);

        try {
            const response = await fetch("/api/newsletter/subscribe", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ email }),
            });

            const data = await response.json();

            if (response.ok && data.success) {
                setMessage({ type: "success", text: data.message || "Je bent succesvol ingeschreven!" });
                setEmail("");
                
                // Clear message after 5 seconds
                setTimeout(() => setMessage(null), 5000);
            } else {
                setMessage({ type: "error", text: data.error || "Er is een fout opgetreden" });
            }
        } catch (error) {
            setMessage({ type: "error", text: "Er is een fout opgetreden bij het inschrijven" });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <footer className="bg-primary text-white">
            <div className="container mx-auto max-w-7xl px-8 py-20">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    className="text-center space-y-6 mb-20"
                >
                    <h2 className="text-4xl md:text-5xl font-bold leading-tight">
                        Klaar Om Uw Website<br />Te Laten Bouwen?
                    </h2>
                    <p className="text-white/70 text-lg max-w-xl mx-auto">
                        Neem vandaag nog contact met ons op en ontdek hoe wij uw online aanwezigheid kunnen versterken.
                    </p>
                    <Link href="/contact">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="inline-flex cursor-pointer items-center gap-2 px-8 py-4 bg-white text-primary rounded-full font-semibold hover:bg-white/90 transition-colors"
                        >
                            Start Uw Project
                            <ArrowRight className="size-5" />
                        </motion.button>
                    </Link>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 pt-12 border-t border-white/20">
                    <div className="lg:col-span-1 space-y-6">
                        <p>
                            <Link href="/" className="text-2xl font-bold">
                                Site Architect
                            </Link>
                        </p>
                        <p className="text-white/70 text-sm">
                            Wij bouwen professionele websites die uw bedrijf laten groeien.
                        </p>
                        
                        <div className="space-y-3">
                            <p className="text-sm font-medium">Schrijf in voor onze nieuwsbrief</p>
                            <form onSubmit={handleSubmit} className="space-y-2">
                                <div className="flex">
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => {
                                            setEmail(e.target.value);
                                            setMessage(null);
                                        }}
                                        placeholder="Uw e-mail"
                                        disabled={isLoading}
                                        className="flex-1 px-4 py-3 bg-white/10 border border-white/20 rounded-l-lg text-white placeholder:text-white/50 focus:outline-none focus:border-white/40 text-sm disabled:opacity-50"
                                    />
                                    <motion.button
                                        whileHover={!isLoading ? { scale: 1.05 } : {}}
                                        whileTap={!isLoading ? { scale: 0.95 } : {}}
                                        type="submit"
                                        disabled={isLoading}
                                        className="px-4 py-3 bg-white cursor-pointer text-primary rounded-r-lg hover:bg-white/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {isLoading ? (
                                            <div className="size-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                                        ) : (
                                            <Send className="size-4" />
                                        )}
                                    </motion.button>
                                </div>
                                {message && (
                                    <p
                                        className={`text-xs ${
                                            message.type === "success"
                                                ? "text-green-300"
                                                : "text-red-300"
                                        }`}
                                    >
                                        {message.text}
                                    </p>
                                )}
                            </form>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h3 className="font-semibold text-lg">Pagina's</h3>
                        <ul className="space-y-2">
                            {mainPages.map((page) => (
                                <li key={page.name}>
                                    <Link 
                                        href={page.href}
                                        className="text-white/70 hover:text-white transition-colors text-sm"
                                    >
                                        {page.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="space-y-4">
                        <h3 className="font-semibold text-lg">Diensten</h3>
                        <ul className="space-y-2">
                            {services.map((service) => (
                                <li key={service.name}>
                                    <Link 
                                        href={service.href}
                                        className="text-white/70 hover:text-white transition-colors text-sm"
                                    >
                                        {service.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="space-y-4">
                        <h3 className="font-semibold text-lg">Juridisch</h3>
                        <ul className="space-y-2">
                            {legal.map((item) => (
                                <li key={item.name}>
                                    <Link 
                                        href={item.href}
                                        className="text-white/70 hover:text-white transition-colors text-sm"
                                    >
                                        {item.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className="mt-16 pt-8 border-t border-white/20 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-white/50 text-sm">
                        © {new Date().getFullYear()} Site Architect. Alle rechten voorbehouden.
                    </p>
                    <Link href="/contact">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="px-6 py-2 bg-white/10 border cursor-pointer border-white/20 rounded-full text-sm font-medium hover:bg-white/20 transition-colors"
                        >
                            Neem Contact Op
                        </motion.button>
                    </Link>
                </div>
            </div>
        </footer>
    );
}

