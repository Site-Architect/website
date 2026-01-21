"use client";

import { useState, useEffect } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { UploadDropzone } from "@/lib/uploadthing";
import {
  getProjectDescription,
  saveProjectDescription,
  addProjectFile,
  removeProjectFile,
  type ProjectFile,
} from "@/app/actions/project-description";
import { IconLoader2, IconTrash, IconFile, IconPhoto, IconFileTypePdf } from "@tabler/icons-react";
import { toast } from "sonner";

interface DescriptionSectionProps {
  projectId: string;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileIcon(fileName: string) {
  const ext = fileName.split(".").pop()?.toLowerCase();
  if (["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext || "")) {
    return <IconPhoto className="size-5 text-blue-500" />;
  }
  if (ext === "pdf") {
    return <IconFileTypePdf className="size-5 text-red-500" />;
  }
  return <IconFile className="size-5 text-gray-500" />;
}

export default function DescriptionSection({ projectId }: DescriptionSectionProps) {
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState<ProjectFile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isRemoving, setIsRemoving] = useState<string | null>(null);

  // Laad bestaande data
  useEffect(() => {
    async function loadData() {
      try {
        const data = await getProjectDescription(projectId);
        if (data) {
          setDescription(data.description || "");
          setFiles(data.files || []);
        }
      } catch (error) {
        console.error("Fout bij laden beschrijving:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [projectId]);

  // Sla beschrijving op
  async function handleSaveDescription() {
    setIsSaving(true);
    try {
      await saveProjectDescription(projectId, description);
      toast.success("Beschrijving opgeslagen");
    } catch (error) {
      toast.error("Fout bij opslaan beschrijving");
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  }

  // Verwijder bestand
  async function handleRemoveFile(fileUrl: string) {
    setIsRemoving(fileUrl);
    try {
      const result = await removeProjectFile(projectId, fileUrl);
      setFiles(result.files);
      toast.success("Bestand verwijderd");
    } catch (error) {
      toast.error("Fout bij verwijderen bestand");
      console.error(error);
    } finally {
      setIsRemoving(null);
    }
  }

  // Bereken totale bestandsgrootte
  const totalSize = files.reduce((acc, f) => acc + f.size, 0);
  const maxSize = 20 * 1024 * 1024; // 20MB
  const usedPercentage = (totalSize / maxSize) * 100;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <IconLoader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6 mt-6 pt-6 border-t border-[var(--dashboard-card-border)]">
      {/* Omschrijving */}
      <div className="space-y-3">
        <label className="text-sm font-medium">
          Omschrijving van uw applicatie/website
        </label>
        <Textarea
          placeholder="Beschrijf hier uw idee, de doelgroep, gewenste functionaliteiten, stijl/kleuren, en andere belangrijke informatie..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="min-h-32"
        />
        <div className="flex justify-end">
          <Button
            onClick={handleSaveDescription}
            disabled={isSaving}
            size="sm"
          >
            {isSaving && <IconLoader2 className="size-4 animate-spin" />}
            Opslaan
          </Button>
        </div>
      </div>

      {/* Bestanden uploaden */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium">
            Bestanden uploaden
          </label>
          <span className="text-xs text-muted-foreground">
            {formatFileSize(totalSize)} / {formatFileSize(maxSize)} gebruikt
          </span>
        </div>

        {/* Progress bar */}
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${Math.min(usedPercentage, 100)}%` }}
          />
        </div>

        {/* Upload zone */}
        {totalSize < maxSize && (
          <UploadDropzone
            endpoint="projectFiles"
            onClientUploadComplete={async (res) => {
              // Voeg elk bestand toe aan de database
              for (const file of res) {
                try {
                  const result = await addProjectFile(projectId, {
                    url: file.ufsUrl,
                    name: file.name,
                    size: file.size,
                  });
                  setFiles(result.files);
                } catch (error) {
                  if (error instanceof Error) {
                    toast.error(error.message);
                  }
                }
              }
              toast.success(`${res.length} bestand(en) geupload`);
            }}
            onUploadError={(error: Error) => {
              toast.error(`Upload fout: ${error.message}`);
            }}
            appearance={{
              container: "border border-dashed  border-muted-foreground/30 rounded-xl p-4 hover:border-primary/60 hover:bg-primary/5 transition-all duration-200 cursor-pointer",
              label: "text-sm text-muted-foreground font-medium",
              allowedContent: "text-xs text-muted-foreground/70 mt-1",
              button: "bg-primary text-primary-foreground hover:bg-primary/90 ut-uploading:bg-primary/70 px-6 py-2 rounded-lg font-medium shadow-sm",
            }}
            content={{
              label: "Sleep bestanden hierheen of klik om te selecteren",
              allowedContent: "Afbeeldingen, PDF's en tekstbestanden",
            }}
          />
        )}

        {totalSize >= maxSize && (
          <div className="text-center py-4 text-sm text-muted-foreground bg-muted/50 rounded-lg">
            Maximale bestandsgrootte bereikt (20MB)
          </div>
        )}

        {/* Bestandenlijst */}
        {files.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium">Geüploade bestanden ({files.length})</p>
            <div className="space-y-2">
              {files.map((file) => (
                <div
                  key={file.url}
                  className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    {getFileIcon(file.name)}
                    <div className="min-w-0 flex-1">
                      <a
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium hover:text-primary truncate block"
                      >
                        {file.name}
                      </a>
                      <p className="text-xs text-muted-foreground">
                        {formatFileSize(file.size)}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => handleRemoveFile(file.url)}
                    disabled={isRemoving === file.url}
                    className="shrink-0"
                  >
                    {isRemoving === file.url ? (
                      <IconLoader2 className="size-4 animate-spin" />
                    ) : (
                      <IconTrash className="size-4 text-destructive" />
                    )}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
