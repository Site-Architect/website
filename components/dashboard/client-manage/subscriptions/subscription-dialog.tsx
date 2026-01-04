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
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Loader2, Plus, Trash2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getUserProjects } from "@/app/actions/projects";

interface SubscriptionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  onSuccess?: () => void;
}

interface SubscriptionLineItem {
  id: string;
  description: string;
  amount: string;
}

export default function SubscriptionDialog({
  open,
  onOpenChange,
  userId,
  onSuccess,
}: SubscriptionDialogProps) {
  const [lineItems, setLineItems] = useState<SubscriptionLineItem[]>([
    { id: "1", description: "", amount: "" },
  ]);
  const [interval, setInterval] = useState<"month" | "year">("month");
  const [intervalCount, setIntervalCount] = useState("1");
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

  const addLineItem = () => {
    const newId = Date.now().toString();
    setLineItems([...lineItems, { id: newId, description: "", amount: "" }]);
  };

  const removeLineItem = (id: string) => {
    if (lineItems.length > 1) {
      setLineItems(lineItems.filter((item) => item.id !== id));
    }
  };

  const updateLineItem = (id: string, field: "description" | "amount", value: string) => {
    setLineItems(
      lineItems.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const canAddNewItem = () => {
    if (lineItems.length === 0) return true;
    const lastItem = lineItems[lineItems.length - 1];
    return lastItem.description.trim() !== "" && lastItem.amount.trim() !== "";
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

      // For subscriptions, use the first item
      const firstItem = validItems[0];
      const amountNum = parseFloat(firstItem.amount);
      const description = firstItem.description.trim();

      const response = await fetch("/api/invoices/subscription", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
          body: JSON.stringify({
            userId,
            amount: amountNum,
            description,
            currency: "eur",
            interval,
            intervalCount: parseInt(intervalCount) || 1,
            projectId: selectedProjectId && selectedProjectId !== "none" ? selectedProjectId : undefined,
            sendEmail,
          }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create subscription");
      }

      // Subscription checkout session is created and email is sent to customer
      // Show success message to admin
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
    setInterval("month");
    setIntervalCount("1");
    setSelectedProjectId("none");
    setSendEmail(true);
    setError(null);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px] max-h-[95vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Nieuw Abonnement Aanmaken</DialogTitle>
          <DialogDescription>
            Maak een nieuw abonnement aan voor deze gebruiker. De klant ontvangt een email om een betaalmethode toe te voegen.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 space-y-4">
          <FieldGroup>
            <Field>
              <div className="flex items-center justify-between mb-2">
                <FieldLabel>Abonnement Items ({lineItems.length})</FieldLabel>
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
              <FieldDescription>
                Voeg items toe voor dit abonnement. Alleen het eerste item wordt gebruikt voor het abonnement.
              </FieldDescription>
              <div className="max-h-[250px] overflow-y-auto pr-2 space-y-2">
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
                            placeholder="Beschrijving"
                            value={item.description}
                            onChange={(e) =>
                              updateLineItem(item.id, "description", e.target.value)
                            }
                            className="h-8 text-sm"
                          />
                        </div>
                        <div>
                          <Input
                            id={`amount-${item.id}`}
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder="0.00"
                            value={item.amount}
                            onChange={(e) =>
                              updateLineItem(item.id, "amount", e.target.value)
                            }
                            className="h-8 text-sm"
                          />
                        </div>
                      </div>
                      {lineItems.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeLineItem(item.id)}
                          className="mt-1"
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Field>
          </FieldGroup>

          <FieldGroup>
            <div className="grid grid-cols-2 gap-4">
              <Field>
                <FieldLabel>Interval</FieldLabel>
                <Select
                  value={interval}
                  onValueChange={(value) => setInterval(value as "month" | "year")}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="month">Maandelijks</SelectItem>
                    <SelectItem value="year">Jaarlijks</SelectItem>
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel>Interval Aantal</FieldLabel>
                <Input
                  type="number"
                  min="1"
                  value={intervalCount}
                  onChange={(e) => setIntervalCount(e.target.value)}
                  placeholder="1"
                />
                <FieldDescription>
                  Aantal {interval === "month" ? "maanden" : "jaren"} tussen elke betaling
                </FieldDescription>
              </Field>
            </div>
          </FieldGroup>

          <FieldGroup>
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
                Koppel dit abonnement aan een project (optioneel)
              </FieldDescription>
            </Field>

            <Field>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="sendEmail"
                  checked={sendEmail}
                  onChange={(e) => setSendEmail(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300"
                />
                <Label htmlFor="sendEmail" className="text-sm font-normal cursor-pointer">
                  Stuur email naar klant met checkout link
                </Label>
              </div>
            </Field>
          </FieldGroup>

          {error && (
            <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-4 border-t">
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
              Abonnement Aanmaken
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

