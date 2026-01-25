import stripe from "./index";
import { resend } from "../resend";
import { InvoiceEmailTemplate } from "@/components/email-template/invoice";
import { shouldSendEmail } from "@/lib/utils/email-preferences";
import { db } from "@/lib/db";
import { user } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export interface InvoiceItem {
  description: string;
  amount: number; // in cents
}

export interface CreateOneTimeInvoiceParams {
  customerId: string;
  items: InvoiceItem[]; // Array of invoice items
  description?: string; // Optional overall invoice description
  currency?: string;
  metadata?: Record<string, string>;
}

export interface CreateSubscriptionParams {
  customerId: string;
  priceId?: string; // For backward compatibility
  priceIds?: string[]; // For multiple items
  metadata?: Record<string, string>;
}

export interface CreateSubscriptionResult {
  checkoutSessionId: string;
  checkoutUrl: string | null;
  session: any;
}

/**
 * Create a one-time invoice in Stripe with multiple line items
 */
export async function createOneTimeInvoice(params: CreateOneTimeInvoiceParams) {
  const { customerId, items, description, currency = "eur", metadata } = params;

  if (!items || items.length === 0) {
    throw new Error("At least one invoice item is required");
  }

  // Calculate total amount
  const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);

  // Create invoice items for each item
  const createdItems = [];
  for (const item of items) {
    const invoiceItem = await stripe.invoiceItems.create({
      customer: customerId,
      amount: item.amount,
      currency: currency,
      description: item.description,
      metadata: metadata || {},
    });

    // Verify invoice item was created correctly
    if (!invoiceItem || !invoiceItem.id) {
      throw new Error(`Failed to create invoice item: ${item.description}`);
    }

    createdItems.push(invoiceItem);
    console.log(`Created invoice item: ${invoiceItem.id} with amount ${invoiceItem.amount} and description: ${invoiceItem.description}`);
  }

  // Create invoice - explicitly include pending invoice items
  // Note: From API version 2022-08-01, pending_invoice_items_behavior defaults to 'exclude'
  // We need to explicitly set it to 'include' to include pending invoice items
  const invoice = await stripe.invoices.create({
    customer: customerId,
    collection_method: "send_invoice",
    days_until_due: 30,
    description: description || (items.length === 1 ? items[0].description : `${items.length} items`),
    metadata: metadata || {},
    auto_advance: false,
    pending_invoice_items_behavior: 'include', // Explicitly include pending invoice items
  });

  // Retrieve the invoice to verify items were included
  const invoiceWithItems = await stripe.invoices.retrieve(invoice.id, {
    expand: ['lines.data.price.product'],
  });

  // Verify invoice has the correct amount and items
  console.log(`Invoice created: ${invoiceWithItems.id}, amount_due: ${invoiceWithItems.amount_due}, lines count: ${invoiceWithItems.lines?.data?.length || 0}`);
  
  if (invoiceWithItems.lines?.data && invoiceWithItems.lines.data.length > 0) {
    console.log(`Invoice items:`, invoiceWithItems.lines.data.map(item => ({
      description: item.description,
      amount: item.amount,
    })));
  }

  // Verify amount matches (allow small rounding differences)
  const amountDifference = Math.abs(invoiceWithItems.amount_due - totalAmount);
  if (amountDifference > 1) { // Allow 1 cent difference for rounding
    console.warn(`Invoice amount mismatch: expected ${totalAmount}, got ${invoiceWithItems.amount_due}`);
  }

  // Finalize the invoice (this makes it ready to send)
  const finalizedInvoice = await stripe.invoices.finalizeInvoice(invoiceWithItems.id);

  // Retrieve the finalized invoice with all details to ensure we have the correct data
  const retrievedInvoice = await stripe.invoices.retrieve(finalizedInvoice.id, {
    expand: ['lines.data.price.product'],
  });

  return retrievedInvoice;
}

/**
 * Create a subscription in Stripe using Checkout Session
 * This allows the customer to add a payment method through Stripe's hosted checkout
 */
export async function createSubscription(params: CreateSubscriptionParams): Promise<CreateSubscriptionResult> {
  const { customerId, priceId, priceIds, metadata } = params;

  // Support both single priceId (backward compatibility) and multiple priceIds
  const prices = priceIds && priceIds.length > 0 
    ? priceIds 
    : priceId 
    ? [priceId] 
    : [];

  if (prices.length === 0) {
    throw new Error("At least one priceId or priceIds array is required");
  }

  // Use Stripe Checkout Session to create the subscription
  // This allows the customer to add a payment method through Stripe's hosted form
  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',
    line_items: prices.map(price => ({
      price: price,
      quantity: 1,
    })),
    subscription_data: {
      metadata: metadata || {},
    },
    success_url: `${process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/klant-portaal?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/klant-portaal?canceled=true`,
    allow_promotion_codes: true,
    billing_address_collection: 'auto',
  });

  // Return the checkout session URL so the customer can complete the subscription
  return {
    checkoutSessionId: session.id,
    checkoutUrl: session.url,
    session: session,
  };
}

/**
 * Get all invoices for a customer
 */
export async function getInvoicesByCustomer(customerId: string) {
  const invoices = await stripe.invoices.list({
    customer: customerId,
    limit: 100, // Adjust as needed
  });

  return invoices.data;
}

/**
 * Send invoice email via Resend
 */
export async function sendInvoiceEmail(
  invoice: any,
  userEmail: string,
  userName: string
) {
  const invoiceUrl = invoice.hosted_invoice_url || invoice.invoice_pdf;
  const invoiceNumber = invoice.number || invoice.id;
  const amount = invoice.amount_due ? (invoice.amount_due / 100).toFixed(2) : "0.00";
  const currency = invoice.currency ? invoice.currency.toUpperCase() : "EUR";

  // Extract line items for email template
  const items = invoice.lines?.data?.map((line: any) => ({
    description: line.description || "Onbenoemd item",
    amount: line.amount ? (line.amount / 100).toFixed(2) : "0.00",
  })) || [];

  // Use description if only one item or no items available
  const description = items.length === 1 
    ? items[0].description 
    : invoice.description || "";

  // Format invoice date
  const invoiceDate = invoice.created
    ? new Date(invoice.created * 1000).toLocaleDateString("nl-NL", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : undefined;

  // Format due date from invoice (use actual due_date from Stripe)
  const dueDate = invoice.due_date
    ? new Date(invoice.due_date * 1000).toLocaleDateString("nl-NL", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : invoice.created
    ? new Date((invoice.created + 30 * 24 * 60 * 60) * 1000).toLocaleDateString("nl-NL", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : undefined;

  // Check if user has email notifications enabled
  const userRecord = await db
    .select()
    .from(user)
    .where(eq(user.email, userEmail))
    .limit(1);

  let shouldSend = true;
  if (userRecord.length > 0) {
    shouldSend = await shouldSendEmail(userRecord[0].id, 'notifications');
  }

  // Send email only if user preferences allow it
  if (!shouldSend) {
    return { skipped: true, reason: "User has email notifications disabled" };
  }

  const { data, error } = await resend.emails.send({
    from: "Site Architect <info@mail.sitearchitect.be>",
    to: [userEmail],
    subject: `Factuur ${invoiceNumber}`,
    react: InvoiceEmailTemplate({
      firstName: userName,
      invoiceNumber: invoiceNumber,
      amount: amount,
      currency: currency,
      invoiceUrl: invoiceUrl || "",
      description: items.length === 1 ? description : undefined,
      items: items.length > 1 ? items : undefined,
      invoiceDate: invoiceDate,
      dueDate: dueDate,
    }),
  });

  if (error) {
    console.error("Failed to send invoice email:", error);
    throw error;
  }

  return data;
}

