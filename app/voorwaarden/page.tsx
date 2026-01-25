import NavigationBar from "@/components/navigation-bar";
import Footer from "@/components/footer";

export default function VoorwaardenPage() {
  return (
    <main className="space-y-32">
      <NavigationBar />
      <div className="container mx-auto max-w-[1400px] px-8 pt-52 pb-16">
        <div className="max-w-4xl mx-auto space-y-8">
          <h1 className="text-4xl font-bold">Algemene Voorwaarden</h1>
          <div className="prose prose-lg max-w-none space-y-6">
            <p className="text-muted-foreground">Laatst bijgewerkt: {new Date().toLocaleDateString("nl-NL")}</p>
            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">1. Algemene Bepalingen</h2>
              <p>
                Deze algemene voorwaarden zijn van toepassing op alle diensten die door Site Architect
                worden aangeboden. Door gebruik te maken van onze diensten, gaat u akkoord met deze
                voorwaarden.
              </p>
            </section>
            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">2. Diensten</h2>
              <p>
                Site Architect biedt webdesign, webontwikkeling en gerelateerde diensten aan.
                De exacte scope van de diensten wordt vastgelegd in een overeenkomst of offerte.
              </p>
            </section>
            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">3. Betaling</h2>
              <p>
                Betalingen dienen te worden voldaan volgens de voorwaarden zoals overeengekomen in
                de offerte of overeenkomst.
              </p>
            </section>
            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">4. Intellectueel Eigendom</h2>
              <p>
                Alle intellectuele eigendomsrechten op de geleverde diensten en producten blijven
                eigendom van Site Architect tot volledige betaling.
              </p>
            </section>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}

