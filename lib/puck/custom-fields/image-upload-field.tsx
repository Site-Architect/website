"use client";

import { useEffect, useRef, useState } from "react";
import type { CustomField } from "@measured/puck";

type ImageUploadFieldProps = {
  label?: string;
};

export const ImageUploadField: CustomField<string, ImageUploadFieldProps> = {
  type: "custom",
  render: ({ value, onChange, field }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const mountedRef = useRef(true);
    const xhrRef = useRef<XMLHttpRequest | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [error, setError] = useState<string | null>(null);

    const currentValue = typeof value === "string" ? value : "";
    const previewSrc = currentValue;

    useEffect(() => {
      mountedRef.current = true;
      return () => {
        mountedRef.current = false;
        // Als de user wegklikt tijdens upload: abort.
        // Dit voorkomt dat de response later "ergens anders" terecht komt.
        if (xhrRef.current) {
          try {
            xhrRef.current.abort();
          } catch {
            // noop
          } finally {
            xhrRef.current = null;
          }
        }
      };
    }, []);

    const uploadFile = async (file: File) => {
      if (mountedRef.current) {
        setIsUploading(true);
        setUploadProgress(0);
        setError(null);
      }

      try {
        const formData = new FormData();
        formData.set("file", file);

        const xhr = new XMLHttpRequest();
        xhrRef.current = xhr;

        xhr.upload.addEventListener("progress", (event) => {
          if (event.lengthComputable) {
            const percent = (event.loaded / event.total) * 100;
            if (mountedRef.current) setUploadProgress(Math.round(percent));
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

        setUploadProgress(100);
        onChange(uploadedUrl);
      } catch (e) {
        const message = e instanceof Error ? e.message : "Onbekende fout";
        if (mountedRef.current) {
          // "Upload geannuleerd" tonen we niet als error, dat is expected bij wegklikken.
          if (message !== "Upload geannuleerd") setError(message);
        }
      } finally {
        if (mountedRef.current) {
          setIsUploading(false);
          setUploadProgress(0);
        }
        if (fileInputRef.current) fileInputRef.current.value = "";
        xhrRef.current = null;
      }
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
      if (isUploading) return;
      const file = e.target.files?.[0];
      if (!file) return;

      await uploadFile(file);
    };

    return (
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-gray-700">
          {field.label || "Afbeelding"}
        </label>

        {/* Preview */}
        {previewSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewSrc}
            alt="Preview"
            className="w-full max-h-48 object-cover rounded-md border border-gray-200 bg-white"
          />
        ) : (
          <div className="w-full h-32 rounded-md border border-dashed border-gray-300 bg-gray-50 flex items-center justify-center text-sm text-gray-500">
            Geen afbeelding geselecteerd
          </div>
        )}

        {/* URL input */}
        <input
          type="text"
          value={currentValue}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Plak een URL of upload een bestand"
          className="h-10 px-3 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
          disabled={isUploading}
        />

        {/* Upload controls */}
        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
            disabled={isUploading}
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="h-10 px-3 text-sm border border-gray-200 rounded-md hover:bg-gray-50 transition-colors bg-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUploading ? "Uploaden..." : "Upload afbeelding"}
          </button>

          <button
            type="button"
            onClick={() => {
              onChange("");
            }}
            disabled={isUploading || !currentValue}
            className="h-10 px-3 text-sm border border-gray-200 rounded-md hover:bg-gray-50 transition-colors bg-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Wissen
          </button>

          {isUploading && (
            <div className="flex-1 flex items-center gap-2">
              <div className="h-2 flex-1 bg-gray-100 rounded overflow-hidden border border-gray-200">
                <div
                  className="h-full bg-indigo-500"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <span className="text-xs text-gray-600 w-10 text-right">
                {uploadProgress}%
              </span>
            </div>
          )}
        </div>

        {isUploading && (
          <p className="text-xs text-gray-500">
            Je moet wachten voor de upload, voordat je verdergaat.
          </p>
        )}

        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    );
  },
};

