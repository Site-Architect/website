import StackIcon from "tech-stack-icons";

export default function HeroWorkflow() {
    const text = "UW VISIE IS ONZE MISSIE - BOUW UW WEBSITE MET ONZE EXPERTEN";
    const stack = ["nextjs", "react", "tailwindcss", "typescript", "prisma"];

    return (
        <div className="container mt-10 rounded-2xl bg-linear-to-b from-primary to-primary/80 mx-auto max-w-[1400px] px-8 py-10 gap-8 overflow-hidden relative">
            <div className="absolute left-0 top-0 bottom-0 w-32 bg-linear-to-r from-primary to-transparent z-10 pointer-events-none" />
            <div className="absolute right-0 top-0 bottom-0 w-32 bg-linear-to-l from-primary to-transparent z-10 pointer-events-none" />

            <div
                className="flex w-max whitespace-nowrap animate-scroll-slow will-change-transform"
                style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                }}
            >
                {[0, 1].map((index) => (
                    <h4
                        key={index}
                        className="font-medium text-white text-9xl pr-16 shrink-0"
                        aria-hidden={index === 1}
                    >
                        {text}
                    </h4>
                ))}
            </div>

            <div className="h-px w-full my-12 relative">
                <div className="h-full w-full bg-linear-to-r from-transparent via-white to-transparent" />
            </div>

            <div className="space-y-2">
                <h3 className="text-2xl text-center font-medium text-white">Our tech stack for your website</h3>
                <div className="flex justify-center items-center gap-4">
                    {stack.map((item) => (
                        <StackIcon className="size-10" key={item} name={item} />
                    ))}
                </div>
            </div>
        </div>
    );
}
