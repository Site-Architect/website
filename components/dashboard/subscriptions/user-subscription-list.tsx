"use client";

import { useState } from "react";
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
import { CreditCard, ExternalLink, Settings } from "lucide-react";
import { createBillingPortalSession } from "@/app/actions/subscriptions";

export interface UserSubscription {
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
  projectId: string | null;
  projectName: string | null;
  customer: string;
}

interface UserSubscriptionListProps {
  subscriptions: UserSubscription[];
  isLoading?: boolean;
}

export default function UserSubscriptionList({
  subscriptions,
  isLoading = false,
}: UserSubscriptionListProps) {
  const [isLoadingPortal, setIsLoadingPortal] = useState(false);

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
        return "Inactief";
      case "incomplete_expired":
        return "Inactief (Verlopen)";
      default:
        return status;
    }
  };

  const formatDate = (timestamp: number) => {
    if (!timestamp || timestamp === 0) return "Onbekend";
    
    let date: Date;
    if (timestamp > 946684800000) {
      date = new Date(timestamp);
    } else {
      date = new Date(timestamp * 1000);
    }
    
    if (isNaN(date.getTime())) {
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
    return brandMap[brand.toLowerCase()] || brand;
  };

  const handleOpenBillingPortal = async () => {
    setIsLoadingPortal(true);
    try {
      const result = await createBillingPortalSession();
      if (result.success && result.url) {
        window.location.href = result.url;
      } else {
        alert(result.error || "Failed to open billing portal");
      }
    } catch (error) {
      console.error("Failed to open billing portal:", error);
      alert("Failed to open billing portal");
    } finally {
      setIsLoadingPortal(false);
    }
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
        <p>U heeft nog geen actieve abonnementen.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={handleOpenBillingPortal} disabled={isLoadingPortal}>
          <Settings className="size-4 mr-2" />
          {isLoadingPortal ? "Laden..." : "Beheer Betaalmethoden"}
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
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
              <TableRow key={subscription.id}>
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
                  {subscription.items.length > 0 &&
                    formatAmount(subscription.items[0].amount, subscription.items[0].currency)}
                </TableCell>
                <TableCell>
                  {subscription.items.length > 0 &&
                    getIntervalText(
                      subscription.items[0].interval,
                      subscription.items[0].intervalCount
                    )}
                </TableCell>
                <TableCell>
                  {subscription.paymentMethod ? (
                    <div className="flex items-center gap-2">
                      <CreditCard className="size-4 text-muted-foreground" />
                      <div className="flex flex-col text-sm">
                        <span>
                          {getCardBrandName(subscription.paymentMethod.card.brand)} ••••{" "}
                          {subscription.paymentMethod.card.last4}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          Verloopt {subscription.paymentMethod.card.expMonth}/
                          {subscription.paymentMethod.card.expYear}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <span className="text-sm text-muted-foreground">Geen betaalmethode</span>
                  )}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={getStatusBadgeVariant(subscription.status)}
                    className={getStatusBadgeClassName(subscription.status)}
                  >
                    {getStatusLabel(subscription.status)}
                  </Badge>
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
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleOpenBillingPortal}
                    disabled={isLoadingPortal}
                  >
                    <ExternalLink className="size-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

