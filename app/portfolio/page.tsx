import NavigationBar from "@/components/navigation-bar";
import Footer from "@/components/footer";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { portfolioProjects } from "@/lib/portfolio";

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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {portfolioProjects.map((project) => {
              const content = (
                <>
                  <div className="relative w-full aspect-video overflow-hidden bg-muted">
                    <Image
                      src={project.image}
                      alt={project.title}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                    />
                  </div>
                  <div className="p-6 space-y-2 flex-1">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-2 flex-1">
                        <h3 className="text-xl font-semibold leading-tight">
                          {project.title}
                        </h3>
                        <p className="text-muted-foreground text-sm leading-relaxed">
                          {project.description}
                        </p>
                      </div>
                      {project.link && (
                        <ArrowRight className="size-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0 mt-1" />
                      )}
                    </div>
                  </div>
                </>
              );

              if (project.link) {
                return (
                  <Link
                    key={project.id}
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col rounded-lg border overflow-hidden hover:border-primary transition-colors bg-card"
                  >
                    {content}
                  </Link>
                );
              }

              return (
                <div
                  key={project.id}
                  className="group flex flex-col rounded-lg border overflow-hidden bg-card"
                >
                  {content}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}

