import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { user } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import {
  createOneTimeInvoice,
  getInvoicesByCustomer,
  sendInvoiceEmail,
} from "@/lib/stripe/invoices";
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

// GET: Fetch invoices for a user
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
          { error: "User has no Stripe customer ID", invoices: [] },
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

    // Fetch invoices from Stripe
    const invoices = await getInvoicesByCustomer(stripeCustomerId);

    // Transform invoices to include relevant data and project names
    const { getProjectIdFromMetadata, getProjectName } = await import("@/lib/stripe/metadata");
    
    const transformedInvoices = await Promise.all(
      invoices.map(async (invoice) => {
        const projectId = getProjectIdFromMetadata(invoice.metadata);
        let projectName = null;
        
        if (projectId) {
          try {
            projectName = await getProjectName(projectId);
          } catch (error) {
            console.error(`Error getting project name for invoice ${invoice.id}:`, error);
          }
        }

        return {
          id: invoice.id,
          number: invoice.number,
          status: invoice.status,
          amount: invoice.amount_due,
          amountPaid: invoice.amount_paid,
          currency: invoice.currency,
          created: invoice.created,
          dueDate: invoice.due_date,
          hostedInvoiceUrl: invoice.hosted_invoice_url,
          invoicePdf: invoice.invoice_pdf,
          description: invoice.description,
          subscription: (invoice as any).subscription || null,
          customer: typeof invoice.customer === "string" ? invoice.customer : "",
          metadata: invoice.metadata || {},
          projectId: projectId,
          projectName: projectName,
        };
      })
    );

    return NextResponse.json({ invoices: transformedInvoices });
  } catch (error: any) {
    console.error("Error fetching invoices:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch invoices" },
      { status: 500 }
    );
  }
}

// POST: Create a one-time invoice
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
    const { userId, items, amount, description, invoiceDescription, projectId, currency = "eur", sendEmail = true } = body;

    // Support both new format (items array) and old format (single amount/description) for backwards compatibility
    let invoiceItems: Array<{ description: string; amount: number }>;
    
    if (items && Array.isArray(items) && items.length > 0) {
      // New format: array of items
      invoiceItems = items;
    } else if (amount && description) {
      // Old format: single amount and description (backwards compatibility)
      invoiceItems = [{ description, amount: parseFloat(amount) }];
    } else {
      return NextResponse.json(
        { error: "userId and items (array) or amount/description are required" },
        { status: 400 }
      );
    }

    if (!userId) {
      return NextResponse.json(
        { error: "userId is required" },
        { status: 400 }
      );
    }

    // Validate items
    for (const item of invoiceItems) {
      if (!item.description || !item.description.trim()) {
        return NextResponse.json(
          { error: "All items must have a description" },
          { status: 400 }
        );
      }
      if (!item.amount || isNaN(item.amount) || item.amount <= 0) {
        return NextResponse.json(
          { error: "All items must have a valid amount greater than 0" },
          { status: 400 }
        );
      }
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

    // Prepare metadata
    const metadata: Record<string, string> = {
      userId: userId,
      createdBy: authResult.session!.user.id,
    };

    // Add projectId to metadata if provided
    if (projectId) {
      metadata.projectId = projectId;
    }

    // Create invoice with multiple items
    const invoice = await createOneTimeInvoice({
      customerId: userData.stripeCustomerId,
      items: invoiceItems.map(item => ({
        description: item.description.trim(),
        amount: Math.round(item.amount * 100), // Convert to cents
      })),
      description: invoiceDescription || description, // Use invoice description if provided, fallback to old description
      currency,
      metadata,
    });

    // Send email if requested
    if (sendEmail) {
      try {
        // Check if user has email notifications enabled
        const userWantsEmail = await shouldSendEmail(userId, 'notifications');
        
        if (userWantsEmail) {
        await sendInvoiceEmail(invoice, userData.email, userData.name);
        }
      } catch (emailError) {
        console.error("Failed to send invoice email:", emailError);
        // Don't fail the request if email fails
      }
    }

    return NextResponse.json({
      success: true,
      invoice: {
        id: invoice.id,
        number: invoice.number,
        status: invoice.status,
        amount: invoice.amount_due,
        currency: invoice.currency,
        hostedInvoiceUrl: invoice.hosted_invoice_url,
      },
    });
  } catch (error: any) {
    console.error("Error creating invoice:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create invoice" },
      { status: 500 }
    );
  }
}

