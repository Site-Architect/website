"use client";

import { useState, useRef } from "react";
import { ImagePlus, Send, X, Loader2, Paperclip } from "lucide-react";
import { Data } from "@measured/puck";

type UploadingFile = {
  id: string;
  name: string;
  progress: number;
  previewUrl?: string;
};

type UploadedFile = {
  id: string;
  name: string;
  url: string;
  previewUrl: string;
};

export default function CreateDesignTask({ projectId, pageSlug, initialData }: { projectId: string, pageSlug: string, initialData: Data }) {
  const [message, setMessage] = useState("");
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isSending, setIsSending] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Placeholder handlers (design only - not functional)
  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    // Simulate adding files to uploading state (design only)
    Array.from(files).forEach((file, index) => {
      const id = `${Date.now()}-${index}`;
      const previewUrl = URL.createObjectURL(file);
      
      // Add to uploading with fake progress
      setUploadingFiles(prev => [...prev, {
        id,
        name: file.name,
        progress: 0,
        previewUrl,
      }]);

      // Simulate progress (design demo only)
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 30;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          
          // Move to uploaded
          setTimeout(() => {
            setUploadingFiles(prev => prev.filter(f => f.id !== id));
            setUploadedFiles(prev => [...prev, {
              id,
              name: file.name,
              url: previewUrl, // In real impl this would be the Pinata URL
              previewUrl,
            }]);
          }, 300);
        }
        setUploadingFiles(prev => 
          prev.map(f => f.id === id ? { ...f, progress: Math.min(100, progress) } : f)
        );
      }, 200);
    });

    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeUploadedFile = (id: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== id));
  };

  const handleSend = () => {
    if (!message.trim() && uploadedFiles.length === 0) return;
    
    setIsSending(true);

    console.log("💬 Sending message:", message);
    console.log("💬 Uploaded files:", uploadedFiles);
    console.log("💬 Project ID:", projectId);
    console.log("💬 Page Slug:", pageSlug);
    console.log("💬 Initial Data:", initialData);

    // Simulate send (design only)
    setTimeout(() => {
      setIsSending(false);
      setMessage("");
      setUploadedFiles([]);
    }, 1500);
  };

  const hasContent = message.trim() || uploadedFiles.length > 0;
  const isUploading = uploadingFiles.length > 0;

  return (
    <div className="m-3 mb-4">
      {/* Card container */}
      <div className="bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3 border-b border-white/10">
          <h3 className="text-sm font-medium text-white/90">Bewerk de pagina met AI assistentie</h3>
          <p className="text-xs text-white/50 mt-0.5">
            Beschrijf wat je wilt en voeg referentie-afbeeldingen toe
          </p>
        </div>

        {/* Message input */}
        <div className="p-3">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Beschrijf je design wensen... Bijvoorbeeld: Ik wil een moderne homepage met een hero sectie, een over ons blok en een contact formulier."
            className="w-full min-h-[120px] max-h-[200px] resize-none bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-transparent transition-all"
          />
        </div>

        {/* Uploaded files preview */}
        {(uploadedFiles.length > 0 || uploadingFiles.length > 0) && (
          <div className="px-3 pb-3">
            <div className="flex flex-wrap gap-2">
              {/* Uploading files */}
              {uploadingFiles.map((file) => (
                <div
                  key={file.id}
                  className="relative w-16 h-16 rounded-lg overflow-hidden bg-white/5 border border-white/10"
                >
                  {file.previewUrl && (
                    <img
                      src={file.previewUrl}
                      alt={file.name}
                      className="w-full h-full object-cover opacity-50"
                    />
                  )}
                  {/* Progress overlay */}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                    <div className="w-8 h-8 relative">
                      <svg className="w-8 h-8 -rotate-90" viewBox="0 0 32 32">
                        <circle
                          cx="16"
                          cy="16"
                          r="12"
                          fill="none"
                          stroke="rgba(255,255,255,0.2)"
                          strokeWidth="3"
                        />
                        <circle
                          cx="16"
                          cy="16"
                          r="12"
                          fill="none"
                          stroke="white"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeDasharray={75.4}
                          strokeDashoffset={75.4 * (1 - file.progress / 100)}
                          className="transition-all duration-200"
                        />
                      </svg>
                      <span className="absolute inset-0 flex items-center justify-center text-[9px] font-medium text-white">
                        {Math.round(file.progress)}%
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Uploaded files */}
              {uploadedFiles.map((file) => (
                <div
                  key={file.id}
                  className="relative w-16 h-16 rounded-lg overflow-hidden bg-white/5 border border-white/10 group"
                >
                  <img
                    src={file.previewUrl}
                    alt={file.name}
                    className="w-full h-full object-cover"
                  />
                  {/* Remove button */}
                  <button
                    onClick={() => removeUploadedFile(file.id)}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 hover:bg-red-500 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <X className="w-3 h-3 text-white" />
                  </button>
                  {/* Success indicator */}
                  <div className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-green-500 flex items-center justify-center">
                    <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>
              ))}

              {/* Add more button */}
              <button
                onClick={handleFileSelect}
                disabled={isUploading}
                className="w-16 h-16 rounded-lg border-2 border-dashed border-white/20 hover:border-white/40 flex items-center justify-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ImagePlus className="w-5 h-5 text-white/40" />
              </button>
            </div>
          </div>
        )}

        {/* Actions bar */}
        <div className="px-3 pb-3 flex items-center justify-between gap-2">
          {/* Attach button */}
          <button
            onClick={handleFileSelect}
            disabled={isUploading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white/70 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Paperclip className="w-3.5 h-3.5" />
            <span>Afbeeldingen</span>
          </button>

          {/* Send button */}
          <button
            onClick={handleSend}
            disabled={!hasContent || isUploading || isSending}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-medium bg-white text-primary hover:bg-white/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSending ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Verzenden...</span>
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>Verstuur</span>
              </>
            )}
          </button>
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFilesChange}
        />
      </div>

      {/* Info text */}
      <p className="text-[10px] text-white/40 text-center mt-2 px-2">
        Wij maken een ontwerp op basis van uw beschrijving. U ontvangt een reactie binnen 24 uur.
      </p>
    </div>
  );
}
