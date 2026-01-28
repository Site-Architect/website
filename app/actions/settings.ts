"use server";

import { db } from "@/lib/db";
import { userSettings } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

export type UserSettings = {
  language: string;
  emailNotifications: boolean;
  projectUpdates: boolean;
  marketingEmails: boolean;
  twoFactorEnabled: boolean;
  sessionTimeout: number;
};

const defaultSettings: UserSettings = {
  language: "nl",
  emailNotifications: true,
  projectUpdates: true,
  marketingEmails: false,
  twoFactorEnabled: false,
  sessionTimeout: 30,
};

/**
 * Haal gebruikersinstellingen op
 */
export async function getUserSettings(): Promise<{ success: boolean; settings?: UserSettings; error?: string }> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return { success: false, error: "Niet ingelogd" };
    }

    const [settings] = await db
      .select()
      .from(userSettings)
      .where(eq(userSettings.userId, session.user.id))
      .limit(1);

    if (!settings) {
      // Maak standaard instellingen aan als ze niet bestaan
      return { success: true, settings: defaultSettings };
    }

    return {
      success: true,
      settings: {
        language: settings.language,
        emailNotifications: settings.emailNotifications,
        projectUpdates: settings.projectUpdates,
        marketingEmails: settings.marketingEmails,
        twoFactorEnabled: settings.twoFactorEnabled,
        sessionTimeout: settings.sessionTimeout,
      },
    };
  } catch (error) {
    console.error("Error fetching user settings:", error);
    return { success: false, error: "Kon instellingen niet ophalen" };
  }
}

/**
 * Sla gebruikersinstellingen op
 */
export async function saveUserSettings(settings: Partial<UserSettings>): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return { success: false, error: "Niet ingelogd" };
    }

    // Valideer sessionTimeout
    if (settings.sessionTimeout !== undefined) {
      if (settings.sessionTimeout < 5 || settings.sessionTimeout > 480) {
        return { success: false, error: "Sessie timeout moet tussen 5 en 480 minuten zijn" };
      }
    }

    // Valideer language
    if (settings.language !== undefined) {
      const validLanguages = ["nl", "en", "fr"];
      if (!validLanguages.includes(settings.language)) {
        return { success: false, error: "Ongeldige taal" };
      }
    }

    // Check of instellingen al bestaan
    const [existing] = await db
      .select()
      .from(userSettings)
      .where(eq(userSettings.userId, session.user.id))
      .limit(1);

    if (existing) {
      // Update bestaande instellingen
      await db
        .update(userSettings)
        .set({
          ...settings,
          updatedAt: new Date(),
        })
        .where(eq(userSettings.userId, session.user.id));
    } else {
      // Maak nieuwe instellingen aan
      await db.insert(userSettings).values({
        id: crypto.randomUUID(),
        userId: session.user.id,
        language: settings.language ?? defaultSettings.language,
        emailNotifications: settings.emailNotifications ?? defaultSettings.emailNotifications,
        projectUpdates: settings.projectUpdates ?? defaultSettings.projectUpdates,
        marketingEmails: settings.marketingEmails ?? defaultSettings.marketingEmails,
        twoFactorEnabled: settings.twoFactorEnabled ?? defaultSettings.twoFactorEnabled,
        sessionTimeout: settings.sessionTimeout ?? defaultSettings.sessionTimeout,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    revalidatePath("/klant-portaal/instellingen");

    return { success: true };
  } catch (error) {
    console.error("Error saving user settings:", error);
    return { success: false, error: "Kon instellingen niet opslaan" };
  }
}

