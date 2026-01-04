"use client";

import React, { useState, useEffect } from "react";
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
import { ExternalLink, CreditCard, ChevronDown, ChevronUp, Calendar, Link2 } from "lucide-react";
import { getUserProjects } from "@/app/actions/projects";
import { assignProjectToSubscription } from "@/app/actions/subscriptions";

export interface Subscription {
  id: string;
  status: string;
  currentPeriodStart: number;
  currentPeriodEnd: number;
  cancelAtPeriodEnd: boolean;
  canceledAt: number | null;
  created: number;
  currency: string;
  items: Array<{
    id: string;
    priceId: string;
    amount: number;
    currency: string;
    interval: string | null;
    intervalCount: number | null;
    productName: string;
    description: string;
  }>;
  paymentMethod: {
    id: string;
    type: string;
    card: {
      brand: string;
      last4: string;
      expMonth: number;
      expYear: number;
    };
  } | null;
  invoices: Array<{
    id: string;
    number: string | null;
    status: string;
    amount: number;
    amountPaid: number;
    currency: string;
    created: number;
    paidAt: number | null;
    hostedInvoiceUrl: string | null;
  }>;
  metadata: Record<string, string>;
  projectId?: string | null;
  projectName?: string | null;
  customer: string;
}

interface SubscriptionListProps {
  subscriptions: Subscription[];
  isLoading?: boolean;
  userId: string;
}

export default function SubscriptionList({
  subscriptions,
  isLoading = false,
  userId,
}: SubscriptionListProps) {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [projectAssignDialogOpen, setProjectAssignDialogOpen] = useState(false);
  const [selectedSubscription, setSelectedSubscription] = useState<Subscription | null>(null);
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
    if (!selectedSubscription) return;

    setIsAssigning(true);
    try {
      const result = await assignProjectToSubscription(
        selectedSubscription.id,
        selectedProjectId && selectedProjectId !== "none" ? selectedProjectId : null
      );
      if (result.success) {
        // Reload page or update subscription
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

  const openAssignDialog = (subscription: Subscription) => {
    setSelectedSubscription(subscription);
    setSelectedProjectId(subscription.projectId || "none");
    setProjectAssignDialogOpen(true);
  };
  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "active":
        return "default";
      case "trialing":
        return "secondary";
      case "past_due":
        return "destructive";
      case "canceled":
      case "unpaid":
      case "incomplete":
      case "incomplete_expired":
        return "outline";
      default:
        return "outline";
    }
  };

  const getStatusBadgeClassName = (status: string) => {
    if (status === "active") {
      return "bg-green-500/10 text-green-700 border-green-500/20 dark:bg-green-500/20 dark:text-green-400";
    }
    if (status === "trialing") {
      return "bg-blue-500/10 text-blue-700 border-blue-500/20 dark:bg-blue-500/20 dark:text-blue-400";
    }
    if (status === "past_due") {
      return "bg-red-500/10 text-red-700 border-red-500/20 dark:bg-red-500/20 dark:text-red-400";
    }
    if (status === "incomplete" || status === "incomplete_expired") {
      return "bg-gray-500/10 text-gray-700 border-gray-500/20 dark:bg-gray-500/20 dark:text-gray-400";
    }
    return "";
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "active":
        return "Actief";
      case "trialing":
        return "Proefperiode";
      case "past_due":
        return "Achterstallig";
      case "canceled":
        return "Geannuleerd";
      case "unpaid":
        return "Onbetaald";
      case "incomplete":
        return "Onvolledig";
      case "incomplete_expired":
        return "Verlopen";
      default:
        return status;
    }
  };

  const formatDate = (timestamp: number | null | undefined) => {
    if (!timestamp || timestamp === 0) return "Onbekend";
    
    // Stripe timestamps are in seconds (Unix timestamp)
    // Check if it's already in milliseconds (timestamp > year 2000 in milliseconds)
    let date: Date;
    if (timestamp > 946684800000) {
      // Already in milliseconds (after year 2000)
      date = new Date(timestamp);
    } else {
      // In seconds, convert to milliseconds
      date = new Date(timestamp * 1000);
    }
    
    if (isNaN(date.getTime())) {
      console.warn("Invalid timestamp:", timestamp);
      return "Ongeldige datum";
    }
    
    return date.toLocaleDateString("nl-NL", {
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

  const getIntervalText = (interval: string | null, intervalCount: number | null) => {
    if (!interval) return "Onbekend";
    const count = intervalCount || 1;
    if (interval === "month") {
      return count === 1 ? "Maandelijks" : `Elke ${count} maanden`;
    }
    if (interval === "year") {
      return count === 1 ? "Jaarlijks" : `Elke ${count} jaar`;
    }
    return interval;
  };

  const getCardBrandName = (brand: string) => {
    const brandMap: Record<string, string> = {
      visa: "Visa",
      mastercard: "Mastercard",
      amex: "American Express",
      discover: "Discover",
      jcb: "JCB",
      diners: "Diners Club",
      unionpay: "UnionPay",
    };
    return brandMap[brand.toLowerCase()] || brand.toUpperCase();
  };

  const toggleRow = (subscriptionId: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(subscriptionId)) {
      newExpanded.delete(subscriptionId);
    } else {
      newExpanded.add(subscriptionId);
    }
    setExpandedRows(newExpanded);
  };

  if (isLoading) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>Abonnementen laden...</p>
      </div>
    );
  }

  if (subscriptions.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <CreditCard className="size-16 mx-auto mb-4 opacity-50" />
        <h3 className="text-lg font-semibold mb-2">Geen abonnementen</h3>
        <p>Er zijn nog geen abonnementen voor deze gebruiker.</p>
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[50px]"></TableHead>
            <TableHead>Product</TableHead>
            <TableHead>Bedrag</TableHead>
            <TableHead>Interval</TableHead>
            <TableHead>Betaalmethode</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Huidige Periode</TableHead>
            <TableHead>Project</TableHead>
            <TableHead className="text-right">Acties</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {subscriptions.map((subscription) => (
            <React.Fragment key={subscription.id}>
              <TableRow>
                <TableCell>
                  {subscription.invoices.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleRow(subscription.id)}
                      className="h-8 w-8 p-0"
                    >
                      {expandedRows.has(subscription.id) ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </Button>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    {subscription.items.map((item, idx) => (
                      <div key={item.id} className={idx > 0 ? "mt-2 pt-2 border-t" : ""}>
                        <span className="font-medium">{item.description || item.productName}</span>
                      </div>
                    ))}
                  </div>
                </TableCell>
                <TableCell className="font-medium">
                  {subscription.items.map((item, idx) => (
                    <div key={item.id} className={idx > 0 ? "mt-2" : ""}>
                      {formatAmount(item.amount, item.currency)}
                    </div>
                  ))}
                </TableCell>
                <TableCell>
                  {subscription.items.map((item, idx) => (
                    <div key={item.id} className={idx > 0 ? "mt-2" : ""}>
                      {getIntervalText(item.interval, item.intervalCount)}
                    </div>
                  ))}
                </TableCell>
                <TableCell>
                  {subscription.paymentMethod ? (
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4 text-muted-foreground" />
                      <div className="flex flex-col text-sm">
                        <span className="font-medium">
                          {getCardBrandName(subscription.paymentMethod.card.brand)} •••• {subscription.paymentMethod.card.last4}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          Verloopt {subscription.paymentMethod.card.expMonth}/{subscription.paymentMethod.card.expYear}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <Badge variant="outline" className="text-xs">
                      Geen betaalmethode
                    </Badge>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex flex-col gap-1">
                    <Badge
                      variant={getStatusBadgeVariant(subscription.status)}
                      className={getStatusBadgeClassName(subscription.status)}
                    >
                      {getStatusLabel(subscription.status)}
                    </Badge>
                    {subscription.cancelAtPeriodEnd && (
                      <Badge variant="outline" className="text-xs">
                        Wordt geannuleerd
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col text-sm">
                    <span>Van: {formatDate(subscription.currentPeriodStart || subscription.created)}</span>
                    <span className="text-muted-foreground">
                      Tot: {formatDate(subscription.currentPeriodEnd || subscription.created)}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  {subscription.projectName ? (
                    <span className="text-sm">{subscription.projectName}</span>
                  ) : (
                    <span className="text-sm text-muted-foreground">Geen project</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openAssignDialog(subscription)}
                      title="Project toewijzen"
                    >
                      <Link2 className="size-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      asChild
                    >
                      <a
                        href={`https://dashboard.stripe.com/subscriptions/${subscription.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink className="size-4" />
                      </a>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
              {expandedRows.has(subscription.id) && subscription.invoices.length > 0 && (
                <TableRow>
                  <TableCell colSpan={9} className="bg-muted/50">
                    <div className="p-4">
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        Betalingsgeschiedenis ({subscription.invoices.length})
                      </h4>
                      <div className="rounded-md border bg-background">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Factuurnummer</TableHead>
                              <TableHead>Bedrag</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead>Datum</TableHead>
                              <TableHead>Betaald op</TableHead>
                              <TableHead className="text-right">Acties</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {subscription.invoices.map((invoice) => (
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
                                <TableCell className="text-sm">
                                  {formatDate(invoice.created)}
                                </TableCell>
                                <TableCell className="text-sm">
                                  {invoice.paidAt ? formatDate(invoice.paidAt) : "-"}
                                </TableCell>
                                <TableCell className="text-right">
                                  {invoice.hostedInvoiceUrl && (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      asChild
                                    >
                                      <a
                                        href={invoice.hostedInvoiceUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                      >
                                        <ExternalLink className="size-4" />
                                      </a>
                                    </Button>
                                  )}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </React.Fragment>
          ))}
        </TableBody>
      </Table>

      <Dialog open={projectAssignDialogOpen} onOpenChange={setProjectAssignDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Project Toewijzen</DialogTitle>
            <DialogDescription>
              Wijs een project toe aan dit abonnement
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
                Kies een project om aan dit abonnement te koppelen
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

