import NavigationBar from "@/components/navigation-bar";
import Footer from "@/components/footer";

export default function CookiesPage() {
  return (
    <main className="space-y-32">
      <NavigationBar />
      <div className="container mx-auto max-w-[1400px] px-8 pt-52 pb-16">
        <div className="max-w-4xl mx-auto space-y-8">
          <h1 className="text-4xl font-bold">Cookie Policy</h1>
          <div className="prose prose-lg max-w-none space-y-6">
            <p className="text-muted-foreground">Laatst bijgewerkt: {new Date().toLocaleDateString("nl-NL")}</p>
            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">Wat zijn cookies?</h2>
              <p>
                Cookies zijn kleine tekstbestanden die op uw apparaat worden opgeslagen wanneer u
                een website bezoekt. Zij helpen de website om informatie te onthouden over uw bezoek.
              </p>
            </section>
            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">Hoe wij cookies gebruiken</h2>
              <p>
                Wij gebruiken cookies om de functionaliteit van onze website te verbeteren, uw
                voorkeuren te onthouden en om onze diensten te analyseren.
              </p>
            </section>
            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">Cookie types</h2>
              <ul className="list-disc list-inside space-y-2">
                <li><strong>Essentiële cookies:</strong> Noodzakelijk voor de basisfunctionaliteit van de website</li>
                <li><strong>Functionele cookies:</strong> Onthouden uw voorkeuren en instellingen</li>
                <li><strong>Analytische cookies:</strong> Helpen ons begrijpen hoe bezoekers de website gebruiken</li>
              </ul>
            </section>
            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">Cookie beheer</h2>
              <p>
                U kunt cookies beheren via de instellingen van uw browser. Houd er rekening mee
                dat het uitschakelen van cookies de functionaliteit van de website kan beïnvloeden.
              </p>
            </section>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}

