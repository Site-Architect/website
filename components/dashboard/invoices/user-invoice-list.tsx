"use client";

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
import { ExternalLink, Receipt, Download } from "lucide-react";

export interface UserInvoice {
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
  projectId: string | null;
  projectName: string | null;
}

interface UserInvoiceListProps {
  invoices: UserInvoice[];
  isLoading?: boolean;
}

export default function UserInvoiceList({
  invoices,
  isLoading = false,
}: UserInvoiceListProps) {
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
        <p>U heeft nog geen facturen ontvangen.</p>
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
                {invoice.projectName ? (
                  <span className="text-sm">{invoice.projectName}</span>
                ) : (
                  <span className="text-sm text-muted-foreground">Geen project</span>
                )}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  {invoice.status === "open" && invoice.hostedInvoiceUrl && (
                    <Button variant="outline" size="sm" asChild>
                      <a
                        href={invoice.hostedInvoiceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Betaal
                      </a>
                    </Button>
                  )}
                  {invoice.invoicePdf && (
                    <Button variant="ghost" size="sm" asChild>
                      <a
                        href={invoice.invoicePdf}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Download className="size-4" />
                      </a>
                    </Button>
                  )}
                  {invoice.hostedInvoiceUrl && (
                    <Button variant="ghost" size="sm" asChild>
                      <a
                        href={invoice.hostedInvoiceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink className="size-4" />
                      </a>
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

