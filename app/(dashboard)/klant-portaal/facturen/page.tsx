import Title from "@/components/dashboard/title";
import { getUserInvoices } from "@/app/actions/invoices";
import { getUserSubscriptions } from "@/app/actions/subscriptions";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import UserInvoiceList from "@/components/dashboard/invoices/user-invoice-list";
import UserSubscriptionList from "@/components/dashboard/subscriptions/user-subscription-list";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Receipt, CreditCard } from "lucide-react";

export default async function FacturenPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/inloggen");
  }

  const [invoicesResult, subscriptionsResult] = await Promise.all([
    getUserInvoices(),
    getUserSubscriptions(),
  ]);

  return (
    <div className="space-y-4">
      <Title
        title="Facturen & Abonnementen"
        description="Bekijk al uw facturen en beheer uw abonnementen."
      />
      <Tabs defaultValue="facturen" className="w-full">
        <TabsList>
          <TabsTrigger value="facturen" className="gap-2">
            <Receipt className="size-4" />
            Facturen
            {invoicesResult.success && invoicesResult.invoices.length > 0 && (
              <span className="ml-1 text-xs opacity-70">
                ({invoicesResult.invoices.length})
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="abonnementen" className="gap-2">
            <CreditCard className="size-4" />
            Abonnementen
            {subscriptionsResult.success && subscriptionsResult.subscriptions.length > 0 && (
              <span className="ml-1 text-xs opacity-70">
                ({subscriptionsResult.subscriptions.length})
              </span>
            )}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="facturen" className="mt-4">
          <UserInvoiceList
            invoices={invoicesResult.success ? invoicesResult.invoices : []}
            isLoading={false}
          />
        </TabsContent>
        <TabsContent value="abonnementen" className="mt-4">
          <UserSubscriptionList
            subscriptions={subscriptionsResult.success ? subscriptionsResult.subscriptions : []}
            isLoading={false}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
