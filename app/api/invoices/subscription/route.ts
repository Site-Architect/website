import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { user } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { createSubscription } from "@/lib/stripe/invoices";
import stripe from "@/lib/stripe";
import { resend } from "@/lib/resend";
import { SubscriptionSetupEmailTemplate } from "@/components/email-template/subscription-setup";
import { shouldSendEmail } from "@/lib/utils/email-preferences";

// Helper to check if user is admin
async function requireAdmin(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session) {
    return { error: "Unauthorized", status: 401 };
  }

  if (session.user.role !== "admin") {
    return { error: "Forbidden - Admin access required", status: 403 };
  }

  return { session };
}

// POST: Create a subscription
export async function POST(request: NextRequest) {
  try {
    const authResult = await requireAdmin(request);
    if (authResult.error) {
      return NextResponse.json(
        { error: authResult.error },
        { status: authResult.status }
      );
    }

    const body = await request.json();
    const {
      userId,
      amount,
      description,
      items, // Array of { description, amount }
      projectId,
      currency = "eur",
      interval = "month", // 'month' or 'year'
      intervalCount = 1,
      sendEmail = true,
    } = body;

    // Support both old format (single amount/description) and new format (items array)
    const subscriptionItems = items && Array.isArray(items) && items.length > 0
      ? items
      : [{ description, amount: parseFloat(amount) }];

    if (!userId || subscriptionItems.length === 0) {
      return NextResponse.json(
        { error: "userId and at least one item (description and amount) are required" },
        { status: 400 }
      );
    }

    // Fetch user from database
    const userRecord = await db
      .select()
      .from(user)
      .where(eq(user.id, userId))
      .limit(1);

    if (userRecord.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const userData = userRecord[0];

    if (!userData.stripeCustomerId) {
      return NextResponse.json(
        { error: "User has no Stripe customer ID" },
        { status: 400 }
      );
    }

    // Create prices for each item
    const prices = await Promise.all(
      subscriptionItems.map(async (item) => {
        const amountInCents = Math.round(parseFloat(item.amount) * 100);
        return await stripe.prices.create({
          unit_amount: amountInCents,
          currency: currency,
          recurring: {
            interval: interval as "month" | "year",
            interval_count: intervalCount,
          },
          product_data: {
            name: item.description,
          },
        });
      })
    );

    // Use first item's description for main description
    const mainDescription = subscriptionItems[0].description;

    // Prepare metadata
    const metadata: Record<string, string> = {
      userId: userId,
      createdBy: authResult.session!.user.id,
      description: mainDescription,
    };

    // Add projectId to metadata if provided
    if (projectId) {
      metadata.projectId = projectId;
    }

    // Create subscription checkout session with multiple line items
    // This will redirect the customer to add payment method
    const checkoutResult = await createSubscription({
      customerId: userData.stripeCustomerId,
      priceIds: prices.map(p => p.id),
      metadata,
    });

    // Send email to customer with checkout link if requested
    if (sendEmail && checkoutResult.checkoutUrl) {
      try {
        // Check if user has marketing emails enabled
        const userWantsEmail = await shouldSendEmail(userId, 'marketing');

        if (userWantsEmail) {
          const currencyUpper = currency.toUpperCase();
          const intervalText = interval === "month" ? "maandelijks" : interval === "year" ? "jaarlijks" : interval;
          
          // Format items for email
          const emailItems = subscriptionItems.map(item => ({
            description: item.description,
            amount: parseFloat(item.amount).toFixed(2),
          }));

          // Calculate total
          const totalAmount = subscriptionItems.reduce((sum, item) => sum + parseFloat(item.amount), 0);

          await resend.emails.send({
            from: "Site Architect <info@mail.sitearchitect.be>",
            to: [userData.email],
            subject: "Activeer uw abonnement - Betaalmethode toevoegen",
            react: SubscriptionSetupEmailTemplate({
              firstName: userData.name || "Klant",
              checkoutUrl: checkoutResult.checkoutUrl!,
              description: mainDescription,
              items: emailItems,
              totalAmount: totalAmount.toFixed(2),
              currency: currencyUpper,
              interval: intervalText,
            }),
          });
        }
      } catch (emailError) {
        console.error("Failed to send subscription setup email:", emailError);
        // Don't fail the request if email fails
      }
    }

    // Return success to admin
    return NextResponse.json({
      success: true,
      message: sendEmail 
        ? "Abonnement checkout sessie aangemaakt en email verzonden naar klant." 
        : "Abonnement checkout sessie aangemaakt. Email niet verzonden.",
      checkoutSessionId: checkoutResult.checkoutSessionId,
    });
  } catch (error: any) {
    console.error("Error creating subscription:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create subscription" },
      { status: 500 }
    );
  }
}

