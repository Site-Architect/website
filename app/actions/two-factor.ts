"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { account } from "@/lib/db/schema";
import { and, eq, isNotNull } from "drizzle-orm";
import { headers } from "next/headers";
import { authClient } from "@/lib/auth-client";

/**
 * Check of gebruiker een credential account heeft (met wachtwoord)
 */
export async function checkAccountType(): Promise<{
  success: boolean;
  hasPassword?: boolean;
  isSocialOnly?: boolean;
  providers?: string[];
  error?: string;
}> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return { success: false, error: "Niet ingelogd" };
    }

    // Check voor credential account met wachtwoord
    const credentialAccount = await db
      .select()
      .from(account)
      .where(
        and(
          eq(account.userId, session.user.id),
          eq(account.providerId, "credential"),
          isNotNull(account.password)
        )
      )
      .limit(1);

    // Haal alle providers op voor gebruiker
    const allAccounts = await db
      .select({ providerId: account.providerId })
      .from(account)
      .where(eq(account.userId, session.user.id));

    const providers = allAccounts.map((a) => a.providerId);
    const hasPassword = credentialAccount.length > 0;
    const isSocialOnly = !hasPassword && providers.length > 0;

    return {
      success: true,
      hasPassword,
      isSocialOnly,
      providers,
    };
  } catch (error) {
    console.error("Error checking account type:", error);
    return { success: false, error: "Kon account type niet bepalen" };
  }
}

/**
 * Enable two-factor authenticatie voor de gebruiker
 */
export async function enableTwoFactor(
  password: string
): Promise<{
  success: boolean;
  data?: { totpURI: string; backupCodes: string[]; secret: string };
  error?: string;
}> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return { success: false, error: "Niet ingelogd" };
    }

    // Check account type eerst
    const accountType = await checkAccountType();
    if (!accountType.success || !accountType.hasPassword) {
      return {
        success: false,
        error:
          "2FA kan alleen worden ingeschakeld voor accounts met een wachtwoord. Voeg eerst een wachtwoord toe aan uw account.",
      };
    }

    // Call Better Auth API
    const baseURL = process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const endpoint = `${baseURL}/api/auth/two-factor/enable`;
    const headersList = await headers();
    const cookieHeader = headersList.get("cookie") || "";
    const originHeader = headersList.get("origin") || headersList.get("referer") || baseURL;
    
    console.log("[2FA Enable] Calling endpoint:", endpoint);
    console.log("[2FA Enable] User ID:", session.user.id);
    console.log("[2FA Enable] Has cookie:", !!cookieHeader);
    console.log("[2FA Enable] Origin:", originHeader);

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Origin": originHeader,
        "Referer": originHeader,
        Cookie: cookieHeader,
      },
      body: JSON.stringify({ password }),
    });

    console.log("[2FA Enable] Response status:", response.status);
    console.log("[2FA Enable] Response ok:", response.ok);

    if (!response.ok) {
      let errorData: any = {};
      try {
        const text = await response.text();
        console.log("[2FA Enable] Error response text:", text);
        errorData = text ? JSON.parse(text) : {};
      } catch (parseError) {
        console.error("[2FA Enable] Failed to parse error response:", parseError);
      }
      
      console.error("[2FA Enable] Error details:", {
        status: response.status,
        statusText: response.statusText,
        error: errorData,
      });

      return {
        success: false,
        error: errorData.error || errorData.message || `Kon 2FA niet inschakelen (Status: ${response.status})`,
      };
    }

    let responseData: any;
    try {
      const text = await response.text();
      console.log("[2FA Enable] Success response text:", text);
      responseData = text ? JSON.parse(text) : {};
    } catch (parseError) {
      console.error("[2FA Enable] Failed to parse success response:", parseError);
      return {
        success: false,
        error: "Kon response niet verwerken",
      };
    }

    console.log("[2FA Enable] Parsed response data:", {
      hasTotpURI: !!responseData.totpURI,
      hasBackupCodes: !!responseData.backupCodes,
      hasSecret: !!responseData.secret,
      backupCodesCount: responseData.backupCodes?.length || 0,
    });

    // Better Auth returns { totpURI, backupCodes } at top level
    // Secret may be included separately or can be extracted from totpURI
    if (!responseData.totpURI || !responseData.backupCodes) {
      console.error("[2FA Enable] Missing required fields in response:", responseData);
      return {
        success: false,
        error: "Onvolledige response van server ontvangen",
      };
    }

    // Extract secret from totpURI if not provided separately
    let secret = responseData.secret;
    if (!secret && responseData.totpURI) {
      try {
        const url = new URL(responseData.totpURI);
        secret = url.searchParams.get("secret") || "";
        console.log("[2FA Enable] Extracted secret from totpURI");
      } catch (e) {
        console.warn("[2FA Enable] Could not extract secret from totpURI:", e);
        // Secret is optional for display purposes, we can continue without it
        secret = "";
      }
    }

    return {
      success: true,
      data: {
        totpURI: responseData.totpURI,
        backupCodes: responseData.backupCodes,
        secret: secret || "", // Secret is optional, can be extracted from totpURI if needed
      },
    };
  } catch (error) {
    console.error("Error enabling two-factor:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Kon 2FA niet inschakelen",
    };
  }
}

/**
 * Verifieer TOTP code
 */
export async function verifyTotpCode(
  code: string,
  trustDevice: boolean = true
): Promise<{
  success: boolean;
  verified?: boolean;
  error?: string;
}> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return { success: false, error: "Niet ingelogd" };
    }

    const baseURL = process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const endpoint = `${baseURL}/api/auth/two-factor/verify-totp`;
    const headersList = await headers();
    const cookieHeader = headersList.get("cookie") || "";
    const originHeader = headersList.get("origin") || headersList.get("referer") || baseURL;

    // Ensure code is exactly 6 digits as string
    const formattedCode = code.replace(/\D/g, "").slice(0, 6);
    if (formattedCode.length !== 6) {
      return {
        success: false,
        error: "Code moet precies 6 cijfers bevatten",
      };
    }

    console.log("[2FA Verify] Calling endpoint:", endpoint);
    console.log("[2FA Verify] Code:", formattedCode);
    console.log("[2FA Verify] Code length:", formattedCode.length);
    console.log("[2FA Verify] Trust device:", trustDevice);
    console.log("[2FA Verify] Origin:", originHeader);
    console.log("[2FA Verify] Request body:", JSON.stringify({ code: formattedCode, trustDevice }));

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Origin": originHeader,
        "Referer": originHeader,
        Cookie: cookieHeader,
      },
      body: JSON.stringify({ code: formattedCode, trustDevice }),
    });

    console.log("[2FA Verify] Response status:", response.status);
    console.log("[2FA Verify] Response ok:", response.ok);

    if (!response.ok) {
      let errorData: any = {};
      try {
        const text = await response.text();
        console.log("[2FA Verify] Error response text:", text);
        errorData = text ? JSON.parse(text) : {};
      } catch (parseError) {
        console.error("[2FA Verify] Failed to parse error response:", parseError);
      }

      console.error("[2FA Verify] Error details:", {
        status: response.status,
        error: errorData,
      });

      return {
        success: false,
        error: errorData.error || errorData.message || `Ongeldige TOTP code (Status: ${response.status})`,
      };
    }

    let responseData: any;
    try {
      const text = await response.text();
      console.log("[2FA Verify] Response text:", text);
      responseData = text ? JSON.parse(text) : {};
      console.log("[2FA Verify] Parsed response data:", responseData);
    } catch (parseError) {
      console.error("[2FA Verify] Failed to parse success response:", parseError);
      return {
        success: false,
        error: "Kon response niet verwerken",
      };
    }

    console.log("[2FA Verify] Verification result:", responseData.verified);
    console.log("[2FA Verify] Device trusted:", responseData.deviceTrusted);

    // Better Auth returns { verified: boolean, deviceTrusted?: boolean }
    if (responseData.verified === true) {
      return { success: true, verified: true };
    } else {
      return {
        success: false,
        error: responseData.error || responseData.message || "TOTP code verificatie mislukt",
      };
    }
  } catch (error) {
    console.error("Error verifying TOTP code:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Kon code niet verifiëren",
    };
  }
}

/**
 * Disable two-factor authenticatie voor de gebruiker
 */
export async function disableTwoFactor(
  password: string
): Promise<{
  success: boolean;
  disabled?: boolean;
  error?: string;
}> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return { success: false, error: "Niet ingelogd" };
    }

    // Check account type eerst
    const accountType = await checkAccountType();
    if (!accountType.success || !accountType.hasPassword) {
      return {
        success: false,
        error:
          "2FA kan alleen worden uitgeschakeld voor accounts met een wachtwoord.",
      };
    }

    const baseURL = process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const endpoint = `${baseURL}/api/auth/two-factor/disable`;
    const headersList = await headers();
    const cookieHeader = headersList.get("cookie") || "";
    const originHeader = headersList.get("origin") || headersList.get("referer") || baseURL;

    console.log("[2FA Disable] Calling endpoint:", endpoint);
    console.log("[2FA Disable] User ID:", session.user.id);
    console.log("[2FA Disable] Origin:", originHeader);

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Origin": originHeader,
        "Referer": originHeader,
        Cookie: cookieHeader,
      },
      body: JSON.stringify({ password }),
    });

    console.log("[2FA Disable] Response status:", response.status);

    if (!response.ok) {
      let errorData: any = {};
      try {
        const text = await response.text();
        console.log("[2FA Disable] Error response text:", text);
        errorData = text ? JSON.parse(text) : {};
      } catch (parseError) {
        console.error("[2FA Disable] Failed to parse error response:", parseError);
      }

      console.error("[2FA Disable] Error details:", {
        status: response.status,
        error: errorData,
      });

      return {
        success: false,
        error: errorData.error || errorData.message || `Kon 2FA niet uitschakelen (Status: ${response.status})`,
      };
    }

    let responseData: any;
    try {
      const text = await response.text();
      responseData = text ? JSON.parse(text) : {};
    } catch (parseError) {
      console.error("[2FA Disable] Failed to parse success response:", parseError);
      return {
        success: false,
        error: "Kon response niet verwerken",
      };
    }

    console.log("[2FA Disable] Disable result:", responseData.disabled);

    return { success: true, disabled: responseData.disabled === true };
  } catch (error) {
    console.error("Error disabling two-factor:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Kon 2FA niet uitschakelen",
    };
  }
}

