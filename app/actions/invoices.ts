"use server";

import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { user } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getInvoicesByCustomer } from "@/lib/stripe/invoices";
import stripe from "@/lib/stripe";
import { getProjectIdFromMetadata, getProjectName } from "@/lib/stripe/metadata";

/**
 * Get all invoices for the logged-in user
 */
export async function getUserInvoices() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return { success: false, error: "Unauthorized", invoices: [] };
    }

    // Get user's Stripe customer ID
    const userRecord = await db
      .select()
      .from(user)
      .where(eq(user.id, session.user.id))
      .limit(1);

    if (userRecord.length === 0 || !userRecord[0].stripeCustomerId) {
      return { success: true, invoices: [] };
    }

    // Fetch invoices from Stripe
    const invoices = await getInvoicesByCustomer(userRecord[0].stripeCustomerId);

    // Transform invoices and add project information
    const invoicesWithProjects = await Promise.all(
      invoices.map(async (invoice) => {
        const projectId = getProjectIdFromMetadata(invoice.metadata);
        let projectName = null;
        
        if (projectId) {
          try {
            projectName = await getProjectName(projectId);
          } catch (error) {
            console.error(`Error getting project name for invoice ${invoice.id}:`, error);
            // Continue without project name if it fails
          }
        }

        return {
          id: invoice.id,
          number: invoice.number,
          status: invoice.status || "draft",
          amount: invoice.amount_due,
          amountPaid: invoice.amount_paid,
          currency: invoice.currency,
          created: invoice.created,
          dueDate: invoice.due_date,
          hostedInvoiceUrl: invoice.hosted_invoice_url || null,
          invoicePdf: invoice.invoice_pdf || null,
          description: invoice.description || null,
          subscription: (invoice as any).subscription || null,
          customer: typeof invoice.customer === "string" ? invoice.customer : "",
          projectId,
          projectName,
        };
      })
    );

    return { success: true, invoices: invoicesWithProjects };
  } catch (error) {
    console.error("Error fetching user invoices:", error);
    return { success: false, error: "Failed to fetch invoices", invoices: [] };
  }
}

/**
 * Assign a project to an invoice
 */
export async function assignProjectToInvoice(invoiceId: string, projectId: string | null) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session || session.user.role !== "admin") {
      return { success: false, error: "Unauthorized" };
    }

    // Get current invoice to preserve existing metadata
    const invoice = await stripe.invoices.retrieve(invoiceId);
    const currentMetadata = invoice.metadata || {};

    // Update metadata with projectId
    const updatedMetadata = { ...currentMetadata };
    if (projectId) {
      updatedMetadata.projectId = projectId;
    } else {
      delete updatedMetadata.projectId;
    }

    // Update invoice in Stripe
    await stripe.invoices.update(invoiceId, {
      metadata: updatedMetadata,
    });

    return { success: true };
  } catch (error) {
    console.error("Error assigning project to invoice:", error);
    return { success: false, error: "Failed to assign project" };
  }
}

/**
 * Create invoice with optional project assignment
 * This is a server action wrapper for the API route
 */
export async function createInvoiceWithProject(
  userId: string,
  items: Array<{ description: string; amount: number }>,
  invoiceDescription?: string,
  projectId?: string,
  currency: string = "eur",
  sendEmail: boolean = true
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session || session.user.role !== "admin") {
      return { success: false, error: "Unauthorized" };
    }

    // This will be handled by the API route, but we can prepare the metadata here
    const metadata: Record<string, string> = {
      userId: userId,
      createdBy: session.user.id,
    };

    if (projectId) {
      metadata.projectId = projectId;
    }

    // Call the API route internally or use the Stripe function directly
    // For now, we'll use the existing API route structure
    return { success: true, metadata };
  } catch (error) {
    console.error("Error creating invoice:", error);
    return { success: false, error: "Failed to create invoice" };
  }
}

