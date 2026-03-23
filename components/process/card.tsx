"use client";

import { Check } from "lucide-react";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";

type ProcessCardProps = {
  title: string;
  heading: string;
  description: string;
  features: string[];
  image?: string;
  index: number;
  totalCards: number;
};

export default function ProcessCard({
  title,
  heading,
  description,
  features,
  image,
  index,
  totalCards,
}: ProcessCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  const isLast = index === totalCards - 1;

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [0, isLast ? 0 : 400]);
  const opacity = useTransform(scrollYProgress, [0, 0.6, 1], [1, 0.6, isLast ? 1 : 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, isLast ? 1 : 0.6]);

  return (
    <div
      ref={ref}
      className="relative"
      style={{
        height: isLast ? "auto" : "80vh",
      }}
    >
      <motion.div
        style={{
          position: isLast ? "relative" : "sticky",
          top: isLast ? undefined : "15vh",
          y,
          opacity,
          scale,
          zIndex: index + 1,
        }}
        className="bg-card grid gap-10 grid-cols-1 lg:grid-cols-2 items-center rounded-2xl p-8"
      >
        <CardImage image={image} heading={heading} title={title} />

        <div className="space-y-6">
          <Header title={title} />
          <h2 className="text-4xl font-bold leading-tight">{heading}</h2>
          <p className="text-muted-foreground text-lg leading-relaxed">
            {description}
          </p>

          <div className="space-y-4">
            {features.map((feature, i) => (
              <Feature key={i} text={feature} />
            ))}
          </div>
        </div>

        <StepBadge index={index} />
      </motion.div>
    </div>
  );
}

/* ---------------- COMPONENTS ---------------- */

function CardImage({
  image,
  heading,
  title,
}: {
  image?: string;
  heading: string;
  title: string;
}) {
  return (
    <div className="h-96 rounded-2xl overflow-hidden relative bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5 group">
      {image ? (
        <Image
          src={image}
          alt={`${heading} - ${title}`}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-64 h-64 bg-primary/20 rounded-full blur-3xl" />
        </div>
      )}
    </div>
  );
}

function Header({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="w-2 h-2 rounded-full bg-primary" />
      <span className="text-primary font-medium">{title}</span>
    </div>
  );
}

function Feature({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-3">
      <Check className="size-5 text-primary shrink-0" />
      <span className="text-lg">{text}</span>
    </div>
  );
}

function StepBadge({ index }: { index: number }) {
  return (
    <div className="absolute -top-5 -left-5 w-12 h-12 rounded-full bg-primary shadow-lg flex items-center justify-center z-50">
      <motion.span
        initial={{ scale: 0, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="text-white font-bold"
      >
        {index + 1}
      </motion.span>
    </div>
  );
}