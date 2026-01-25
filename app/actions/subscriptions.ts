"use server";

import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { user } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import stripe from "@/lib/stripe";
import { getProjectIdFromMetadata, getProjectName } from "@/lib/stripe/metadata";

/**
 * Get all subscriptions for the logged-in user
 */
export async function getUserSubscriptions() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return { success: false, error: "Unauthorized", subscriptions: [] };
    }

    // Get user's Stripe customer ID
    const userRecord = await db
      .select()
      .from(user)
      .where(eq(user.id, session.user.id))
      .limit(1);

    if (userRecord.length === 0 || !userRecord[0].stripeCustomerId) {
      return { success: true, subscriptions: [] };
    }

    // Fetch subscriptions from Stripe
    // Include incomplete subscriptions (without payment verification) as well
    const subscriptions = await stripe.subscriptions.list({
      customer: userRecord[0].stripeCustomerId,
      limit: 100,
      expand: ['data.default_payment_method'],
      status: 'all', // Include all statuses including incomplete
    });

    // Transform subscriptions and add project information
    const subscriptionsWithProjects = await Promise.all(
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

        // Get project information
        const projectId = getProjectIdFromMetadata(sub.metadata);
        let projectName = null;
        
        if (projectId) {
          try {
            projectName = await getProjectName(projectId);
          } catch (error) {
            console.error(`Error getting project name for subscription ${sub.id}:`, error);
            // Continue without project name if it fails
          }
        }

        // Get items with product names
        const itemsWithProducts = await Promise.all(
          sub.items.data.map(async (item) => {
            let productName = 'Unknown';
            let description = 'Unknown';
            
            if (typeof item.price.product === 'string') {
              try {
                const product = await stripe.products.retrieve(item.price.product);
                productName = product.name || 'Unknown';
                description = product.description || product.name || 'Unknown';
              } catch (error) {
                console.warn(`Failed to retrieve product ${item.price.product}:`, error);
              }
            } else if (item.price.product && 'name' in item.price.product) {
              productName = item.price.product.name || 'Unknown';
              description = (item.price.product as any).description || item.price.product.name || 'Unknown';
            }

            return {
              id: item.id,
              priceId: item.price.id,
              amount: item.price.unit_amount || 0,
              currency: item.price.currency,
              interval: item.price.recurring?.interval || null,
              intervalCount: item.price.recurring?.interval_count || null,
              productName: productName,
              description: description || "",
            };
          })
        );

        return {
          id: sub.id,
          status: sub.status,
          currentPeriodStart: (sub as any).current_period_start || 0,
          currentPeriodEnd: (sub as any).current_period_end || 0,
          cancelAtPeriodEnd: (sub as any).cancel_at_period_end || false,
          canceledAt: (sub as any).canceled_at || null,
          created: sub.created,
          currency: sub.currency || "eur",
          items: itemsWithProducts,
          paymentMethod: paymentMethodInfo,
          projectId,
          projectName,
          metadata: sub.metadata,
          customer: typeof sub.customer === "string" ? sub.customer : "",
        };
      })
    );

    return { success: true, subscriptions: subscriptionsWithProjects };
  } catch (error) {
    console.error("Error fetching user subscriptions:", error);
    return { success: false, error: "Failed to fetch subscriptions", subscriptions: [] };
  }
}

/**
 * Assign a project to a subscription
 */
export async function assignProjectToSubscription(subscriptionId: string, projectId: string | null) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session || session.user.role !== "admin") {
      return { success: false, error: "Unauthorized" };
    }

    // Get current subscription to preserve existing metadata
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    const currentMetadata = subscription.metadata || {};

    // Update metadata with projectId
    const updatedMetadata = { ...currentMetadata };
    if (projectId) {
      updatedMetadata.projectId = projectId;
    } else {
      delete updatedMetadata.projectId;
    }

    // Update subscription in Stripe
    await stripe.subscriptions.update(subscriptionId, {
      metadata: updatedMetadata,
    });

    return { success: true };
  } catch (error) {
    console.error("Error assigning project to subscription:", error);
    return { success: false, error: "Failed to assign project" };
  }
}

/**
 * Create Stripe Billing Portal session for the logged-in user
 */
export async function createBillingPortalSession() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return { success: false, error: "Unauthorized" };
    }

    // Get user's Stripe customer ID
    const userRecord = await db
      .select()
      .from(user)
      .where(eq(user.id, session.user.id))
      .limit(1);

    if (userRecord.length === 0 || !userRecord[0].stripeCustomerId) {
      return { success: false, error: "No Stripe customer ID found" };
    }

    // Create billing portal session
    const portalSession = await stripe.billingPortal.sessions.create({
      customer: userRecord[0].stripeCustomerId,
      return_url: `${process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/klant-portaal/abonnementen`,
    });

    return { success: true, url: portalSession.url };
  } catch (error) {
    console.error("Error creating billing portal session:", error);
    return { success: false, error: "Failed to create billing portal session" };
  }
}

