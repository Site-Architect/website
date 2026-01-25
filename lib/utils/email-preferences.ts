"use server";

import { db } from "@/lib/db";
import { userSettings } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

/**
 * Check if an email should be sent based on user preferences
 * @param userId - The user ID to check preferences for
 * @param emailType - The type of email: 'notifications', 'projectUpdates', or 'marketing'
 * @returns true if email should be sent, false otherwise
 */
export async function shouldSendEmail(
  userId: string,
  emailType: 'notifications' | 'projectUpdates' | 'marketing'
): Promise<boolean> {
  try {
    const [settings] = await db
      .select()
      .from(userSettings)
      .where(eq(userSettings.userId, userId))
      .limit(1);

    // If no settings exist, use defaults (allow all emails)
    if (!settings) {
      return true;
    }

    switch (emailType) {
      case 'notifications':
        return settings.emailNotifications;
      case 'projectUpdates':
        return settings.projectUpdates;
      case 'marketing':
        return settings.marketingEmails;
      default:
        return true; // Default to allowing emails if type is unknown
    }
  } catch (error) {
    console.error("Error checking email preferences:", error);
    // On error, default to allowing emails to ensure important emails aren't blocked
    return true;
  }
}

