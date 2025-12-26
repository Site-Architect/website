import AnimationBtn from "@/components/animation";
import { Button } from "@/components/ui/button";
import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
    return (
        <div className="flex flex-col gap-4 justify-center items-center h-screen">
            <h1 className="text-4xl font-bold">Pagina niet gevonden</h1>
            <p className="text-lg">De pagina die u zoekt bestaat niet.</p>
            <Link href="/" className="text-blue-500">
                <AnimationBtn className="bg-primary p-2 flex items-center gap-2 px-4 group rounded-lg text-white cursor-pointer" whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                    <span>Ga terug naar de homepagina</span>
                    <ArrowLeftIcon className="size-4 absolute group-hover:relative opacity-0 group-hover:translate-x-1 translate-x-10 group-hover:opacity-100 transition-all duration-300" />
                </AnimationBtn>
            </Link>
        </div>
    );
}