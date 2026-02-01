"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ProjectWithOwner } from ".";
import { 
  ChevronDown, 
  ChevronUp, 
  Clock, 
  Coins, 
  FileText, 
  Loader2, 
  ListTodo,
  Save, 
  Sparkles,
  X,
  Layout,
  Home,
  Download,
  File,
  Image,
  FileType,
  Eye,
  Trash2,
  ArrowLeft,
  Maximize2,
  Minimize2,
  CheckCircle2,
  XCircle,
  ClipboardList,
  MessageCircle
} from "lucide-react";
import PhaseManagementDialog from "./phase-management-dialog";
import { ImagePreview } from "@/components/dashboard/project-page/before-start/image-preview";
import { getProjectPagesWithLogs, PageWithLogs } from "@/app/actions/design/logs";
import { toggleProjectActive, updateProjectCredits, getPageDataAdmin, removeProjectFileAdmin } from "@/app/actions/admin/projects";
import { getProjectDescription, type ProjectFile } from "@/app/actions/project-description";
import { getProjectSubmissionLogs, type SubmissionLogEntry } from "@/app/actions/admin/submissions";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Render, type Data } from "@measured/puck";
import { config } from "@/lib/puck/config";
import "@measured/puck/puck.css";
import StreamProvider from "@/components/dashboard/support/stream-provider";
import SupportChat from "@/components/dashboard/support/support-chat";

type TabType = "description" | "pages" | "logs" | "submissions" | "support";

type ProjectDialogProps = {
  project: ProjectWithOwner | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

// Helper functie voor bestandsgrootte
function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// Helper functie voor bestandsicoon
function getFileIcon(fileName: string) {
  const ext = fileName.split(".").pop()?.toLowerCase();
  if (["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext || "")) {
    return <Image className="size-4 text-blue-500" />;
  }
  if (ext === "pdf") {
    return <FileType className="size-4 text-red-500" />;
  }
  return <File className="size-4 text-gray-500" />;
}

type PreviewPage = {
  id: string;
  name: string;
  data: Data;
} | null;

export default function ProjectDialog({ project, open, onOpenChange }: ProjectDialogProps) {
  const [activeTab, setActiveTab] = useState<TabType>("description");
  const [pagesWithLogs, setPagesWithLogs] = useState<PageWithLogs[]>([]);
  const [description, setDescription] = useState<string>("");
  const [files, setFiles] = useState<ProjectFile[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [expandedPages, setExpandedPages] = useState<Set<string>>(new Set());
  const [isEditingCredits, setIsEditingCredits] = useState(false);
  const [creditsValue, setCreditsValue] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [localProject, setLocalProject] = useState<ProjectWithOwner | null>(null);
  
  // Preview state
  const [previewPage, setPreviewPage] = useState<PreviewPage>(null);
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  // File removal state
  const [removingFileUrl, setRemovingFileUrl] = useState<string | null>(null);
  
  // Submission logs state
  const [submissionLogs, setSubmissionLogs] = useState<SubmissionLogEntry[]>([]);

  // Phase management dialog
  const [phaseDialogOpen, setPhaseDialogOpen] = useState(false);

  // Sync local project state
  useEffect(() => {
    if (project) {
      setLocalProject(project);
      setCreditsValue(project.aiCredits);
    }
  }, [project]);

  // Fetch all data when dialog opens
  useEffect(() => {
    if (open && project) {
      setIsLoading(true);
      
      // Fetch pages with logs
      const fetchPagesPromise = getProjectPagesWithLogs(project.id)
        .then(setPagesWithLogs);
      
      // Fetch project description and files
      const fetchDescriptionPromise = getProjectDescription(project.id)
        .then((data) => {
          if (data) {
            setDescription(data.description || "");
            setFiles(data.files || []);
          } else {
            setDescription("");
            setFiles([]);
          }
        });
      
      // Fetch submission logs
      const fetchSubmissionLogsPromise = getProjectSubmissionLogs(project.id)
        .then((result) => {
          if (result.success && result.logs) {
            setSubmissionLogs(result.logs);
          } else {
            setSubmissionLogs([]);
          }
        });
      
      Promise.all([fetchPagesPromise, fetchDescriptionPromise, fetchSubmissionLogsPromise])
        .finally(() => setIsLoading(false));
    }
  }, [open, project]);

  // Reset tab and preview when dialog closes
  useEffect(() => {
    if (!open) {
      setActiveTab("description");
      setPreviewPage(null);
      setIsFullscreen(false);
    }
  }, [open]);

  const togglePageExpanded = (pageId: string) => {
    setExpandedPages(prev => {
      const next = new Set(prev);
      if (next.has(pageId)) {
        next.delete(pageId);
      } else {
        next.add(pageId);
      }
      return next;
    });
  };

  const handleToggleActive = async () => {
    if (!localProject) return;
    setIsSaving(true);
    try {
      const result = await toggleProjectActive(localProject.id);
      if (result.success) {
        setLocalProject(prev => prev ? { ...prev, active: result.active ?? false } : null);
        toast.success(`Project ${result.active ? "geactiveerd" : "gedeactiveerd"}`);
      } else {
        toast.error(result.error);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveCredits = async () => {
    if (!localProject) return;
    setIsSaving(true);
    try {
      const result = await updateProjectCredits(localProject.id, creditsValue);
      if (result.success) {
        setLocalProject(prev => prev ? { ...prev, aiCredits: creditsValue } : null);
        setIsEditingCredits(false);
        toast.success("Credits bijgewerkt");
      } else {
        toast.error(result.error);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleString("nl-NL", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("nl-NL", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Handle page preview
  const handlePreviewPage = async (pageId: string) => {
    setIsLoadingPreview(true);
    try {
      const result = await getPageDataAdmin(pageId);
      if (result.success && result.data) {
        setPreviewPage({
          id: pageId,
          name: result.name || "Pagina",
          data: result.data,
        });
      } else {
        toast.error(result.error || "Kon pagina niet laden");
      }
    } catch (error) {
      toast.error("Fout bij laden van pagina");
    } finally {
      setIsLoadingPreview(false);
    }
  };

  // Handle file removal
  const handleRemoveFile = async (fileUrl: string) => {
    if (!localProject) return;
    
    setRemovingFileUrl(fileUrl);
    try {
      const result = await removeProjectFileAdmin(localProject.id, fileUrl);
      if (result.success && result.files) {
        setFiles(result.files);
        toast.success("Bestand verwijderd");
      } else {
        toast.error(result.error || "Kon bestand niet verwijderen");
      }
    } catch (error) {
      toast.error("Fout bij verwijderen van bestand");
    } finally {
      setRemovingFileUrl(null);
    }
  };

  const totalCreditsUsed = pagesWithLogs.reduce((sum, page) => sum + page.totalCreditsUsed, 0);

  if (!localProject) return null;

  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: "description", label: "Beschrijving / Files", icon: <FileText className="size-4" /> },
    { id: "pages", label: "Pagina's", icon: <Layout className="size-4" /> },
    { id: "logs", label: "AI & Logs", icon: <Sparkles className="size-4" /> },
    { id: "submissions", label: "Indieningen", icon: <ClipboardList className="size-4" /> },
    { id: "support", label: "Support", icon: <MessageCircle className="size-4" /> },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-6xl w-[95vw] h-[90vh] max-h-[90vh] overflow-hidden flex flex-col p-0">
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b">
          <DialogHeader>
            <div className="flex items-center justify-between gap-2">
              <DialogTitle>{localProject.name}</DialogTitle>
              {localProject.submitted && (
                <Badge variant="outline" className="gap-1 border-green-500 text-green-600">
                  <CheckCircle2 className="size-3" />
                  Ingediend
                </Badge>
              )}
            </div>
            <DialogDescription>
              Eigenaar: {localProject.ownerName} ({localProject.ownerEmail})
            </DialogDescription>
          </DialogHeader>

          {/* Project Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
            {/* Status Toggle */}
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">Status:</span>
              <button
                onClick={handleToggleActive}
                disabled={isSaving}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                  localProject.active ? "bg-green-500" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    localProject.active ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
              <span className={`text-sm ${localProject.active ? "text-green-600" : "text-muted-foreground"}`}>
                {localProject.active ? "Actief" : "Inactief"}
              </span>
            </div>

            {/* Credits */}
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-muted-foreground" />
              {isEditingCredits ? (
                <>
                  <Input
                    type="number"
                    value={creditsValue}
                    onChange={(e) => setCreditsValue(parseInt(e.target.value) || 0)}
                    className="w-20 h-8"
                    min={0}
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleSaveCredits}
                    disabled={isSaving}
                    className="h-8 w-8 p-0"
                  >
                    {isSaving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4 text-green-600" />}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setIsEditingCredits(false);
                      setCreditsValue(localProject.aiCredits);
                    }}
                    className="h-8 w-8 p-0"
                  >
                    <X className="size-4 text-red-600" />
                  </Button>
                </>
              ) : (
                <>
                  <span className="text-sm font-medium">{localProject.aiCredits} credits</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setIsEditingCredits(true)}
                    className="h-8 px-2 text-xs"
                  >
                    Wijzigen
                  </Button>
                </>
              )}
            </div>

            {/* Fases beheren */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPhaseDialogOpen(true)}
              className="gap-1.5"
            >
              <ListTodo className="size-4" />
              Fases beheren
            </Button>
          </div>
        </div>

        {/* Main Content with Sidebar */}
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <div className="w-52 border-r bg-muted/30 p-3 flex flex-col gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left",
                  activeTab === tab.id
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto p-6">
            {isLoading ? (
              <div className="flex items-center justify-center h-full">
                <Loader2 className="size-8 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <>
                {/* Description Tab */}
                {activeTab === "description" && (
                  <div className="space-y-6">
                    {/* Description Section */}
                    <div className="space-y-3">
                      <h3 className="text-lg font-semibold">Projectbeschrijving</h3>
                      {description ? (
                        <div className="bg-muted/50 rounded-lg p-4">
                          <p className="text-sm whitespace-pre-wrap">{description}</p>
                        </div>
                      ) : (
                        <div className="bg-muted/50 rounded-lg p-4 text-center">
                          <p className="text-sm text-muted-foreground">
                            Geen beschrijving beschikbaar
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Files Section */}
                    <div className="space-y-3">
                      <h3 className="text-lg font-semibold">
                        Bestanden ({files.length})
                      </h3>
                      {files.length === 0 ? (
                        <div className="bg-muted/50 rounded-lg p-4 text-center">
                          <p className="text-sm text-muted-foreground">
                            Geen bestanden geüpload
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {/* Foto's grid */}
                          {files.some(f => {
                            const ext = f.name.split(".").pop()?.toLowerCase();
                            return ["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext || "");
                          }) && (
                            <div>
                              <p className="text-sm font-medium mb-3">Afbeeldingen</p>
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
                                        <div className="flex items-center gap-2">
                                          <Button
                                            variant="secondary"
                                            size="sm"
                                            asChild
                                            className="h-8"
                                          >
                                            <a
                                              href={file.url}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                            >
                                              <Download className="size-3 mr-1" />
                                              Openen
                                            </a>
                                          </Button>
                                          <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => handleRemoveFile(file.url)}
                                            disabled={removingFileUrl === file.url}
                                            className="h-8"
                                          >
                                            {removingFileUrl === file.url ? (
                                              <Loader2 className="size-3 animate-spin" />
                                            ) : (
                                              <Trash2 className="size-3" />
                                            )}
                                          </Button>
                                        </div>
                                      </div>
                                      <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white p-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <p className="text-xs truncate">{file.name}</p>
                                        <p className="text-xs text-white/70">{formatFileSize(file.size)}</p>
                                      </div>
                                    </div>
                                  ))}
                              </div>
                            </div>
                          )}

                          {/* Andere bestanden lijst */}
                          {files.some(f => {
                            const ext = f.name.split(".").pop()?.toLowerCase();
                            return !["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext || "");
                          }) && (
                            <div>
                              <p className="text-sm font-medium mb-3">Andere bestanden</p>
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
                                          <p className="text-sm font-medium truncate">
                                            {file.name}
                                          </p>
                                          <p className="text-xs text-muted-foreground">
                                            {formatFileSize(file.size)}
                                          </p>
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-1 shrink-0">
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          asChild
                                          className="h-8 w-8 p-0"
                                        >
                                          <a
                                            href={file.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                          >
                                            <Download className="size-4" />
                                          </a>
                                        </Button>
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          onClick={() => handleRemoveFile(file.url)}
                                          disabled={removingFileUrl === file.url}
                                          className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                                        >
                                          {removingFileUrl === file.url ? (
                                            <Loader2 className="size-4 animate-spin" />
                                          ) : (
                                            <Trash2 className="size-4" />
                                          )}
                                        </Button>
                                      </div>
                                    </div>
                                  ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Pages Tab */}
                {activeTab === "pages" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold">
                        Pagina&apos;s ({pagesWithLogs.length})
                      </h3>
                    </div>
                    
                    {pagesWithLogs.length === 0 ? (
                      <div className="bg-muted/50 rounded-lg p-8 text-center">
                        <Layout className="size-12 mx-auto text-muted-foreground mb-3" />
                        <p className="text-sm text-muted-foreground">
                          Nog geen pagina&apos;s aangemaakt
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {pagesWithLogs.map((page) => (
                          <div
                            key={page.id}
                            className="flex items-center justify-between p-4 bg-muted/50 rounded-lg"
                          >
                            <div className="flex items-center gap-3">
                              <FileText className="size-5 text-muted-foreground" />
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">{page.name}</span>
                                  {page.slug === "" && (
                                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-primary/10 text-primary text-xs rounded">
                                      <Home className="size-3" />
                                      Home
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                  /{page.slug || "(home)"}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <p className="text-xs text-muted-foreground">
                                ID: {page.id.slice(0, 8)}...
                              </p>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handlePreviewPage(page.id)}
                                disabled={isLoadingPreview}
                                className="h-8"
                              >
                                {isLoadingPreview ? (
                                  <Loader2 className="size-4 animate-spin" />
                                ) : (
                                  <>
                                    <Eye className="size-4 mr-1.5" />
                                    Bekijk
                                  </>
                                )}
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Logs Tab */}
                {activeTab === "logs" && (
                  <div className="space-y-4">
                    {/* Summary Stats */}
                    <div className="flex items-center gap-4 py-2 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <FileText className="size-4" />
                        {pagesWithLogs.length} pagina&apos;s
                      </span>
                      <span className="flex items-center gap-1">
                        <Coins className="size-4" />
                        {totalCreditsUsed} credits gebruikt
                      </span>
                    </div>

                    {/* Pages with Logs */}
                    {pagesWithLogs.length === 0 ? (
                      <div className="bg-muted/50 rounded-lg p-8 text-center">
                        <Sparkles className="size-12 mx-auto text-muted-foreground mb-3" />
                        <p className="text-sm text-muted-foreground">
                          Nog geen AI prompts gebruikt
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {pagesWithLogs.map((page) => (
                          <div key={page.id} className="border rounded-lg overflow-hidden">
                            {/* Page Header */}
                            <button
                              onClick={() => togglePageExpanded(page.id)}
                              className="w-full px-4 py-3 flex items-center justify-between hover:bg-muted/50 transition-colors"
                            >
                              <div className="flex items-center gap-3">
                                <FileText className="size-4 text-muted-foreground" />
                                <div className="text-left">
                                  <span className="font-medium">{page.name}</span>
                                  <span className="text-xs text-muted-foreground ml-2">/{page.slug}</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="flex items-center gap-1 text-xs font-medium">
                                  <Coins className="size-3" />
                                  {page.totalCreditsUsed}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {page.logs.length} prompts
                                </span>
                                {expandedPages.has(page.id) ? (
                                  <ChevronUp className="size-4 text-muted-foreground" />
                                ) : (
                                  <ChevronDown className="size-4 text-muted-foreground" />
                                )}
                              </div>
                            </button>

                            {/* Expanded Logs */}
                            {expandedPages.has(page.id) && (
                              <div className="border-t bg-muted/30">
                                {page.logs.length === 0 ? (
                                  <div className="px-4 py-3 text-sm text-muted-foreground text-center">
                                    Geen prompts voor deze pagina
                                  </div>
                                ) : (
                                  <div className="divide-y">
                                    {page.logs.map((log) => (
                                      <div key={log.id} className="px-4 py-2">
                                        <p className="text-sm text-foreground line-clamp-2 mb-1">
                                          {log.message}
                                        </p>
                                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                                          <div className="flex items-center gap-3">
                                            <span className="flex items-center gap-1">
                                              <Coins className="size-3" />
                                              {log.creditsUsed} credits
                                            </span>
                                            <span>
                                              {log.inputTokens + log.outputTokens} tokens
                                            </span>
                                            {log.userName && (
                                              <span>door {log.userName}</span>
                                            )}
                                          </div>
                                          <span className="flex items-center gap-1">
                                            <Clock className="size-3" />
                                            {formatTime(log.createdAt)}
                                          </span>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Submissions Tab */}
                {activeTab === "submissions" && (
                  <div className="space-y-4">
                    {/* Summary Stats */}
                    <div className="flex items-center gap-4 py-2 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <ClipboardList className="size-4" />
                        {submissionLogs.length} acties
                      </span>
                      <span className="flex items-center gap-1">
                        <CheckCircle2 className="size-4" />
                        {submissionLogs.filter(l => l.action === "submitted").length} ingediend
                      </span>
                      <span className="flex items-center gap-1">
                        <XCircle className="size-4" />
                        {submissionLogs.filter(l => l.action === "withdrawn").length} ingetrokken
                      </span>
                    </div>

                    {/* Submission Logs Timeline */}
                    {submissionLogs.length === 0 ? (
                      <div className="bg-muted/50 rounded-lg p-8 text-center">
                        <ClipboardList className="size-12 mx-auto text-muted-foreground mb-3" />
                        <p className="text-sm text-muted-foreground">
                          Nog geen indieningen of intrekkingen
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {submissionLogs.map((log) => (
                          <div
                            key={log.id}
                            className="flex items-center justify-between p-4 bg-muted/50 rounded-lg"
                          >
                            <div className="flex items-center gap-3">
                              {log.action === "submitted" ? (
                                <div className="p-2 rounded-full bg-green-500/10">
                                  <CheckCircle2 className="size-4 text-green-600" />
                                </div>
                              ) : (
                                <div className="p-2 rounded-full bg-orange-500/10">
                                  <XCircle className="size-4 text-orange-600" />
                                </div>
                              )}
                              <div>
                                <p className="font-medium">
                                  {log.action === "submitted" ? "Ingediend" : "Ingetrokken"}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  door {log.userName} ({log.userEmail})
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <Badge
                                className={cn(
                                  "gap-1",
                                  log.action === "submitted"
                                    ? "bg-green-500/10 text-green-600 border-green-500/20"
                                    : "bg-orange-500/10 text-orange-600 border-orange-500/20"
                                )}
                              >
                                {log.action === "submitted" ? "Ingediend" : "Ingetrokken"}
                              </Badge>
                              <p className="text-xs text-muted-foreground mt-1">
                                {formatTime(log.createdAt)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Support Tab */}
                {activeTab === "support" && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-semibold">Support chat</h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        Chat met de klant over dit project.
                      </p>
                    </div>
                    <div className="h-[520px] min-h-[400px]">
                      <StreamProvider>
                        <SupportChat
                          projectId={localProject.id}
                          title="Support chat met klant"
                          compact
                        />
                      </StreamProvider>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Preview Overlay */}
        {previewPage && !isFullscreen && (
          <div className="absolute inset-0 bg-background flex flex-col z-10">
            {/* Preview Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b bg-background">
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setPreviewPage(null)}
                  className="h-8"
                >
                  <ArrowLeft className="size-4 mr-1.5" />
                  Terug
                </Button>
                <div className="h-6 w-px bg-border" />
                <h3 className="font-semibold">{previewPage.name}</h3>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsFullscreen(true)}
                  className="h-8"
                >
                  <Maximize2 className="size-4 mr-1.5" />
                  Volledig scherm
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setPreviewPage(null)}
                  className="h-8 w-8 p-0"
                >
                  <X className="size-4" />
                </Button>
              </div>
            </div>
            
            {/* Preview Content */}
            <div className="flex-1 overflow-auto bg-white">
              <Render config={config} data={previewPage.data} />
            </div>
          </div>
        )}
      </DialogContent>

      {/* Fullscreen Preview Portal */}
      {previewPage && isFullscreen && (
        <div className="fixed inset-0 bg-background flex flex-col z-100">
          {/* Fullscreen Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b bg-background shrink-0">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setIsFullscreen(false);
                  setPreviewPage(null);
                }}
                className="h-8"
              >
                <ArrowLeft className="size-4 mr-1.5" />
                Terug naar overzicht
              </Button>
              <div className="h-6 w-px bg-border" />
              <h3 className="font-semibold">{previewPage.name}</h3>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsFullscreen(false)}
                className="h-8"
              >
                <Minimize2 className="size-4 mr-1.5" />
                Terug naar dialog
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setIsFullscreen(false);
                  setPreviewPage(null);
                }}
                className="h-8 w-8 p-0"
              >
                <X className="size-4" />
              </Button>
            </div>
          </div>
          
          {/* Fullscreen Content */}
          <div className="flex-1 overflow-auto bg-white">
            <Render config={config} data={previewPage.data} />
          </div>
        </div>
      )}

      <PhaseManagementDialog
        projectId={localProject?.id ?? ""}
        open={phaseDialogOpen}
        onOpenChange={setPhaseDialogOpen}
      />
    </Dialog>
  );
}
