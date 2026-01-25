import { NextRequest, NextResponse } from "next/server";
import { sendNewsletterIssue } from "@/app/actions/newsletter";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

/**
 * Send newsletter issue to all subscribers
 * Admin only
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session || session.user.role !== "admin") {
      return NextResponse.json(
        { error: "Geen toegang" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const content = body.content;

    const result = await sendNewsletterIssue(content);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: "Fout bij verzenden nieuwsbrief" },
      { status: 500 }
    );
  }
}

