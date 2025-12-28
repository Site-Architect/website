import Hero from "@/components/hero";
import Process from "@/components/process";
import Preview from "@/components/preview";
import Footer from "@/components/footer";

export default function Home() {
  return (
    <main className="space-y-32">
      <Hero/>
      <Process/>
      <Preview/>
      <Footer/>
    </main>
  );
}
