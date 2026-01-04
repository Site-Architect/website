"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Plus, RefreshCw, AlertCircle } from "lucide-react";
import InvoiceList, { Invoice } from "./invoice-list";
import InvoiceDialog from "./invoice-dialog";

interface InvoiceManagementProps {
  stripeCustomerId: string | null;
  userId: string;
}

export default function InvoiceManagement({
  stripeCustomerId,
  userId,
}: InvoiceManagementProps) {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const fetchInvoices = async () => {
    if (!stripeCustomerId) {
      setInvoices([]);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/invoices?customerId=${stripeCustomerId}`
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch invoices");
      }

      setInvoices(data.invoices || []);
    } catch (err: any) {
      setError(err.message || "Er is een fout opgetreden bij het ophalen van facturen");
      setInvoices([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, [stripeCustomerId]);

  const handleInvoiceCreated = () => {
    fetchInvoices();
  };

  if (!stripeCustomerId) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <AlertCircle className="size-16 mx-auto mb-4 opacity-50" />
        <h3 className="text-lg font-semibold mb-2">
          Geen Stripe Customer ID
        </h3>
        <p>
          Deze gebruiker heeft nog geen Stripe customer ID. Een Stripe customer
          wordt automatisch aangemaakt bij registratie.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Facturen</h3>
          <p className="text-sm text-muted-foreground">
            Beheer facturen voor deze gebruiker
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchInvoices}
            disabled={isLoading}
          >
            <RefreshCw
              className={`size-4 mr-2 ${isLoading ? "animate-spin" : ""}`}
            />
            Vernieuwen
          </Button>
          <Button size="sm" onClick={() => setIsDialogOpen(true)}>
            <Plus className="size-4 mr-2" />
            Nieuwe Factuur
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm">
          {error}
        </div>
      )}

      <InvoiceList invoices={invoices} isLoading={isLoading} userId={userId} />

      <InvoiceDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        userId={userId}
        onSuccess={handleInvoiceCreated}
      />
    </div>
  );
}

