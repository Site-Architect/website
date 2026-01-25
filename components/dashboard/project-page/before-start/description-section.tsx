"use client";

import { useState, useEffect } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { UploadDropzone } from "@/lib/uploadthing";
import { FileUploadDropzone } from "@/components/ui/file-upload-dropzone";
import {
  getProjectDescription,
  saveProjectDescription,
  addProjectFile,
  removeProjectFile,
  type ProjectFile,
} from "@/app/actions/project-description";
import { IconLoader2, IconTrash, IconFile, IconPhoto, IconFileTypePdf } from "@tabler/icons-react";
import { toast } from "sonner";
import { ImagePreview } from "./image-preview";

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
        toast.error("Fout bij laden beschrijving", {
          description: error instanceof Error ? error.message : "Onbekende fout",
          duration: 4000,
        });
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [projectId]);

  // Sla beschrijving op
  async function handleSaveDescription() {
    if (!description.trim()) {
      toast.error("Beschrijving kan niet leeg zijn", {
        description: "Voeg een beschrijving toe voordat je opslaat",
      });
      return;
    }

    setIsSaving(true);
    try {
      await saveProjectDescription(projectId, description);
      toast.success("Beschrijving opgeslagen", {
        description: "Je projectbeschrijving is succesvol opgeslagen",
        duration: 3000,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Onbekende fout";
      toast.error("Fout bij opslaan beschrijving", {
        description: errorMessage,
        duration: 4000,
      });
    } finally {
      setIsSaving(false);
    }
  }

  // Verwijder bestand
  async function handleRemoveFile(fileUrl: string) {
    const file = files.find(f => f.url === fileUrl);
    const fileName = file?.name || "bestand";
    
    setIsRemoving(fileUrl);
    try {
      const result = await removeProjectFile(projectId, fileUrl);
      setFiles(result.files);
      toast.success("Bestand verwijderd", {
        description: `${fileName} is succesvol verwijderd`,
        duration: 3000,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Onbekende fout";
      toast.error("Fout bij verwijderen bestand", {
        description: errorMessage,
        duration: 4000,
      });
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
          <FileUploadDropzone
            onUploadComplete={async (uploadedFiles) => {
              let successCount = 0;
              let errorCount = 0;
              const errors: string[] = [];

              // Voeg elk bestand toe aan de database
              for (const file of uploadedFiles) {
                try {
                  const result = await addProjectFile(projectId, {
                    url: file.url,
                    name: file.name,
                    size: file.size,
                  });
                  setFiles(result.files);
                  successCount++;
                } catch (error) {
                  errorCount++;
                  const errorMessage = error instanceof Error ? error.message : "Onbekende fout";
                  errors.push(`${file.name}: ${errorMessage}`);
                  
                  if (error instanceof Error) {
                    toast.error(`Fout bij uploaden ${file.name}`, {
                      description: error.message,
                      duration: 4000,
                    });
                  }
                }
              }

              // Toon samenvatting
              if (successCount > 0) {
                toast.success(
                  `${successCount} bestand(en) succesvol geüpload`,
                  {
                    description: errorCount > 0 
                      ? `${errorCount} bestand(en) mislukt` 
                      : "Alle bestanden zijn toegevoegd aan je project",
                    duration: 4000,
                  }
                );
              }
            }}
            onUploadError={(error: Error) => {
              toast.error(`Upload fout: ${error.message}`);
            }}
            maxFileSize={4 * 1024 * 1024} // 4MB per file
            maxFiles={10}
            acceptedFileTypes={["image/*", "application/pdf", "text/plain"]}
            label="Sleep bestanden hierheen of klik om te selecteren"
            allowedContent="Afbeeldingen, PDF's en tekstbestanden (max 4MB per bestand)"
          />
        )}

        {totalSize >= maxSize && (
          <div className="text-center py-4 text-sm text-muted-foreground bg-muted/50 rounded-lg">
            Maximale bestandsgrootte bereikt (20MB)
          </div>
        )}

        {/* Bestandenlijst */}
        {files.length > 0 && (
          <div className="space-y-3">
            <p className="text-sm font-medium">Geüploade bestanden ({files.length})</p>
            
            {/* Foto's grid */}
            {files.some(f => {
              const ext = f.name.split(".").pop()?.toLowerCase();
              return ["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext || "");
            }) && (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {files
                  .filter(file => {
                    const ext = file.name.split(".").pop()?.toLowerCase();
                    return ["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext || "");
                  })
                  .map((file) => (
                    <div
                      key={file.url}
                      className="group relative aspect-square bg-muted rounded-lg overflow-hidden border border-border hover:border-primary transition-colors"
                    >
                      <a
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block w-full h-full relative"
                      >
                        <ImagePreview
                          src={file.url}
                          alt={file.name}
                          fileName={file.name}
                        />
                      </a>
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                        <Button
                          variant="destructive"
                          size="icon-sm"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleRemoveFile(file.url);
                          }}
                          disabled={isRemoving === file.url}
                          className="shrink-0"
                        >
                          {isRemoving === file.url ? (
                            <IconLoader2 className="size-4 animate-spin" />
                          ) : (
                            <IconTrash className="size-4" />
                          )}
                        </Button>
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <p className="text-xs text-white truncate">{file.name}</p>
                        <p className="text-xs text-white/70">{formatFileSize(file.size)}</p>
                      </div>
                    </div>
                  ))}
              </div>
            )}

            {/* Overige bestanden (niet-foto's) */}
            {files.some(f => {
              const ext = f.name.split(".").pop()?.toLowerCase();
              return !["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext || "");
            }) && (
              <div className="space-y-2">
                {files
                  .filter(file => {
                    const ext = file.name.split(".").pop()?.toLowerCase();
                    return !["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext || "");
                  })
                  .map((file) => (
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
            )}
          </div>
        )}
      </div>
    </div>
  );
}
