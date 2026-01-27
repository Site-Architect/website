import { NextRequest, NextResponse } from "next/server";
import { userSettings } from "@/lib/db/schema";
import { db } from "@/lib/db";
import { eq } from "drizzle-orm";

export async function POST(request: NextRequest) {
  try {
    const { userId, token } = await request.json();

    if (!userId || !token) {
      return NextResponse.json(
        { success: false, error: "UserId en token vereist" },
        { status: 400 }
      );
    }

    const [settings] = await db
      .select()
      .from(userSettings)
      .where(eq(userSettings.userId, userId))
      .limit(1);

    if (!settings?.twoFactorEnabled) {
      return NextResponse.json(
        { success: false, error: "2FA niet ingeschakeld" },
        { status: 400 }
      );
    }

    const { verify2FAToken } = await import("@/app/actions/two-factor");
    const result = await verify2FAToken(userId, token);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || "Ongeldige code" },
        { status: 400 }
      );
    }

    const response = NextResponse.json(
      { success: true },
      { status: 200 }
    );
    
    response.cookies.set(`2fa-verified-${userId}`, "true", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 5,
      path: "/",
    });

    return response;
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Server error" },
      { status: 500 }
    );
  }
}

