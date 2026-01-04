"use client";

import { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { ExternalLink, Receipt, Link2 } from "lucide-react";
import { getUserProjects } from "@/app/actions/projects";
import { assignProjectToInvoice } from "@/app/actions/invoices";

export interface Invoice {
  id: string;
  number: string | null;
  status: string;
  amount: number;
  amountPaid: number;
  currency: string;
  created: number;
  dueDate: number | null;
  hostedInvoiceUrl: string | null;
  invoicePdf: string | null;
  description: string | null;
  subscription: string | null;
  customer: string;
  metadata?: Record<string, string>;
  projectId?: string | null;
  projectName?: string | null;
}

interface InvoiceListProps {
  invoices: Invoice[];
  isLoading?: boolean;
  userId: string;
}

export default function InvoiceList({
  invoices,
  isLoading = false,
  userId,
}: InvoiceListProps) {
  const [projectAssignDialogOpen, setProjectAssignDialogOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [projects, setProjects] = useState<Array<{ id: string; name: string }>>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [isAssigning, setIsAssigning] = useState(false);

  // Load projects when dialog opens
  useEffect(() => {
    if (projectAssignDialogOpen && userId) {
      loadProjects();
    }
  }, [projectAssignDialogOpen, userId]);

  const loadProjects = async () => {
    try {
      const result = await getUserProjects(userId);
      if (result.success && result.projects) {
        setProjects(result.projects);
      }
    } catch (error) {
      console.error("Failed to load projects:", error);
    }
  };

  const handleAssignProject = async () => {
    if (!selectedInvoice) return;

    setIsAssigning(true);
    try {
      const result = await assignProjectToInvoice(
        selectedInvoice.id,
        selectedProjectId && selectedProjectId !== "none" ? selectedProjectId : null
      );
      if (result.success) {
        // Reload page or update invoice
        window.location.reload();
      } else {
        alert(result.error || "Failed to assign project");
      }
    } catch (error) {
      console.error("Failed to assign project:", error);
      alert("Failed to assign project");
    } finally {
      setIsAssigning(false);
      setProjectAssignDialogOpen(false);
    }
  };

  const openAssignDialog = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setSelectedProjectId(invoice.projectId || "none");
    setProjectAssignDialogOpen(true);
  };
  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "paid":
        return "default";
      case "open":
        return "secondary";
      case "void":
      case "uncollectible":
        return "outline";
      case "draft":
        return "outline";
      default:
        return "outline";
    }
  };

  const getStatusBadgeClassName = (status: string) => {
    if (status === "paid") {
      return "bg-green-500/10 text-green-700 border-green-500/20 dark:bg-green-500/20 dark:text-green-400";
    }
    if (status === "open") {
      return "bg-yellow-500/10 text-yellow-700 border-yellow-500/20 dark:bg-yellow-500/20 dark:text-yellow-400";
    }
    return "";
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "paid":
        return "Betaald";
      case "open":
        return "Open";
      case "void":
        return "Geannuleerd";
      case "uncollectible":
        return "Oninbaar";
      case "draft":
        return "Concept";
      default:
        return status;
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString("nl-NL", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatAmount = (amount: number, currency: string) => {
    return new Intl.NumberFormat("nl-NL", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(amount / 100);
  };

  if (isLoading) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>Facturen laden...</p>
      </div>
    );
  }

  if (invoices.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <Receipt className="size-16 mx-auto mb-4 opacity-50" />
        <h3 className="text-lg font-semibold mb-2">Geen facturen</h3>
        <p>Er zijn nog geen facturen voor deze gebruiker.</p>
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Factuurnummer</TableHead>
            <TableHead>Bedrag</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Datum</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Project</TableHead>
            <TableHead className="text-right">Acties</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((invoice) => (
            <TableRow key={invoice.id}>
              <TableCell className="font-mono text-sm">
                {invoice.number || invoice.id.slice(0, 12)}
              </TableCell>
              <TableCell className="font-medium">
                {formatAmount(invoice.amount, invoice.currency)}
              </TableCell>
              <TableCell>
                <Badge
                  variant={getStatusBadgeVariant(invoice.status)}
                  className={getStatusBadgeClassName(invoice.status)}
                >
                  {getStatusLabel(invoice.status)}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex flex-col">
                  <span>{formatDate(invoice.created)}</span>
                  {invoice.dueDate && (
                    <span className="text-xs text-muted-foreground">
                      Vervaldatum: {formatDate(invoice.dueDate)}
                    </span>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="outline">
                  {invoice.subscription ? "Abonnement" : "Eenmalig"}
                </Badge>
              </TableCell>
              <TableCell>
                {invoice.projectName ? (
                  <span className="text-sm">{invoice.projectName}</span>
                ) : (
                  <span className="text-sm text-muted-foreground">Geen project</span>
                )}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openAssignDialog(invoice)}
                    title="Project toewijzen"
                  >
                    <Link2 className="size-4" />
                  </Button>
                  {invoice.status === "open" && invoice.hostedInvoiceUrl && (
                    <Button
                      variant="outline"
                      size="sm"
                      asChild
                    >
                      <a
                        href={invoice.hostedInvoiceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Betaal
                      </a>
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    asChild
                  >
                    <a
                      href={`https://dashboard.stripe.com/invoices/${invoice.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="size-4" />
                    </a>
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={projectAssignDialogOpen} onOpenChange={setProjectAssignDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Project Toewijzen</DialogTitle>
            <DialogDescription>
              Wijs een project toe aan deze factuur
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field>
              <FieldLabel>Project</FieldLabel>
              <Select
                value={selectedProjectId}
                onValueChange={setSelectedProjectId}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Selecteer een project" />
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
                Kies een project om aan deze factuur te koppelen
              </FieldDescription>
            </Field>
          </FieldGroup>
          <div className="flex justify-end gap-2 pt-4">
            <Button
              variant="outline"
              onClick={() => setProjectAssignDialogOpen(false)}
              disabled={isAssigning}
            >
              Annuleren
            </Button>
            <Button onClick={handleAssignProject} disabled={isAssigning}>
              {isAssigning ? "Toewijzen..." : "Toewijzen"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

