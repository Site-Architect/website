"use server";

import { db } from "@/lib/db";
import { projectDescriptions } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

// Type voor bestand objecten
export type ProjectFile = {
  url: string;
  name: string;
  size: number;
};

// Haal project beschrijving op
export async function getProjectDescription(projectId: string) {
  const result = await db
    .select()
    .from(projectDescriptions)
    .where(eq(projectDescriptions.projectId, projectId))
    .limit(1);

  if (result.length === 0) {
    return null;
  }

  const description = result[0];
  return {
    ...description,
    files: JSON.parse(description.files || "[]") as ProjectFile[],
  };
}

// Sla project beschrijving op (upsert)
export async function saveProjectDescription(
  projectId: string,
  description: string
) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    throw new Error("Niet ingelogd");
  }

  // Check of er al een beschrijving bestaat
  const existing = await db
    .select()
    .from(projectDescriptions)
    .where(eq(projectDescriptions.projectId, projectId))
    .limit(1);

  if (existing.length > 0) {
    // Update bestaande
    await db
      .update(projectDescriptions)
      .set({ 
        description,
        updatedAt: new Date(),
      })
      .where(eq(projectDescriptions.projectId, projectId));
  } else {
    // Maak nieuwe aan
    await db.insert(projectDescriptions).values({
      id: crypto.randomUUID(),
      projectId,
      description,
      files: "[]",
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  return { success: true };
}

// Voeg bestand toe aan project
export async function addProjectFile(
  projectId: string,
  file: ProjectFile
) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    throw new Error("Niet ingelogd");
  }

  // Haal bestaande beschrijving op
  const existing = await db
    .select()
    .from(projectDescriptions)
    .where(eq(projectDescriptions.projectId, projectId))
    .limit(1);

  let currentFiles: ProjectFile[] = [];

  if (existing.length > 0) {
    currentFiles = JSON.parse(existing[0].files || "[]");
    
    // Bereken totale grootte
    const totalSize = currentFiles.reduce((acc, f) => acc + f.size, 0) + file.size;
    
    // Max 20MB totaal
    if (totalSize > 20 * 1024 * 1024) {
      throw new Error("Maximale bestandsgrootte van 20MB bereikt");
    }

    currentFiles.push(file);

    await db
      .update(projectDescriptions)
      .set({ 
        files: JSON.stringify(currentFiles),
        updatedAt: new Date(),
      })
      .where(eq(projectDescriptions.projectId, projectId));
  } else {
    // Maak nieuwe beschrijving aan met het bestand
    currentFiles = [file];
    await db.insert(projectDescriptions).values({
      id: crypto.randomUUID(),
      projectId,
      description: "",
      files: JSON.stringify(currentFiles),
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  return { success: true, files: currentFiles };
}

// Verwijder bestand van project
export async function removeProjectFile(projectId: string, fileUrl: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    throw new Error("Niet ingelogd");
  }

  const existing = await db
    .select()
    .from(projectDescriptions)
    .where(eq(projectDescriptions.projectId, projectId))
    .limit(1);

  if (existing.length === 0) {
    throw new Error("Beschrijving niet gevonden");
  }

  const currentFiles: ProjectFile[] = JSON.parse(existing[0].files || "[]");
  const updatedFiles = currentFiles.filter((f) => f.url !== fileUrl);

  await db
    .update(projectDescriptions)
    .set({ 
      files: JSON.stringify(updatedFiles),
      updatedAt: new Date(),
    })
    .where(eq(projectDescriptions.projectId, projectId));

  return { success: true, files: updatedFiles };
}
