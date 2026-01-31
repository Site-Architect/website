"use client";

import * as React from "react";
import { useTransition } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  CheckCircle2,
  GripVertical,
  Loader2,
  Pencil,
  RotateCcw,
  Trash2,
} from "lucide-react";

import {
  getProjectPhases,
  createPhasesBulk,
  updatePhase,
  deletePhase,
  reorderPhases,
  toggleCompletion,
} from "@/app/actions/project-phases";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { RichText } from "@/components/ui/rich-text";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type PhaseRow = {
  id: string;
  projectId: string;
  name: string;
  description: string | null;
  progress: number;
  status: "active" | "completed";
  order: number;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

interface PhaseManagementDialogProps {
  projectId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function SortablePhaseItem({
  phase,
  isActiveTab,
  onToggleComplete,
  onDelete,
  onSaveEdit,
  isPending,
}: {
  phase: PhaseRow;
  isActiveTab: boolean;
  onToggleComplete: (phaseId: string) => void;
  onDelete: (phase: PhaseRow) => void;
  onSaveEdit: (phaseId: string, data: { name: string; description: string | null; progress: number }) => void;
  isPending: boolean;
}) {
  const [editing, setEditing] = React.useState(false);
  const [editName, setEditName] = React.useState(phase.name);
  const [editDescription, setEditDescription] = React.useState(phase.description ?? "");
  const [editProgress, setEditProgress] = React.useState(phase.progress);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: phase.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  React.useEffect(() => {
    setEditName(phase.name);
    setEditDescription(phase.description ?? "");
    setEditProgress(phase.progress);
  }, [phase.id, phase.name, phase.description, phase.progress]);

  const handleSave = () => {
    if (editName.trim()) {
      onSaveEdit(phase.id, {
        name: editName.trim(),
        description: editDescription.trim() || null,
        progress: Math.min(100, Math.max(0, editProgress)),
      });
      setEditing(false);
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex items-start gap-2 rounded-lg border bg-card p-3 transition-shadow",
        isDragging && "opacity-50 shadow-lg"
      )}
    >
      <button
        type="button"
        className="mt-1.5 touch-none cursor-grab rounded p-1 text-muted-foreground hover:bg-muted active:cursor-grabbing"
        {...attributes}
        {...listeners}
        aria-label="Sleep om te herschikken"
      >
        <GripVertical className="size-4" />
      </button>

      <div className="min-w-0 flex-1 space-y-2">
        {editing && isActiveTab ? (
          <>
            <Input
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              placeholder="Fasenaam"
              className="font-medium"
            />
            <RichTextEditor
              value={editDescription}
              onChange={setEditDescription}
              placeholder="Beschrijf deze fase..."
              className="min-h-[100px]"
            />
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Voortgang:</span>
              <Input
                type="number"
                min={0}
                max={100}
                value={editProgress}
                onChange={(e) => setEditProgress(Number(e.target.value) || 0)}
                className="w-20"
              />
              <span className="text-sm text-muted-foreground">%</span>
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={handleSave} disabled={isPending}>
                {isPending ? <Loader2 className="size-4 animate-spin" /> : "Opslaan"}
              </Button>
              <Button size="sm" variant="outline" onClick={() => setEditing(false)}>
                Annuleren
              </Button>
            </div>
          </>
        ) : (
          <>
            <p className="font-medium">{phase.name}</p>
            {phase.description && (
              <RichText
                html={phase.description}
                className="text-muted-foreground text-sm [&_a]:text-primary [&_a]:underline"
              />
            )}
            {isActiveTab ? (
              <>
                <Progress value={phase.progress} className="h-2 w-full max-w-[200px]" />
                <p className="text-sm text-muted-foreground">{phase.progress}%</p>
              </>
            ) : (
              <>
                <p className="text-sm text-muted-foreground">100%</p>
                <p className="text-xs text-muted-foreground">
                  Voltooid op{" "}
                  {(() => {
                    const d = new Date(phase.completedAt ?? phase.updatedAt);
                    return `${d.toLocaleDateString("nl-NL", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })} om ${d.toLocaleTimeString("nl-NL", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}`;
                  })()}
                </p>
              </>
            )}
          </>
        )}
      </div>

      {!editing && (
        <div className="flex shrink-0 items-center gap-1">
          {isActiveTab ? (
            <>
              <Button
                size="sm"
                variant="ghost"
                className="h-8 w-8 p-0"
                onClick={() => onToggleComplete(phase.id)}
                disabled={isPending}
                title="Voltooien"
              >
                <CheckCircle2 className="size-4 text-green-600" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-8 w-8 p-0"
                onClick={() => setEditing(true)}
                disabled={isPending}
                title="Bewerken"
              >
                <Pencil className="size-4" />
              </Button>
            </>
          ) : (
            <Button
              size="sm"
              variant="ghost"
              className="h-8 w-8 p-0"
              onClick={() => onToggleComplete(phase.id)}
              disabled={isPending}
              title="Reactiveren"
            >
              <RotateCcw className="size-4" />
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            className="h-8 w-8 p-0 text-destructive hover:text-destructive"
            onClick={() => onDelete(phase)}
            disabled={isPending}
            title="Verwijderen"
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      )}
    </div>
  );
}

export default function PhaseManagementDialog({
  projectId,
  open,
  onOpenChange,
}: PhaseManagementDialogProps) {
  const [phases, setPhases] = React.useState<PhaseRow[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [bulkNames, setBulkNames] = React.useState("");
  const [phaseToDelete, setPhaseToDelete] = React.useState<PhaseRow | null>(null);
  const [isPending, startTransition] = useTransition();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const fetchPhases = React.useCallback(() => {
    if (!projectId) return;
    setIsLoading(true);
    setError(null);
    getProjectPhases(projectId)
      .then((result) => {
        if (result.success && result.phases) {
          setPhases(result.phases as PhaseRow[]);
        } else {
          setError(result.error ?? "Kon fases niet ophalen");
        }
      })
      .finally(() => setIsLoading(false));
  }, [projectId]);

  React.useEffect(() => {
    if (open && projectId) {
      fetchPhases();
    }
  }, [open, projectId, fetchPhases]);

  const activePhases = React.useMemo(
    () => [...phases].filter((p) => p.status === "active").sort((a, b) => a.order - b.order),
    [phases]
  );
  const completedPhases = React.useMemo(
    () =>
      [...phases]
        .filter((p) => p.status === "completed")
        .sort(
          (a, b) =>
            new Date(b.completedAt ?? b.updatedAt).getTime() -
            new Date(a.completedAt ?? a.updatedAt).getTime()
        ),
    [phases]
  );

  const handleBulkAdd = () => {
    const names = bulkNames
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    if (names.length === 0) {
      toast.error("Voer minstens één fasenaam in (één per regel)");
      return;
    }
    startTransition(async () => {
      const result = await createPhasesBulk(projectId, names);
      if (result.success) {
        setBulkNames("");
        fetchPhases();
        toast.success(`${names.length} fase(s) toegevoegd`);
      } else {
        toast.error(result.error);
      }
    });
  };

  const handleSaveEdit = (phaseId: string, data: { name: string; description: string | null; progress: number }) => {
    startTransition(async () => {
      const result = await updatePhase(phaseId, data);
      if (result.success) {
        fetchPhases();
        toast.success("Fase bijgewerkt");
      } else {
        toast.error(result.error);
      }
    });
  };

  const handleToggleComplete = (phaseId: string) => {
    startTransition(async () => {
      const result = await toggleCompletion(phaseId);
      if (result.success) {
        fetchPhases();
        toast.success("Status bijgewerkt");
      } else {
        toast.error(result.error);
      }
    });
  };

  const handleConfirmDelete = () => {
    if (!phaseToDelete) return;
    const id = phaseToDelete.id;
    setPhaseToDelete(null);
    startTransition(async () => {
      const result = await deletePhase(id);
      if (result.success) {
        fetchPhases();
        toast.success("Fase verwijderd");
      } else {
        toast.error(result.error);
      }
    });
  };

  const buildFullOrderedIds = (reorderedInTab: PhaseRow[], otherTab: PhaseRow[]) => {
    const reorderedIds = reorderedInTab.map((p) => p.id);
    const otherIds = otherTab.map((p) => p.id);
    return [...reorderedIds, ...otherIds];
  };

  const handleDragEndActive = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = activePhases.findIndex((p) => p.id === active.id);
    const newIndex = activePhases.findIndex((p) => p.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    const reordered = arrayMove(activePhases, oldIndex, newIndex);
    const orderedIds = buildFullOrderedIds(reordered, completedPhases);
    startTransition(async () => {
      const result = await reorderPhases(projectId, orderedIds);
      if (result.success) {
        fetchPhases();
        toast.success("Volgorde bijgewerkt");
      } else {
        toast.error(result.error);
      }
    });
  };

  const handleDragEndCompleted = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = completedPhases.findIndex((p) => p.id === active.id);
    const newIndex = completedPhases.findIndex((p) => p.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    const reordered = arrayMove(completedPhases, oldIndex, newIndex);
    const orderedIds = buildFullOrderedIds(activePhases, reordered);
    startTransition(async () => {
      const result = await reorderPhases(projectId, orderedIds);
      if (result.success) {
        fetchPhases();
        toast.success("Volgorde bijgewerkt");
      } else {
        toast.error(result.error);
      }
    });
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Fases beheren</DialogTitle>
          </DialogHeader>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="size-8 animate-spin text-muted-foreground" />
            </div>
          ) : error ? (
            <p className="text-destructive py-4">{error}</p>
          ) : (
            <Tabs defaultValue="active" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="active">Actief ({activePhases.length})</TabsTrigger>
                <TabsTrigger value="completed">Voltooid ({completedPhases.length})</TabsTrigger>
              </TabsList>

              <TabsContent value="active" className="mt-4 space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Fases in bulk toevoegen</label>
                  <Textarea
                    placeholder="Één fasenaam per regel"
                    value={bulkNames}
                    onChange={(e) => setBulkNames(e.target.value)}
                    className="min-h-[80px]"
                  />
                  <Button onClick={handleBulkAdd} disabled={isPending}>
                    {isPending ? <Loader2 className="size-4 animate-spin" /> : "Toevoegen"}
                  </Button>
                </div>

                <div className="space-y-2">
                  <span className="text-sm font-medium">Actieve fases</span>
                  {activePhases.length === 0 ? (
                    <p className="text-muted-foreground text-sm">Geen actieve fases. Voeg er hierboven toe.</p>
                  ) : (
                    <DndContext
                      sensors={sensors}
                      collisionDetection={closestCenter}
                      onDragEnd={handleDragEndActive}
                    >
                      <SortableContext
                        items={activePhases.map((p) => p.id)}
                        strategy={verticalListSortingStrategy}
                      >
                        <div className="space-y-2">
                          {activePhases.map((phase) => (
                            <SortablePhaseItem
                              key={phase.id}
                              phase={phase}
                              isActiveTab
                              onToggleComplete={handleToggleComplete}
                              onDelete={setPhaseToDelete}
                              onSaveEdit={handleSaveEdit}
                              isPending={isPending}
                            />
                          ))}
                        </div>
                      </SortableContext>
                    </DndContext>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="completed" className="mt-4 space-y-4">
                <div className="space-y-2">
                  <span className="text-sm font-medium">Voltooide fases</span>
                  {completedPhases.length === 0 ? (
                    <p className="text-muted-foreground text-sm">Nog geen voltooide fases.</p>
                  ) : (
                    <DndContext
                      sensors={sensors}
                      collisionDetection={closestCenter}
                      onDragEnd={handleDragEndCompleted}
                    >
                      <SortableContext
                        items={completedPhases.map((p) => p.id)}
                        strategy={verticalListSortingStrategy}
                      >
                        <div className="space-y-2">
                          {completedPhases.map((phase) => (
                            <SortablePhaseItem
                              key={phase.id}
                              phase={phase}
                              isActiveTab={false}
                              onToggleComplete={handleToggleComplete}
                              onDelete={setPhaseToDelete}
                              onSaveEdit={handleSaveEdit}
                              isPending={isPending}
                            />
                          ))}
                        </div>
                      </SortableContext>
                    </DndContext>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!phaseToDelete} onOpenChange={(o) => !o && setPhaseToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Fase verwijderen</AlertDialogTitle>
            <AlertDialogDescription>
              Weet je zeker dat je de fase &quot;{phaseToDelete?.name}&quot; wilt verwijderen? Dit kan niet ongedaan
              worden gemaakt.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuleren</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Verwijderen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
