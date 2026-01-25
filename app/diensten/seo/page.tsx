import NavigationBar from "@/components/navigation-bar";
import Footer from "@/components/footer";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function SEOPage() {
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
          <h1 className="text-4xl font-bold">SEO</h1>
          <div className="prose prose-lg max-w-none space-y-6">
            <p className="text-lg text-muted-foreground">
              Optimalisatie voor zoekmachines om uw zichtbaarheid online te vergroten
            </p>
            <p>
              Wij helpen uw website hoger te ranken in zoekmachines door middel van technische
              SEO, content optimalisatie en link building strategieën.
            </p>
            <h2 className="text-2xl font-semibold mt-8">Onze SEO Diensten</h2>
            <ul className="list-disc list-inside space-y-2">
              <li>Technische SEO audit en optimalisatie</li>
              <li>Keyword onderzoek en strategie</li>
              <li>Content optimalisatie</li>
              <li>Link building en outreach</li>
              <li>SEO rapportage en monitoring</li>
            </ul>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}

