"use client";

import { useRef } from "react";
import { Code2, FlaskConical, Globe, Rocket } from "lucide-react";
import { AnimatedBeam } from "@/components/ui/animated-beam";
import { cn } from "@/lib/utils";

function StepNode({
  icon: Icon,
  title,
  description,
  className,
  nodeRef,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  className?: string;
  nodeRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <div
      ref={nodeRef}
      className={cn(
        "z-10 w-full max-w-[280px] rounded-2xl border bg-card/95 p-4 shadow-[0_10px_30px_-15px_rgba(37,99,235,0.45)] backdrop-blur",
        className
      )}
    >
      <div className="mb-3 inline-flex rounded-lg border border-primary/20 bg-primary/10 p-2 text-primary">
        <Icon className="size-4" />
      </div>
      <p className="text-sm font-semibold tracking-tight">{title}</p>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
    </div>
  );
}

export default function WorkflowBeam() {
  const containerRef = useRef<HTMLDivElement>(null);
  const step1Ref = useRef<HTMLDivElement>(null);
  const step2Ref = useRef<HTMLDivElement>(null);
  const step3Ref = useRef<HTMLDivElement>(null);
  const step4Ref = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={containerRef}
      className="relative mb-8 overflow-hidden rounded-3xl border bg-gradient-to-b from-background via-background to-primary/5 px-4 py-8 md:px-8"
    >
      <div className="pointer-events-none absolute -left-16 top-10 h-40 w-40 rounded-full bg-blue-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-12 bottom-8 h-36 w-36 rounded-full bg-indigo-500/10 blur-3xl" />

      <div className="mb-5 text-center">
        <p className="text-sm font-semibold">Van code tot live website</p>
        <p className="text-xs text-muted-foreground">
          Zo bouwen en lanceren we jouw website met hosting en domein koppeling.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StepNode
          nodeRef={step1Ref}
          icon={Code2}
          title="1. Website coderen"
          description="We bouwen je site in moderne code met focus op snelheid en conversie."
        />
        <StepNode
          nodeRef={step2Ref}
          icon={FlaskConical}
          title="2. Testen & finetunen"
          description="We testen op mobiel/desktop, performance en bugs voordat we live gaan."
        />
        <StepNode
          nodeRef={step3Ref}
          icon={Globe}
          title="3. Hosting + domein koppelen"
          description="We zetten je website op hosting en koppelen jouw domeinnaam correct."
        />
        <StepNode
          nodeRef={step4Ref}
          icon={Rocket}
          title="4. Livegang & support"
          description="Na lancering monitoren we en sturen we bij waar nodig."
        />
      </div>

      <AnimatedBeam
        containerRef={containerRef}
        fromRef={step1Ref}
        toRef={step2Ref}
        duration={4}
        pathColor="#3b82f6"
        gradientStartColor="#93c5fd"
        gradientStopColor="#2563eb"
        pathOpacity={0.4}
        pathWidth={3}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={step2Ref}
        toRef={step3Ref}
        duration={4}
        delay={0.2}
        pathColor="#3b82f6"
        gradientStartColor="#93c5fd"
        gradientStopColor="#2563eb"
        pathOpacity={0.4}
        pathWidth={3}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={step3Ref}
        toRef={step4Ref}
        duration={4}
        delay={0.4}
        pathColor="#3b82f6"
        gradientStartColor="#93c5fd"
        gradientStopColor="#2563eb"
        pathOpacity={0.4}
        pathWidth={3}
      />
    </div>
  );
}
