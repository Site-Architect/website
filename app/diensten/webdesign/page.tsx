import NavigationBar from "@/components/navigation-bar";
import Footer from "@/components/footer";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function WebdesignPage() {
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
          <h1 className="text-4xl font-bold">Webdesign</h1>
          <div className="prose prose-lg max-w-none space-y-6">
            <p className="text-lg text-muted-foreground">
              Professioneel en modern webdesign dat perfect aansluit bij uw merkidentiteit
            </p>
            <p>
              Ons webdesign team creëert visueel aantrekkelijke en gebruiksvriendelijke websites
              die uw bezoekers betrekken en conversie stimuleren. Wij combineren creativiteit met
              best practices in UX/UI design.
            </p>
            <h2 className="text-2xl font-semibold mt-8">Wat bieden wij?</h2>
            <ul className="list-disc list-inside space-y-2">
              <li>Responsive webdesign voor alle apparaten</li>
              <li>Merkidentiteit en visuele communicatie</li>
              <li>Gebruikerservaring (UX) optimalisatie</li>
              <li>Prototyping en wireframing</li>
              <li>Design systemen en style guides</li>
            </ul>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}

