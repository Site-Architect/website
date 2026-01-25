import NavigationBar from "@/components/navigation-bar";
import Footer from "@/components/footer";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function OnderhoudPage() {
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
          <h1 className="text-4xl font-bold">Onderhoud</h1>
          <div className="prose prose-lg max-w-none space-y-6">
            <p className="text-lg text-muted-foreground">
              Regelmatig onderhoud en updates om uw website optimaal te laten presteren
            </p>
            <p>
              Een website heeft regelmatig onderhoud nodig om veilig, snel en up-to-date te blijven.
              Wij bieden verschillende onderhoudspakketten aan die passen bij uw behoeften.
            </p>
            <h2 className="text-2xl font-semibold mt-8">Wat omvat onderhoud?</h2>
            <ul className="list-disc list-inside space-y-2">
              <li>Beveiligingsupdates en patches</li>
              <li>Performance monitoring en optimalisatie</li>
              <li>Backup en herstel procedures</li>
              <li>Content updates en wijzigingen</li>
              <li>Technische ondersteuning</li>
            </ul>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}

