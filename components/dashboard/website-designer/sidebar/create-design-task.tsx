"use client";

import { useState, useRef, useMemo } from "react";
import { ImagePlus, Send, X, Loader2, Paperclip, StopCircle, Sparkles, Plus, Trash2, Edit, Move, Code, Copy, Check, Clock } from "lucide-react";
import { Data } from "@measured/puck";
import { config } from "@/lib/puck/config";
import { extractComponentSchemas, DesignAction } from "@/lib/ai-design/types";
import { useDesignStream } from "@/hooks/use-design-stream";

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

function ActionIcon({ type }: { type: DesignAction["type"] }) {
  switch (type) {
    case "insert":
      return <Plus className="w-3 h-3 text-green-400" />;
    case "remove":
      return <Trash2 className="w-3 h-3 text-red-400" />;
    case "update":
      return <Edit className="w-3 h-3 text-blue-400" />;
    case "move":
      return <Move className="w-3 h-3 text-yellow-400" />;
  }
}

function ActionItem({ action, index }: { action: DesignAction; index: number }) {
  const getActionDescription = () => {
    switch (action.type) {
      case "insert":
        return `Voeg ${action.componentType} toe op positie ${action.position}`;
      case "remove":
        return `Verwijder component ${action.componentId}`;
      case "update":
        return `Update component ${action.componentId}`;
      case "move":
        return `Verplaats component ${action.componentId} naar positie ${action.newPosition}`;
    }
  };

  return (
    <div className="flex items-center gap-2 p-2 bg-white/5 rounded-lg animate-in fade-in slide-in-from-left-2 duration-300">
      <div className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center shrink-0">
        <ActionIcon type={action.type} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-white/80 truncate">
          {getActionDescription()}
        </p>
      </div>
      <span className="text-[10px] text-white/40 shrink-0">#{index + 1}</span>
    </div>
  );
}

type CreateDesignTaskProps = {
  projectId: string;
  pageSlug: string;
  currentData: Data;
  onApplyAction: (action: DesignAction) => void; // Single action callback for auto-apply
};

export default function CreateDesignTask({ 
  projectId, 
  pageSlug, 
  currentData, 
  onApplyAction 
}: CreateDesignTaskProps) {
  const [message, setMessage] = useState("");
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [showJson, setShowJson] = useState(false);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Extract component schemas once from the Puck config (client-side)
  const componentSchemas = useMemo(() => extractComponentSchemas(config), []);
  
  // Use streaming hook with auto-apply callback
  const { state: streamState, generate, cancel, reset } = useDesignStream({
    onAction: onApplyAction, // Auto-apply each action as it comes in
  });
  
  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(streamState.actions, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file, index) => {
      const id = `${Date.now()}-${index}`;
      const previewUrl = URL.createObjectURL(file);
      
      // Add to uploading state
      setUploadingFiles(prev => [...prev, {
        id,
        name: file.name,
        progress: 0,
        previewUrl,
      }]);

      // Upload to Pinata via /api/files
      const formData = new FormData();
      formData.set("file", file);

      const xhr = new XMLHttpRequest();

      // Track upload progress
      xhr.upload.addEventListener("progress", (event) => {
        if (event.lengthComputable) {
          const percent = (event.loaded / event.total) * 100;
          setUploadingFiles(prev => 
            prev.map(f => f.id === id ? { ...f, progress: Math.round(percent) } : f)
          );
        }
      });

      // Handle completion
      xhr.addEventListener("load", () => {
        if (xhr.status === 200) {
          try {
            const uploadedUrl = JSON.parse(xhr.responseText);
            // Move to uploaded with real HTTP URL
            setUploadingFiles(prev => prev.filter(f => f.id !== id));
            setUploadedFiles(prev => [...prev, {
              id,
              name: file.name,
              url: uploadedUrl, // Real Pinata HTTP URL
              previewUrl,
            }]);
          } catch {
            console.error("Failed to parse upload response");
            setUploadingFiles(prev => prev.filter(f => f.id !== id));
          }
        } else {
          console.error("Upload failed with status", xhr.status);
          setUploadingFiles(prev => prev.filter(f => f.id !== id));
        }
      });

      xhr.addEventListener("error", () => {
        console.error("Upload failed");
        setUploadingFiles(prev => prev.filter(f => f.id !== id));
      });

      xhr.open("POST", "/api/files");
      xhr.send(formData);
    });

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeUploadedFile = (id: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== id));
  };

  const handleSend = async () => {
    if (!message.trim() && uploadedFiles.length === 0) return;
    
    await generate({
      message,
      files: uploadedFiles.map((f) => ({
        id: f.id,
        name: f.name,
        url: f.url,
      })),
      currentPageData: currentData,
      componentSchemas,
    });
  };

  const handleCancel = () => {
    cancel();
  };

  const handleDismissResult = () => {
    reset();
    setMessage("");
    setUploadedFiles([]);
    setShowJson(false);
    setCopied(false);
  };

  const hasContent = message.trim() || uploadedFiles.length > 0;
  const isUploading = uploadingFiles.length > 0;
  const showResults = streamState.isStreaming || streamState.actions.length > 0 || streamState.error;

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

        {/* Live Actions Display */}
        {showResults && (
          <div className="p-3 border-b border-white/10 space-y-3">
            {/* Header with timer */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <span className="text-xs font-medium text-white/80">
                  {streamState.isStreaming ? "AI genereert acties..." : `${streamState.actions.length} acties gegenereerd`}
                </span>
                {streamState.isStreaming && (
                  <Loader2 className="w-3 h-3 animate-spin text-purple-400" />
                )}
              </div>
              <div className="flex items-center gap-2">
                {/* Timer */}
                <div className="flex items-center gap-1 text-xs text-white/50">
                  <Clock className="w-3 h-3" />
                  <span className="font-mono">{streamState.elapsedTime.toFixed(1)}s</span>
                </div>
                {streamState.isDone && (
                  <button
                    onClick={handleDismissResult}
                    className="text-xs text-white/50 hover:text-white/80 transition-colors"
                  >
                    Sluiten
                  </button>
                )}
              </div>
            </div>

            {/* Actions List */}
            {streamState.actions.length > 0 && (
              <div className="space-y-1.5 max-h-[200px] overflow-y-auto">
                {streamState.actions.map((action, index) => (
                  <ActionItem key={index} action={action} index={index} />
                ))}
              </div>
            )}

            {/* Explanation */}
            {streamState.explanation && (
              <div className="bg-purple-500/10 rounded-lg p-2 border border-purple-500/20">
                <p className="text-xs text-purple-200">
                  {streamState.explanation}
                </p>
              </div>
            )}

            {/* Error */}
            {streamState.error && (
              <div className="flex items-center gap-2 bg-red-500/10 rounded-lg p-2 border border-red-500/20">
                <X className="w-4 h-4 text-red-400 shrink-0" />
                <span className="text-xs text-red-300">{streamState.error}</span>
              </div>
            )}

            {/* Success state - auto-applied */}
            {streamState.isDone && streamState.actions.length > 0 && !streamState.error && (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 bg-green-500/10 rounded-lg p-2 border border-green-500/20">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-green-500/20 flex items-center justify-center">
                      <svg className="w-2.5 h-2.5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <span className="text-xs text-green-300">
                      {streamState.actions.length} acties toegepast
                    </span>
                  </div>
                  <button
                    onClick={() => setShowJson(!showJson)}
                    className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium bg-white/10 text-white/70 hover:bg-white/20 transition-colors"
                  >
                    <Code className="w-3 h-3" />
                    {showJson ? "Verberg" : "JSON"}
                  </button>
                </div>
                
                {/* JSON Preview */}
                {showJson && (
                  <div className="relative">
                    <button
                      onClick={handleCopyJson}
                      className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium bg-white/10 text-white/70 hover:bg-white/20 transition-colors z-10"
                    >
                      {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {copied ? "Gekopieerd!" : "Kopieer"}
                    </button>
                    <pre className="bg-black/40 rounded-lg p-3 text-[10px] text-green-300 overflow-auto max-h-[300px] font-mono">
                      {JSON.stringify(streamState.actions, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Message input */}
        {!showResults && (
          <div className="p-3">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Beschrijf je design wensen... Bijvoorbeeld: Ik wil een moderne homepage met een hero sectie, een over ons blok en een contact formulier."
              className="w-full min-h-[120px] max-h-[200px] resize-none bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-transparent transition-all"
              disabled={streamState.isStreaming}
            />
          </div>
        )}

        {/* Uploaded files preview */}
        {!showResults && (uploadedFiles.length > 0 || uploadingFiles.length > 0) && (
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
                  <button
                    onClick={() => removeUploadedFile(file.id)}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 hover:bg-red-500 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <X className="w-3 h-3 text-white" />
                  </button>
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
                disabled={isUploading || streamState.isStreaming}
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
          {!showResults && (
            <button
              onClick={handleFileSelect}
              disabled={isUploading || streamState.isStreaming}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white/70 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Paperclip className="w-3.5 h-3.5" />
              <span>Afbeeldingen</span>
            </button>
          )}

          {showResults && <div />}

          {/* Send/Cancel/New button */}
          {streamState.isStreaming ? (
            <button
              onClick={handleCancel}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-medium bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
            >
              <StopCircle className="w-3.5 h-3.5" />
              <span>Stop</span>
            </button>
          ) : streamState.isDone ? (
            <button
              onClick={handleDismissResult}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-medium bg-white text-primary hover:bg-white/90 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Nieuw verzoek</span>
            </button>
          ) : (
            <button
              onClick={handleSend}
              disabled={!hasContent || isUploading}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-medium bg-white text-primary hover:bg-white/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Verstuur</span>
            </button>
          )}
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
        AI genereert design acties in real-time. Elke actie wordt direct getoond.
      </p>
    </div>
  );
}
