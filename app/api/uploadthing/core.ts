import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

const f = createUploadthing();

export const ourFileRouter = {
  // Route voor project bestanden (afbeeldingen, PDF's, documenten)
  projectFiles: f({
    image: { maxFileSize: "4MB", maxFileCount: 10 },
    pdf: { maxFileSize: "16MB", maxFileCount: 5 },
    "text/plain": { maxFileSize: "4MB", maxFileCount: 5 },
  })
    .middleware(async ({ req }) => {
      // Authenticatie check via better-auth
      const session = await auth.api.getSession({
        headers: await headers(),
      });

      if (!session?.user) {
        throw new UploadThingError("Niet ingelogd");
      }

      // Return userId als metadata
      return { userId: session.user.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("Upload voltooid voor gebruiker:", metadata.userId);
      console.log("Bestand URL:", file.ufsUrl);

      // Return de URL naar de client
      return { url: file.ufsUrl, name: file.name, size: file.size };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
