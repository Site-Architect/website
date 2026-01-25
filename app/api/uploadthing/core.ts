import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

// Check if required environment variables are set
if (!process.env.UPLOADTHING_SECRET) {
  console.error("⚠️  UPLOADTHING_SECRET is not set. Uploads will not work.");
  console.error("   Please set UPLOADTHING_SECRET in your .env file.");
  console.error("   Get your secret from: https://uploadthing.com/dashboard");
}

const f = createUploadthing();

export const ourFileRouter = {
  // Route voor project bestanden (afbeeldingen, PDF's, documenten)
  projectFiles: f({
    image: { maxFileSize: "4MB", maxFileCount: 10 },
    pdf: { maxFileSize: "16MB", maxFileCount: 5 },
    "text/plain": { maxFileSize: "4MB", maxFileCount: 5 },
  })
    .middleware(async () => {
      // Check if UPLOADTHING_SECRET is set
      if (!process.env.UPLOADTHING_SECRET) {
        console.error("UPLOADTHING_SECRET is niet gezet in environment variables");
        console.error("⚠️  Uploadthing is niet geconfigureerd. Gebruik Pinata fallback via /api/files");
        throw new UploadThingError("Uploadthing is niet geconfigureerd. UPLOADTHING_SECRET ontbreekt. Gebruik /api/files voor uploads.");
      }

      try {
        // Authenticatie check via better-auth
        const headersList = await headers();
        const session = await auth.api.getSession({
          headers: headersList,
        });

        if (!session?.user) {
          console.error("Uploadthing middleware: Geen sessie gevonden");
          throw new UploadThingError("Niet ingelogd");
        }

        // Return userId als metadata
        return { userId: session.user.id };
      } catch (error) {
        console.error("Uploadthing middleware error:", error);
        if (error instanceof UploadThingError) {
          throw error;
        }
        // Log de volledige error voor debugging
        if (error instanceof Error) {
          console.error("Uploadthing middleware error details:", {
            message: error.message,
            stack: error.stack,
            name: error.name,
          });
          throw new UploadThingError(`Authenticatie fout: ${error.message}`);
        }
        throw new UploadThingError("Authenticatie fout: Onbekende fout");
      }
    })
    .onUploadComplete(async ({ metadata, file }) => {
      try {
        console.log("Upload voltooid voor gebruiker:", metadata.userId);
        console.log("Bestand URL:", file.ufsUrl);

        // Return de URL naar de client
        return { url: file.ufsUrl, name: file.name, size: file.size };
      } catch (error) {
        console.error("Uploadthing onUploadComplete error:", error);
        throw new UploadThingError("Fout bij upload voltooiing");
      }
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
