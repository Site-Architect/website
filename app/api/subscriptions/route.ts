import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { user } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import stripe from "@/lib/stripe";
import { getProjectIdFromMetadata, getProjectName } from "@/lib/stripe/metadata";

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

// GET: Fetch subscriptions for a customer
export async function GET(request: NextRequest) {
  try {
    const authResult = await requireAdmin(request);
    if (authResult.error) {
      return NextResponse.json(
        { error: authResult.error },
        { status: authResult.status }
      );
    }

    const { searchParams } = new URL(request.url);
    const customerId = searchParams.get("customerId");
    const userId = searchParams.get("userId");

    if (!customerId && !userId) {
      return NextResponse.json(
        { error: "customerId or userId is required" },
        { status: 400 }
      );
    }

    let stripeCustomerId = customerId;

    // If userId is provided, fetch customerId from database
    if (userId && !customerId) {
      const userRecord = await db
        .select()
        .from(user)
        .where(eq(user.id, userId))
        .limit(1);

      if (userRecord.length === 0) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }

      stripeCustomerId = userRecord[0].stripeCustomerId;

      if (!stripeCustomerId) {
        return NextResponse.json(
          { error: "User has no Stripe customer ID", subscriptions: [] },
          { status: 200 }
        );
      }
    }

    if (!stripeCustomerId) {
      return NextResponse.json(
        { error: "Stripe customer ID is required" },
        { status: 400 }
      );
    }

    // Fetch subscriptions from Stripe with expanded payment method
    // Include incomplete subscriptions (without payment verification) as well
    // Note: Can't expand more than 4 levels, so we expand items and price separately
    const subscriptions = await stripe.subscriptions.list({
      customer: stripeCustomerId,
      limit: 100,
      expand: ['data.default_payment_method'],
      status: 'all', // Include all statuses including incomplete
    });

    // Get payment methods for the customer
    const paymentMethods = await stripe.customers.listPaymentMethods(stripeCustomerId, {
      type: 'card',
    });

    // Transform subscriptions to include relevant data
    const transformedSubscriptions = await Promise.all(
      subscriptions.data.map(async (sub) => {
        // Get payment method info
        let paymentMethodInfo = null;
        if (sub.default_payment_method) {
          const pmId = typeof sub.default_payment_method === 'string' 
            ? sub.default_payment_method 
            : sub.default_payment_method.id;
          
          try {
            const pm = await stripe.paymentMethods.retrieve(pmId);
            if (pm.type === 'card' && pm.card) {
              paymentMethodInfo = {
                id: pm.id,
                type: pm.type,
                card: {
                  brand: pm.card.brand,
                  last4: pm.card.last4,
                  expMonth: pm.card.exp_month,
                  expYear: pm.card.exp_year,
                },
              };
            }
          } catch (error) {
            console.warn(`Failed to retrieve payment method ${pmId}:`, error);
          }
        }

        // Get invoices for this subscription
        const subscriptionInvoices = await stripe.invoices.list({
          customer: stripeCustomerId,
          subscription: sub.id,
          limit: 50,
        });

        // Fetch product details for each price separately
        const itemsWithProducts = await Promise.all(
          sub.items.data.map(async (item) => {
            let productName = 'Unknown';
            let description = 'Unknown';
            
            // If price.product is a string (ID), fetch it
            if (typeof item.price.product === 'string') {
              try {
                const product = await stripe.products.retrieve(item.price.product);
                productName = product.name || 'Unknown';
                description = product.description || product.name || 'Unknown';
              } catch (error) {
                console.warn(`Failed to retrieve product ${item.price.product}:`, error);
              }
            } else if (item.price.product && 'name' in item.price.product) {
              // If it's already expanded
              productName = item.price.product.name || 'Unknown';
              description = (item.price.product as any).description || item.price.product.name || 'Unknown';
            }

            return {
              id: item.id,
              priceId: item.price.id,
              amount: item.price.unit_amount,
              currency: item.price.currency,
              interval: item.price.recurring?.interval,
              intervalCount: item.price.recurring?.interval_count,
              productName: productName,
              description: description,
            };
          })
        );

        // Get project information
        const projectId = getProjectIdFromMetadata(sub.metadata);
        let projectName = null;
        
        if (projectId) {
          try {
            projectName = await getProjectName(projectId);
          } catch (error) {
            console.error(`Error getting project name for subscription ${sub.id}:`, error);
          }
        }

        return {
          id: sub.id,
          status: sub.status,
          currentPeriodStart: (sub as any).current_period_start || 0,
          currentPeriodEnd: (sub as any).current_period_end || 0,
          cancelAtPeriodEnd: (sub as any).cancel_at_period_end || false,
          canceledAt: (sub as any).canceled_at || null,
          created: sub.created,
          currency: sub.currency,
          items: itemsWithProducts,
          paymentMethod: paymentMethodInfo,
          invoices: subscriptionInvoices.data.map((inv) => ({
            id: inv.id,
            number: inv.number,
            status: inv.status,
            amount: inv.amount_due,
            amountPaid: inv.amount_paid,
            currency: inv.currency,
            created: inv.created,
            paidAt: inv.status_transitions?.paid_at || null,
            hostedInvoiceUrl: inv.hosted_invoice_url,
          })),
          metadata: sub.metadata,
          projectId: projectId,
          projectName: projectName,
          customer: sub.customer,
        };
      })
    );

    return NextResponse.json({
      subscriptions: transformedSubscriptions,
    });
  } catch (error: any) {
    console.error("Error fetching subscriptions:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch subscriptions" },
      { status: 500 }
    );
  }
}

