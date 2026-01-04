"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { getUserProjects } from "@/app/actions/projects";

interface InvoiceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  onSuccess?: () => void;
}

interface InvoiceLineItem {
  id: string;
  description: string;
  amount: string;
}

export default function InvoiceDialog({
  open,
  onOpenChange,
  userId,
  onSuccess,
}: InvoiceDialogProps) {
  // Only support one-time invoices now
  const invoiceType = "one-time" as const;
  const [lineItems, setLineItems] = useState<InvoiceLineItem[]>([
    { id: "1", description: "", amount: "" },
  ]);
  const [invoiceDescription, setInvoiceDescription] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState<string>("none");
  const [projects, setProjects] = useState<Array<{ id: string; name: string }>>([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [sendEmail, setSendEmail] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load projects when dialog opens
  useEffect(() => {
    if (open && userId) {
      loadProjects();
    }
  }, [open, userId]);

  const loadProjects = async () => {
    setProjectsLoading(true);
    try {
      const result = await getUserProjects(userId);
      if (result.success && result.projects) {
        setProjects(result.projects);
      }
    } catch (error) {
      console.error("Failed to load projects:", error);
    } finally {
      setProjectsLoading(false);
    }
  };

  const canAddNewItem = () => {
    // Check if the last item is fully filled
    const lastItem = lineItems[lineItems.length - 1];
    return lastItem.description.trim() !== "" && lastItem.amount.trim() !== "";
  };

  const addLineItem = () => {
    if (!canAddNewItem()) {
      setError("Vul eerst het huidige item volledig in voordat je een nieuw item toevoegt");
      return;
    }
    setError(null);
    setLineItems([
      ...lineItems,
      { id: Date.now().toString(), description: "", amount: "" },
    ]);
  };

  const removeLineItem = (id: string) => {
    if (lineItems.length > 1) {
      setLineItems(lineItems.filter((item) => item.id !== id));
    }
  };

  const updateLineItem = (id: string, field: "description" | "amount", value: string) => {
    setLineItems(
      lineItems.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      // Validate line items
      const validItems = lineItems.filter(
        (item) => item.description.trim() && item.amount.trim()
      );

      if (validItems.length === 0) {
        throw new Error("Voeg minimaal één item toe met beschrijving en bedrag");
      }

      // Validate amounts
      for (const item of validItems) {
        const amountNum = parseFloat(item.amount);
        if (isNaN(amountNum) || amountNum <= 0) {
          throw new Error(`Ongeldig bedrag voor item: ${item.description || "Onbenoemd item"}`);
        }
      }

      // Prepare items array
      const items = validItems.map((item) => ({
        description: item.description.trim(),
        amount: parseFloat(item.amount),
      }));

      const response = await fetch("/api/invoices", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId,
          items,
          invoiceDescription: invoiceDescription.trim() || undefined,
          projectId: selectedProjectId && selectedProjectId !== "none" ? selectedProjectId : undefined,
          sendEmail,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create invoice");
      }

      onSuccess?.();
      onOpenChange(false);
      resetForm();
    } catch (err: any) {
      setError(err.message || "Er is een fout opgetreden");
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setLineItems([{ id: "1", description: "", amount: "" }]);
    setInvoiceDescription("");
    setSelectedProjectId("none");
    setSendEmail(true);
    setError(null);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px] max-h-[95vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Nieuwe Factuur Aanmaken</DialogTitle>
          <DialogDescription>
            Maak een eenmalige factuur aan voor deze gebruiker.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 space-y-4">
          <div className="space-y-4">
              <FieldGroup>
                <Field>
                  <div className="flex items-center justify-between mb-2">
                    <FieldLabel>Factuur Items ({lineItems.length})</FieldLabel>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addLineItem}
                      disabled={!canAddNewItem()}
                      className="gap-2"
                    >
                      <Plus className="h-4 w-4" />
                      Item Toevoegen
                    </Button>
                  </div>
                  <div className="max-h-[300px] overflow-y-auto pr-2 space-y-2">
                    {lineItems.map((item, index) => (
                      <div
                        key={item.id}
                        className="p-3 border rounded-md bg-background hover:bg-accent/50 transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex-1 min-w-0 space-y-2">
                            <div>
                              <Input
                                id={`desc-${item.id}`}
                                value={item.description}
                                onChange={(e) => {
                                  updateLineItem(item.id, "description", e.target.value);
                                  setError(null);
                                }}
                                placeholder="Item beschrijving..."
                                className="h-9 text-sm"
                                required
                              />
                            </div>
                            <div className="flex items-center gap-2">
                              <Input
                                id={`amount-${item.id}`}
                                type="number"
                                step="0.01"
                                min="0.01"
                                value={item.amount}
                                onChange={(e) => {
                                  updateLineItem(item.id, "amount", e.target.value);
                                  setError(null);
                                }}
                                placeholder="0.00"
                                className="h-9 text-sm w-32"
                                required
                              />
                              <span className="text-sm text-muted-foreground">EUR</span>
                              {lineItems.length > 1 && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => removeLineItem(item.id)}
                                  className="text-destructive hover:text-destructive h-9 w-9 p-0 ml-auto"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  {!canAddNewItem() && lineItems.length > 0 && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Vul het huidige item volledig in om een nieuw item toe te voegen
                    </p>
                  )}
                </Field>

                <Field>
                  <FieldLabel>Factuur Beschrijving (optioneel)</FieldLabel>
                  <Textarea
                    value={invoiceDescription}
                    onChange={(e) => setInvoiceDescription(e.target.value)}
                    placeholder="Algemene beschrijving voor de factuur..."
                    rows={3}
                    className="text-sm"
                  />
                  <FieldDescription>
                    Optionele algemene beschrijving die op de factuur wordt getoond
                  </FieldDescription>
                </Field>

                <Field>
                  <FieldLabel>Project (optioneel)</FieldLabel>
                  <Select
                    value={selectedProjectId}
                    onValueChange={setSelectedProjectId}
                    disabled={projectsLoading}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={projectsLoading ? "Projecten laden..." : "Selecteer een project"} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Geen project</SelectItem>
                      {projects.map((project) => (
                        <SelectItem key={project.id} value={project.id}>
                          {project.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldDescription>
                    Koppel deze factuur aan een project (optioneel)
                  </FieldDescription>
                </Field>
              </FieldGroup>
          </div>

          <div className="flex items-center gap-2 pt-2 border-t">
            <input
              type="checkbox"
              id="sendEmail"
              checked={sendEmail}
              onChange={(e) => setSendEmail(e.target.checked)}
              className="w-4 h-4"
            />
            <Label htmlFor="sendEmail">Verstuur email notificatie naar klant</Label>
          </div>

          {error && (
            <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false);
                resetForm();
              }}
              disabled={isLoading}
            >
              Annuleren
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Factuur Aanmaken
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

