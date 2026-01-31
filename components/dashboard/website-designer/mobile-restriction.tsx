"use client";

import Link from "next/link";
import { Monitor } from "lucide-react";

type MobileRestrictionProps = {
  projectId: string;
};

/**
 * Melding wanneer de Website Designer op mobiel wordt geopend.
 * Toont een duidelijke boodschap en knop terug naar projectoverzicht.
 */
export default function MobileRestriction({ projectId }: MobileRestrictionProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-6 text-center">
      <div className="rounded-full bg-muted p-4 mb-4">
        <Monitor className="h-12 w-12 text-muted-foreground" />
      </div>
      <h2 className="text-xl font-semibold mb-2">Alleen op desktop</h2>
      <p className="text-muted-foreground max-w-md mb-6">
        De Website Designer is alleen beschikbaar op desktop apparaten. Gebruik een apparaat met een scherm van minimaal 768px breed.
      </p>
      <Link
        href={`/klant-portaal/project/${projectId}`}
        className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
      >
        Terug naar projectoverzicht
      </Link>
    </div>
  );
}
