import NavigationBar from "@/components/navigation-bar";
import Footer from "@/components/footer";

export default function AboutPage() {
  return (
    <main className="space-y-32">
      <NavigationBar />
      <div className="container mx-auto max-w-[1400px] px-8 pt-52 pb-16">
        <div className="max-w-4xl mx-auto space-y-8">
          <h1 className="text-4xl font-bold">Over Ons</h1>
          <div className="prose prose-lg max-w-none space-y-6">
            <p className="text-lg text-muted-foreground">
              Welkom bij Site Architect, uw partner voor professionele weboplossingen.
            </p>
            <p>
              Wij zijn gespecialiseerd in het creëren van moderne, gebruiksvriendelijke websites
              die perfect aansluiten bij uw bedrijfsdoelen. Met jarenlange ervaring in webdesign,
              ontwikkeling en digitale marketing helpen wij bedrijven hun online aanwezigheid te
              versterken.
            </p>
            <h2 className="text-2xl font-semibold mt-8">Onze Missie</h2>
            <p>
              Onze missie is om bedrijven te helpen groeien door middel van hoogwaardige digitale
              oplossingen. Wij geloven dat elke onderneming uniek is en verdient een website die
              perfect bij hun identiteit en doelen past.
            </p>
            <h2 className="text-2xl font-semibold mt-8">Waarom Site Architect?</h2>
            <ul className="list-disc list-inside space-y-2">
              <li>Ervaren team van webdesigners en ontwikkelaars</li>
              <li>Moderne technologieën en best practices</li>
              <li>Persoonlijke aanpak en maatwerk oplossingen</li>
              <li>Uitstekende klantenservice en ondersteuning</li>
            </ul>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}

