import { NextRequest, NextResponse } from "next/server";
import { sendRetentionEmails } from "@/app/actions/newsletter";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

/**
 * Send retention emails to inactive subscribers
 * This can be called by a cron job or manually by admin
 */
export async function POST(request: NextRequest) {
  try {
    // Check if it's a cron job (via secret header) or admin
    const authHeader = request.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    // Allow cron job with secret
    if (cronSecret && authHeader === `Bearer ${cronSecret}`) {
      const result = await sendRetentionEmails();
      return NextResponse.json(result);
    }

    // Or require admin authentication
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session || session.user.role !== "admin") {
      return NextResponse.json(
        { error: "Geen toegang" },
        { status: 403 }
      );
    }

    const result = await sendRetentionEmails();
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: "Fout bij verzenden retention emails" },
      { status: 500 }
    );
  }
}

