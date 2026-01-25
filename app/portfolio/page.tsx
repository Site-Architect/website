import NavigationBar from "@/components/navigation-bar";
import Footer from "@/components/footer";

export default function PortfolioPage() {
  return (
    <main className="space-y-32">
      <NavigationBar />
      <div className="container mx-auto max-w-[1400px] px-8 pt-52 pb-16">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-bold">Portfolio</h1>
            <p className="text-lg text-muted-foreground">
              Bekijk enkele van onze recente projecten
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
              <p className="text-muted-foreground">Project 1</p>
            </div>
            <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
              <p className="text-muted-foreground">Project 2</p>
            </div>
            <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
              <p className="text-muted-foreground">Project 3</p>
            </div>
          </div>

          <div className="text-center">
            <p className="text-muted-foreground">
              Meer projecten worden binnenkort toegevoegd
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}

