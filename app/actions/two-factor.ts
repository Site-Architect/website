"use server";

import { db } from "@/lib/db";
import { twoFactorAuth, userSettings } from "@/lib/db/schema";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { logger } from "@/lib/logger";
import speakeasy from "speakeasy";
import QRCode from "qrcode";

/**
 * Generate 2FA secret and QR code
 */
export async function generate2FASecret(): Promise<{
  success: boolean;
  secret?: string;
  qrCode?: string;
  error?: string;
}> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return { success: false, error: "Niet ingelogd" };
    }

    // Generate secret
    const secret = speakeasy.generateSecret({
      name: `Site Architect (${session.user.email})`,
      issuer: "Site Architect",
    });

    // Generate QR code
    const qrCode = await QRCode.toDataURL(secret.otpauth_url || "");

    return {
      success: true,
      secret: secret.base32,
      qrCode,
    };
  } catch (error) {
    logger.error("Error generating 2FA secret", error);
    return { success: false, error: "Fout bij genereren 2FA secret" };
  }
}

/**
 * Verify 2FA token and enable 2FA
 */
export async function verifyAndEnable2FA(
  token: string,
  secret: string
): Promise<{
  success: boolean;
  backupCodes?: string[];
  error?: string;
}> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return { success: false, error: "Niet ingelogd" };
    }

    // Verify token
    const verified = speakeasy.totp.verify({
      secret,
      encoding: "base32",
      token,
      window: 2, // Allow 2 time steps before/after
    });

    if (!verified) {
      return { success: false, error: "Ongeldige code" };
    }

    // Generate backup codes
    const backupCodes: string[] = [];
    for (let i = 0; i < 10; i++) {
      backupCodes.push(
        Array.from({ length: 8 }, () =>
          Math.floor(Math.random() * 10)
        ).join("")
      );
    }

    // Save 2FA data
    const [existing] = await db
      .select()
      .from(twoFactorAuth)
      .where(eq(twoFactorAuth.userId, session.user.id))
      .limit(1);

    if (existing) {
      await db
        .update(twoFactorAuth)
        .set({
          secret,
          backupCodes: JSON.stringify(backupCodes),
          updatedAt: new Date(),
        })
        .where(eq(twoFactorAuth.userId, session.user.id));
    } else {
      await db.insert(twoFactorAuth).values({
        id: crypto.randomUUID(),
        userId: session.user.id,
        secret,
        backupCodes: JSON.stringify(backupCodes),
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    // Enable 2FA in settings
    await db
      .update(userSettings)
      .set({
        twoFactorEnabled: true,
        updatedAt: new Date(),
      })
      .where(eq(userSettings.userId, session.user.id));

    revalidatePath("/klant-portaal/instellingen");

    return {
      success: true,
      backupCodes,
    };
  } catch (error) {
    logger.error("Error enabling 2FA", error);
    return { success: false, error: "Fout bij inschakelen 2FA" };
  }
}

export async function verify2FAToken(
  userId: string,
  token: string
): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const [twoFactor] = await db
      .select()
      .from(twoFactorAuth)
      .where(eq(twoFactorAuth.userId, userId))
      .limit(1);

    if (!twoFactor) {
      return { success: false, error: "2FA niet geconfigureerd" };
    }

    const tokenString = String(token).trim().replace(/\s/g, "");
    
    if (!tokenString || tokenString.length !== 6) {
      logger.warn("Invalid token format", { userId, tokenLength: tokenString.length });
      return { success: false, error: "Token moet 6 cijfers zijn" };
    }
    
    if (!twoFactor.secret) {
      logger.error("2FA secret missing", { userId });
      return { success: false, error: "2FA secret niet gevonden" };
    }
    
    try {
      const verified = speakeasy.totp.verify({
        secret: twoFactor.secret,
        encoding: "base32",
        token: tokenString,
        window: 2,
      });

      if (verified) {
        logger.info("2FA TOTP verification successful", { userId });
        return { success: true };
      }
      
      logger.warn("2FA TOTP verification failed", { 
        userId, 
        tokenLength: tokenString.length,
        secretExists: !!twoFactor.secret,
        secretLength: twoFactor.secret.length
      });
    } catch (verifyError) {
      logger.error("Error during TOTP verification", verifyError, { userId });
      return { success: false, error: "Fout bij verifiëren code" };
    }

    if (twoFactor.backupCodes) {
      try {
        const backupCodes = JSON.parse(twoFactor.backupCodes) as string[];
        const originalToken = String(token).trim();
        const codeIndex = backupCodes.indexOf(originalToken);
        
        if (codeIndex !== -1) {
          backupCodes.splice(codeIndex, 1);
          await db
            .update(twoFactorAuth)
            .set({
              backupCodes: JSON.stringify(backupCodes),
              updatedAt: new Date(),
            })
            .where(eq(twoFactorAuth.userId, userId));

          logger.info("2FA backup code verification successful", { userId });
          return { success: true };
        }
      } catch (parseError) {
        logger.error("Error parsing backup codes", parseError, { userId });
      }
    }

    return { success: false, error: "Ongeldige code" };
  } catch (error) {
    logger.error("Error verifying 2FA token", error);
    return { success: false, error: "Fout bij verifiëren code" };
  }
}

/**
 * Disable 2FA
 */
export async function disable2FA(): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return { success: false, error: "Niet ingelogd" };
    }

    // Remove 2FA data
    await db
      .delete(twoFactorAuth)
      .where(eq(twoFactorAuth.userId, session.user.id));

    // Disable 2FA in settings
    await db
      .update(userSettings)
      .set({
        twoFactorEnabled: false,
        updatedAt: new Date(),
      })
      .where(eq(userSettings.userId, session.user.id));

    revalidatePath("/klant-portaal/instellingen");

    return { success: true };
  } catch (error) {
    logger.error("Error disabling 2FA", error);
    return { success: false, error: "Fout bij uitschakelen 2FA" };
  }
}

/**
 * Get backup codes
 */
export async function getBackupCodes(): Promise<{
  success: boolean;
  backupCodes?: string[];
  error?: string;
}> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return { success: false, error: "Niet ingelogd" };
    }

    const [twoFactor] = await db
      .select()
      .from(twoFactorAuth)
      .where(eq(twoFactorAuth.userId, session.user.id))
      .limit(1);

    if (!twoFactor || !twoFactor.backupCodes) {
      return { success: false, error: "Geen backup codes gevonden" };
    }

    return {
      success: true,
      backupCodes: JSON.parse(twoFactor.backupCodes) as string[],
    };
  } catch (error) {
    logger.error("Error getting backup codes", error);
    return { success: false, error: "Fout bij ophalen backup codes" };
  }
}

