"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Plus, RefreshCw, AlertCircle } from "lucide-react";
import SubscriptionList, { Subscription } from "./subscription-list";
import SubscriptionDialog from "./subscription-dialog";

interface SubscriptionManagementProps {
  stripeCustomerId: string | null;
  userId: string;
}

export default function SubscriptionManagement({
  stripeCustomerId,
  userId,
}: SubscriptionManagementProps) {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const fetchSubscriptions = async () => {
    if (!stripeCustomerId) {
      setSubscriptions([]);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/subscriptions?customerId=${stripeCustomerId}`
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch subscriptions");
      }

      setSubscriptions(data.subscriptions || []);
    } catch (err: any) {
      setError(err.message || "Er is een fout opgetreden bij het ophalen van abonnementen");
      setSubscriptions([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, [stripeCustomerId]);

  const handleSubscriptionCreated = () => {
    fetchSubscriptions();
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
          <h3 className="text-lg font-semibold">Abonnementen</h3>
          <p className="text-sm text-muted-foreground">
            Beheer abonnementen voor deze gebruiker
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchSubscriptions}
            disabled={isLoading}
          >
            <RefreshCw
              className={`size-4 mr-2 ${isLoading ? "animate-spin" : ""}`}
            />
            Vernieuwen
          </Button>
          <Button size="sm" onClick={() => setIsDialogOpen(true)}>
            <Plus className="size-4 mr-2" />
            Nieuw Abonnement
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm">
          {error}
        </div>
      )}

      <SubscriptionList subscriptions={subscriptions} isLoading={isLoading} userId={userId} />

      <SubscriptionDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        userId={userId}
        onSuccess={handleSubscriptionCreated}
      />
    </div>
  );
}

