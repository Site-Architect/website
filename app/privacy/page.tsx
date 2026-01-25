import NavigationBar from "@/components/navigation-bar";
import Footer from "@/components/footer";

export default function PrivacyPage() {
  return (
    <main className="space-y-32">
      <NavigationBar />
      <div className="container mx-auto max-w-[1400px] px-8 pt-52 pb-16">
        <div className="max-w-4xl mx-auto space-y-8">
          <h1 className="text-4xl font-bold">Privacy Policy</h1>
          <div className="prose prose-lg max-w-none space-y-6">
            <p className="text-muted-foreground">Laatst bijgewerkt: {new Date().toLocaleDateString("nl-NL")}</p>
            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">Inleiding</h2>
              <p>
                Site Architect respecteert uw privacy en zet zich in voor de bescherming van uw
                persoonlijke gegevens. Deze privacy policy legt uit hoe wij uw gegevens verzamelen,
                gebruiken en beschermen.
              </p>
            </section>
            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">Gegevens die wij verzamelen</h2>
              <p>
                Wij verzamelen informatie die u aan ons verstrekt wanneer u zich registreert,
                contact met ons opneemt of onze diensten gebruikt.
              </p>
            </section>
            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">Hoe wij uw gegevens gebruiken</h2>
              <p>
                Wij gebruiken uw gegevens om onze diensten te leveren, te communiceren met u en
                om onze diensten te verbeteren.
              </p>
            </section>
            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">Uw rechten</h2>
              <p>
                U heeft het recht om toegang te krijgen tot uw gegevens, deze te corrigeren of
                te verwijderen. Neem contact met ons op voor meer informatie.
              </p>
            </section>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}

