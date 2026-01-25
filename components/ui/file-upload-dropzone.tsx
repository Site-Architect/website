"use client";

import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import { IconLoader2, IconUpload, IconX } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface FileUploadDropzoneProps {
  onUploadComplete?: (files: Array<{ url: string; name: string; size: number }>) => void;
  onUploadError?: (error: Error) => void;
  maxFileSize?: number; // in bytes
  maxFiles?: number;
  acceptedFileTypes?: string[];
  className?: string;
  label?: string;
  allowedContent?: string;
}

export function FileUploadDropzone({
  onUploadComplete,
  onUploadError,
  maxFileSize = 20 * 1024 * 1024, // 20MB default
  maxFiles = 10,
  acceptedFileTypes = ["image/*", "application/pdf", "text/plain"],
  className,
  label = "Sleep bestanden hierheen of klik om te selecteren",
  allowedContent = "Afbeeldingen, PDF's en tekstbestanden",
}: FileUploadDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});

  const uploadFile = useCallback(async (file: File): Promise<{ url: string; name: string; size: number } | null> => {
    const fileId = `${Date.now()}-${Math.random()}`;
    
    // Validate file size
    if (file.size > maxFileSize) {
      const error = new Error(`Bestand is te groot. Maximum: ${formatFileSize(maxFileSize)}`);
      onUploadError?.(error);
      toast.error(error.message);
      return null;
    }

    setIsUploading(true);
    setUploadProgress(prev => ({ ...prev, [fileId]: 0 }));

    try {
      const formData = new FormData();
      formData.set("file", file);

      const xhr = new XMLHttpRequest();

      // Track upload progress
      xhr.upload.addEventListener("progress", (event) => {
        if (event.lengthComputable) {
          const percent = (event.loaded / event.total) * 100;
          setUploadProgress(prev => ({ ...prev, [fileId]: Math.round(percent) }));
        }
      });

      const uploadedUrl = await new Promise<string>((resolve, reject) => {
        xhr.addEventListener("load", () => {
          if (xhr.status === 200) {
            try {
              const response = JSON.parse(xhr.responseText);
              resolve(response);
            } catch {
              reject(new Error("Response kon niet worden gelezen"));
            }
          } else if (xhr.status === 0) {
            reject(new Error("Upload geannuleerd"));
          } else {
            reject(new Error(`Upload mislukt (status ${xhr.status})`));
          }
        });

        xhr.addEventListener("error", () => reject(new Error("Upload mislukt")));
        xhr.addEventListener("abort", () => reject(new Error("Upload geannuleerd")));

        xhr.open("POST", "/api/files");
        xhr.send(formData);
      });

      const uploadedFile = {
        url: uploadedUrl,
        name: file.name,
        size: file.size,
      };

      setUploadProgress(prev => {
        const newProgress = { ...prev };
        delete newProgress[fileId];
        return newProgress;
      });
      
      return uploadedFile;
    } catch (error) {
      const err = error instanceof Error ? error : new Error("Upload mislukt");
      onUploadError?.(err);
      toast.error(`Upload fout: ${err.message}`);
      setUploadProgress(prev => {
        const newProgress = { ...prev };
        delete newProgress[fileId];
        return newProgress;
      });
      return null;
    } finally {
      setUploadProgress(prev => {
        const newProgress = { ...prev };
        delete newProgress[fileId];
        return newProgress;
      });
    }
  }, [maxFileSize, onUploadError]);

  const handleFiles = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const fileArray = Array.from(files).slice(0, maxFiles);
    setIsUploading(true);
    
    const uploadedFiles: Array<{ url: string; name: string; size: number }> = [];
    
    // Upload bestanden sequentieel voor betere progress tracking
    for (const file of fileArray) {
      const result = await uploadFile(file);
      if (result) {
        uploadedFiles.push(result);
      }
    }
    
    if (uploadedFiles.length > 0) {
      onUploadComplete?.(uploadedFiles);
    }
    
    // Wacht even om te zorgen dat alle progress updates zijn verwerkt
    setTimeout(() => {
      setUploadProgress({});
      setIsUploading(false);
    }, 200);
  }, [uploadFile, maxFiles, onUploadComplete]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
    // Reset input so same file can be selected again
    e.target.value = "";
  }, [handleFiles]);

  function formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  return (
    <div
      className={cn(
        "border border-dashed rounded-xl p-6 transition-all duration-200",
        isDragging
          ? "border-primary bg-primary/5"
          : "border-muted-foreground/30 hover:border-primary/60 hover:bg-primary/5",
        isUploading && "opacity-70 cursor-wait",
        className
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        type="file"
        multiple
        accept={acceptedFileTypes.join(",")}
        onChange={handleFileInput}
        disabled={isUploading}
        className="hidden"
        id="file-upload-input"
      />
      
      <div className="flex flex-col items-center justify-center gap-4 text-center">
        {isUploading ? (
          <>
            <IconLoader2 className="size-8 animate-spin text-primary" />
            <div className="space-y-2">
              <p className="text-sm font-medium">Uploaden...</p>
              {Object.keys(uploadProgress).length > 0 && (
                <div className="w-48 space-y-1">
                  <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all duration-300"
                      style={{
                        width: `${Math.max(...Object.values(uploadProgress), 0)}%`,
                      }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {Object.keys(uploadProgress).length} bestand(en) aan het uploaden...
                  </p>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <IconUpload className="size-8 text-muted-foreground" />
            <div className="space-y-1">
              <label
                htmlFor="file-upload-input"
                className="text-sm font-medium text-foreground cursor-pointer hover:text-primary transition-colors"
              >
                {label}
              </label>
              <p className="text-xs text-muted-foreground">{allowedContent}</p>
            </div>
            <Button
              type="button"
              variant="default"
              size="sm"
              onClick={() => document.getElementById("file-upload-input")?.click()}
              disabled={isUploading}
              className="mt-2"
            >
              Selecteer bestanden
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

