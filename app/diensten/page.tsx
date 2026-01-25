import NavigationBar from "@/components/navigation-bar";
import Footer from "@/components/footer";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const services = [
  {
    name: "Webdesign",
    href: "/diensten/webdesign",
    description: "Professioneel en modern webdesign dat perfect aansluit bij uw merkidentiteit",
  },
  {
    name: "Webontwikkeling",
    href: "/diensten/webontwikkeling",
    description: "Robuuste en schaalbare webapplicaties gebouwd met moderne technologieën",
  },
  {
    name: "E-commerce",
    href: "/diensten/e-commerce",
    description: "Complete online winkels met geavanceerde functionaliteiten en betalingsoplossingen",
  },
  {
    name: "SEO",
    href: "/diensten/seo",
    description: "Optimalisatie voor zoekmachines om uw zichtbaarheid online te vergroten",
  },
  {
    name: "Onderhoud",
    href: "/diensten/onderhoud",
    description: "Regelmatig onderhoud en updates om uw website optimaal te laten presteren",
  },
];

export default function DienstenPage() {
  return (
    <main className="space-y-32">
      <NavigationBar />
      <div className="container mx-auto max-w-[1400px] px-8 pt-52 pb-16">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-bold">Onze Diensten</h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Wij bieden een breed scala aan diensten om uw digitale aanwezigheid te versterken
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => (
              <Link
                key={service.href}
                href={service.href}
                className="group p-6 rounded-lg border hover:border-primary transition-colors space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold">{service.name}</h3>
                  <ArrowRight className="size-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-transform" />
                </div>
                <p className="text-muted-foreground">{service.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}

