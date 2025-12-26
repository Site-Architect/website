import AnimationBtn from "../animation";
import { ArrowRightIcon } from "lucide-react";

export default function HeroCta() {
    return (
        <div className="lg:col-span-2">
            <h2 className="text-5xl font-medium">Uw website laten bouwen</h2>
            <div className="flex items-center gap-2 mt-2">
                <div className="w-24 h-[2px] bg-gray-400 rounded-full"></div>
                <p className="text-4xl text-gray-400 ">Met Ons Team</p>
            </div>
            <AnimationBtn whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="bg-primary/30 border-2 border-transparent hover:border-primary group cursor-pointer mt-10 group text-primary flex items-center gap-2 font-medium w-max overflow-hidden rounded-full">
                <span className="px-4 py-2">Begin Direct</span>
                <div className="bg-primary p-3 group-hover:rotate-180 rounded-full text-white h-full transition-all duration-300">
                    <ArrowRightIcon className="size-4" />
                </div>
            </AnimationBtn>
        </div> 
    );
}