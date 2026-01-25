import NavigationBar from "@/components/navigation-bar";
import Footer from "@/components/footer";
import { Mail, Phone, MapPin } from "lucide-react";

export default function ContactPage() {
  return (
    <main className="space-y-32">
      <NavigationBar />
      <div className="container mx-auto max-w-[1400px] px-8 pt-52 pb-16">
        <div className="max-w-4xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-bold">Contact</h1>
            <p className="text-lg text-muted-foreground">
              Neem contact met ons op voor vragen of een vrijblijvend gesprek
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center space-y-4 p-6 rounded-lg border">
              <Mail className="size-8 text-primary" />
              <h3 className="text-xl font-semibold">Email</h3>
              <p className="text-muted-foreground">info@sitearchitect.be</p>
            </div>
            <div className="flex flex-col items-center text-center space-y-4 p-6 rounded-lg border">
              <Phone className="size-8 text-primary" />
              <h3 className="text-xl font-semibold">Telefoon</h3>
              <p className="text-muted-foreground">+32 XXX XX XX XX</p>
            </div>
            <div className="flex flex-col items-center text-center space-y-4 p-6 rounded-lg border">
              <MapPin className="size-8 text-primary" />
              <h3 className="text-xl font-semibold">Adres</h3>
              <p className="text-muted-foreground">België</p>
            </div>
          </div>

          <div className="bg-muted p-8 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4">Stuur ons een bericht</h2>
            <p className="text-muted-foreground">
              Voor vragen of een offerte kunt u ons bereiken via het contactformulier in uw
              klantportaal of via email.
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}

