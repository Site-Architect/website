import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { verify2FAToken } from "@/app/actions/two-factor";
import { userSettings, user } from "@/lib/db/schema";
import { db } from "@/lib/db";
import { eq } from "drizzle-orm";

export async function POST(request: NextRequest) {
  try {
    const { token, email, password, userId } = await request.json();

    if (!token || typeof token !== "string") {
      return NextResponse.json(
        { success: false, error: "Token vereist" },
        { status: 400 }
      );
    }

    let targetUserId: string | null = null;

    if (userId) {
      targetUserId = userId;
    } else if (email && password) {
      const [userRecord] = await db
        .select()
        .from(user)
        .where(eq(user.email, email))
        .limit(1);

      if (!userRecord) {
        return NextResponse.json(
          { success: false, error: "Ongeldige inloggegevens" },
          { status: 401 }
        );
      }

      targetUserId = userRecord.id;
    } else {
      const session = await auth.api.getSession({
        headers: await headers(),
      });

      if (!session?.user) {
        return NextResponse.json(
          { success: false, error: "Niet ingelogd en geen gebruikersgegevens opgegeven" },
          { status: 401 }
        );
      }

      targetUserId = session.user.id;
    }

    if (!targetUserId) {
      return NextResponse.json(
        { success: false, error: "Kon gebruiker niet identificeren" },
        { status: 400 }
      );
    }

    const [settings] = await db
      .select()
      .from(userSettings)
      .where(eq(userSettings.userId, targetUserId))
      .limit(1);

    if (!settings?.twoFactorEnabled) {
      return NextResponse.json(
        { success: true, verified: true },
        { status: 200 }
      );
    }

    const result = await verify2FAToken(targetUserId, token);

    if (result.success) {
      return NextResponse.json(
        { success: true, verified: true, userId: targetUserId },
        { status: 200 }
      );
    } else {
      return NextResponse.json(
        { success: false, error: result.error || "Ongeldige code", verified: false },
        { status: 400 }
      );
    }
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Server error" },
      { status: 500 }
    );
  }
}

