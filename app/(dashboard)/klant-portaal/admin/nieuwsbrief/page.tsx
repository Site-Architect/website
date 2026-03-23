import Title from "@/components/dashboard/title";
import NewsletterManager from "@/components/dashboard/admin/newsletter-manager";
import { db } from "@/lib/db";
import { newsletterSubscribers } from "@/lib/db/schema";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { eq, count } from "drizzle-orm";
import { redirect } from "next/navigation";

export default async function NieuwsbriefAdminPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/inloggen");
  }

  if (session.user.role !== "admin") {
    redirect("/klant-portaal");
  }

  const subscribedCountResult = await db
    .select({ count: count() })
    .from(newsletterSubscribers)
    .where(eq(newsletterSubscribers.subscribed, true));

  const totalCountResult = await db
    .select({ count: count() })
    .from(newsletterSubscribers);

  return (
    <div className="space-y-4">
      <Title
        title="Nieuwsbrief"
        description="Maak en verstuur nieuwsbrieven naar alle ingeschreven klanten."
      />
      <NewsletterManager
        subscriberCount={subscribedCountResult[0]?.count ?? 0}
        totalCount={totalCountResult[0]?.count ?? 0}
      />
    </div>
  );
}
