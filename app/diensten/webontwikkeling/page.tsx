import NavigationBar from "@/components/navigation-bar";
import Footer from "@/components/footer";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function WebontwikkelingPage() {
  return (
    <main className="space-y-32">
      <NavigationBar />
      <div className="container mx-auto max-w-[1400px] px-8 pt-52 pb-16">
        <div className="max-w-4xl mx-auto space-y-8">
          <Link
            href="/diensten"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="size-4" />
            Terug naar diensten
          </Link>
          <h1 className="text-4xl font-bold">Webontwikkeling</h1>
          <div className="prose prose-lg max-w-none space-y-6">
            <p className="text-lg text-muted-foreground">
              Robuuste en schaalbare webapplicaties gebouwd met moderne technologieën
            </p>
            <p>
              Onze ontwikkelaars bouwen hoogwaardige webapplicaties met de nieuwste technologieën
              en best practices. Wij zorgen voor snelle, veilige en onderhoudbare code.
            </p>
            <h2 className="text-2xl font-semibold mt-8">Onze Technologieën</h2>
            <ul className="list-disc list-inside space-y-2">
              <li>Next.js en React voor moderne webapps</li>
              <li>TypeScript voor type-safe ontwikkeling</li>
              <li>Database integratie en API ontwikkeling</li>
              <li>Cloud deployment en hosting</li>
              <li>Performance optimalisatie</li>
            </ul>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}

