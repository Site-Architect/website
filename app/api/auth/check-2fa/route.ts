import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { userSettings } from "@/lib/db/schema";
import { db } from "@/lib/db";
import { eq } from "drizzle-orm";

export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return NextResponse.json(
        { requires2FA: false },
        { status: 200 }
      );
    }

    // Check if 2FA is enabled
    const [settings] = await db
      .select()
      .from(userSettings)
      .where(eq(userSettings.userId, session.user.id))
      .limit(1);

    return NextResponse.json(
      { requires2FA: settings?.twoFactorEnabled || false },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error checking 2FA:", error);
    return NextResponse.json(
      { requires2FA: false },
      { status: 200 }
    );
  }
}

