import NavigationBar from "@/components/navigation-bar";
import Footer from "@/components/footer";

export default function OverOnsPage() {
  return (
    <main className="space-y-32">
      <NavigationBar />
      <div className="container mx-auto max-w-[1400px] px-8 pt-52 pb-16">
        <div className="max-w-4xl mx-auto space-y-8">
          <h1 className="text-4xl font-bold">Over Ons</h1>
          <div className="prose prose-lg max-w-none space-y-6">
            <p className="text-lg text-muted-foreground">
              Site Architect is een toonaangevend webdesign en ontwikkelingsbureau dat bedrijven
              helpt hun digitale doelen te bereiken.
            </p>
            <p>
              Met een team van ervaren professionals bieden wij complete weboplossingen aan,
              van concept tot implementatie en onderhoud. Wij combineren creativiteit met
              technische expertise om websites te creëren die niet alleen mooi zijn, maar ook
              functioneel en resultaatgericht.
            </p>
            <h2 className="text-2xl font-semibold mt-8">Onze Expertise</h2>
            <p>
              Wij zijn gespecialiseerd in moderne webtechnologieën en best practices. Ons team
              blijft op de hoogte van de laatste trends en ontwikkelingen in de industrie om
              u de beste oplossingen te kunnen bieden.
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}

