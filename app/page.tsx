import Hero from "@/components/hero";
import Process from "@/components/process";
import Preview from "@/components/preview";
import Footer from "@/components/footer";
import FAQ from "@/components/faq";
import NavigationBar from "@/components/navigation-bar";

export default function Home() {
  return (
    <main className="space-y-32">
      <NavigationBar />
      <Hero/>
      <Process/>
      <Preview/>
      <FAQ/>
      <Footer/>
    </main>
  );
}
