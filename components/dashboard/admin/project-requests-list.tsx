"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { 
  IconLoader2, 
  IconCheck, 
  IconX, 
  IconFile, 
  IconCalendar,
  IconUser
} from "@tabler/icons-react";
import { toast } from "sonner";
import { approveProject, rejectProject, type ProjectRequest } from "@/app/actions/project-requests";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import { logger } from "@/lib/logger";

interface ProjectRequestsListProps {
  initialRequests: ProjectRequest[];
}

export default function ProjectRequestsList({ initialRequests }: ProjectRequestsListProps) {
  const [requests, setRequests] = useState<ProjectRequest[]>(initialRequests);
  const [loading, setLoading] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState<Record<string, string>>({});
  const [rejectDialogOpen, setRejectDialogOpen] = useState<Record<string, boolean>>({});

  const handleApprove = async (projectId: string) => {
    setProcessingId(projectId);
    try {
      const result = await approveProject(projectId);
      if (result.success) {
        toast.success(result.message || "Project goedgekeurd");
        setRequests(prev => prev.filter(r => r.id !== projectId));
      } else {
        toast.error(result.error || "Fout bij goedkeuren");
      }
    } catch (error) {
      toast.error("Er is een fout opgetreden");
      logger.error("Error approving project", error, { projectId });
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (projectId: string) => {
    setProcessingId(projectId);
    try {
      const reason = rejectReason[projectId] || "";
      const result = await rejectProject(projectId, reason);
      if (result.success) {
        toast.success(result.message || "Project afgewezen");
        setRequests(prev => prev.filter(r => r.id !== projectId));
        setRejectDialogOpen(prev => ({ ...prev, [projectId]: false }));
        setRejectReason(prev => ({ ...prev, [projectId]: "" }));
      } else {
        toast.error(result.error || "Fout bij afwijzen");
      }
    } catch (error) {
      toast.error("Er is een fout opgetreden");
      logger.error("Error rejecting project", error, { projectId });
    } finally {
      setProcessingId(null);
    }
  };

  function formatDate(date: Date | undefined): string {
    if (!date) return "Onbekend";
    return new Date(date).toLocaleDateString("nl-NL", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  if (requests.length === 0) {
    return (
      <div className="rounded-md border p-8 text-center text-muted-foreground">
        <p>Geen project aanvragen gevonden.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {requests.map((request) => (
        <div
          key={request.id}
          className="rounded-lg border bg-card p-6 space-y-4"
        >
          <div className="flex items-start justify-between">
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold">{request.name}</h3>
                <span className="px-2 py-1 text-xs bg-primary/10 text-primary rounded-full">
                  Ingediend
                </span>
              </div>
              
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <IconUser className="size-4" />
                  <span>{request.ownerName}</span>
                </div>
                <div className="flex items-center gap-1">
                  <IconCalendar className="size-4" />
                  <span>Ingediend: {formatDate(request.lastSubmissionDate)}</span>
                </div>
                {request.filesCount > 0 && (
                  <div className="flex items-center gap-1">
                    <IconFile className="size-4" />
                    <span>{request.filesCount} bestand(en)</span>
                  </div>
                )}
              </div>

              {request.description && (
                <div className="mt-3 p-3 bg-muted rounded-md">
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {request.description}
                  </p>
                </div>
              )}
            </div>

            <div className="flex gap-2 ml-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(`/klant-portaal/project/${request.id}`, "_blank")}
              >
                Bekijken
              </Button>

              <AlertDialog
                open={rejectDialogOpen[request.id] || false}
                onOpenChange={(open) =>
                  setRejectDialogOpen(prev => ({ ...prev, [request.id]: open }))
                }
              >
                <AlertDialogTrigger asChild>
                  <Button
                    variant="destructive"
                    size="sm"
                    disabled={processingId === request.id}
                  >
                    {processingId === request.id ? (
                      <IconLoader2 className="size-4 animate-spin" />
                    ) : (
                      <IconX className="size-4" />
                    )}
                    Afwijzen
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Project afwijzen</AlertDialogTitle>
                    <AlertDialogDescription>
                      Weet je zeker dat je dit project wilt afwijzen? Je kunt een reden opgeven (optioneel).
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <div className="space-y-4 py-4">
                    <Textarea
                      placeholder="Reden voor afwijzing (optioneel)..."
                      value={rejectReason[request.id] || ""}
                      onChange={(e) =>
                        setRejectReason(prev => ({ ...prev, [request.id]: e.target.value }))
                      }
                      rows={3}
                    />
                  </div>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Annuleren</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => handleReject(request.id)}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      Afwijzen
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>

              <Button
                variant="default"
                size="sm"
                onClick={() => handleApprove(request.id)}
                disabled={processingId === request.id}
              >
                {processingId === request.id ? (
                  <IconLoader2 className="size-4 animate-spin" />
                ) : (
                  <IconCheck className="size-4" />
                )}
                Goedkeuren
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}


