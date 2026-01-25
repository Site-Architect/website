"use server";

import { db } from "@/lib/db";
import { newsletterSubscribers } from "@/lib/db/schema";
import { eq, and, lt, sql } from "drizzle-orm";
import { resend } from "@/lib/resend";
import { NewsletterIssueEmail } from "@/components/email-template/newsletter-issue";
import { CustomerRetentionEmail } from "@/components/email-template/customer-retention";
import { logger } from "@/lib/logger";
import { headers } from "next/headers";

/**
 * Send newsletter issue to all subscribers
 */
export async function sendNewsletterIssue(content?: {
  title: string;
  articles: Array<{
    title: string;
    description: string;
    link?: string;
  }>;
  cta?: {
    text: string;
    link: string;
  };
}) {
  try {
    const subscribers = await db
      .select({
        id: newsletterSubscribers.id,
        email: newsletterSubscribers.email,
        name: newsletterSubscribers.name,
        subscribed: newsletterSubscribers.subscribed,
        subscribedAt: newsletterSubscribers.subscribedAt,
        unsubscribedAt: newsletterSubscribers.unsubscribedAt,
        lastEmailSent: newsletterSubscribers.lastEmailSent,
        createdAt: newsletterSubscribers.createdAt,
        updatedAt: newsletterSubscribers.updatedAt,
      })
      .from(newsletterSubscribers)
      .where(eq(newsletterSubscribers.subscribed, true));

    const headersList = await headers();
    const host = headersList.get("host") || "sitearchitect.be";
    const protocol = process.env.NODE_ENV === "production" ? "https" : "http";

    let successCount = 0;
    let errorCount = 0;

    for (const subscriber of subscribers) {
      try {
        const unsubscribeUrl = `${protocol}://${host}/api/newsletter/unsubscribe?email=${encodeURIComponent(subscriber.email)}&token=${subscriber.id}`;

        await resend.emails.send({
          from: "Site Architect <info@mail.sitearchitect.be>",
          to: subscriber.email,
          subject: content?.title || "Nieuwsbrief Update - Site Architect",
          react: NewsletterIssueEmail({
            firstName: subscriber.name || "Klant",
            unsubscribeUrl,
            content,
          }),
        });

        // Update last email sent
        await db
          .update(newsletterSubscribers)
          .set({
            lastEmailSent: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(newsletterSubscribers.id, subscriber.id));

        successCount++;
      } catch (error) {
        logger.error("Error sending newsletter to subscriber", error, {
          email: subscriber.email,
        });
        errorCount++;
      }
    }

    logger.info("Newsletter issue sent", {
      total: subscribers.length,
      success: successCount,
      errors: errorCount,
    });

    return {
      success: true,
      sent: successCount,
      errors: errorCount,
      total: subscribers.length,
    };
  } catch (error) {
    logger.error("Error sending newsletter issue", error);
    return { success: false, error: "Fout bij verzenden nieuwsbrief" };
  }
}

/**
 * Send retention emails to inactive subscribers (haven't received email in 30+ days)
 */
export async function sendRetentionEmails() {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const inactiveSubscribers = await db
      .select({
        id: newsletterSubscribers.id,
        email: newsletterSubscribers.email,
        name: newsletterSubscribers.name,
        subscribed: newsletterSubscribers.subscribed,
        subscribedAt: newsletterSubscribers.subscribedAt,
        unsubscribedAt: newsletterSubscribers.unsubscribedAt,
        lastEmailSent: newsletterSubscribers.lastEmailSent,
        createdAt: newsletterSubscribers.createdAt,
        updatedAt: newsletterSubscribers.updatedAt,
      })
      .from(newsletterSubscribers)
      .where(
        and(
          eq(newsletterSubscribers.subscribed, true),
          sql`(last_email_sent IS NULL OR last_email_sent < ${thirtyDaysAgo.getTime()})`
        )
      );

    const headersList = await headers();
    const host = headersList.get("host") || "sitearchitect.be";
    const protocol = process.env.NODE_ENV === "production" ? "https" : "http";

    let successCount = 0;
    let errorCount = 0;

    for (const subscriber of inactiveSubscribers) {
      try {
        const unsubscribeUrl = `${protocol}://${host}/api/newsletter/unsubscribe?email=${encodeURIComponent(subscriber.email)}&token=${subscriber.id}`;

        // Determine email type based on last email sent
        const lastSent = subscriber.lastEmailSent
          ? new Date(subscriber.lastEmailSent)
          : null;
        const daysSinceLastEmail = lastSent
          ? Math.floor((Date.now() - lastSent.getTime()) / (1000 * 60 * 60 * 24))
          : null;

        let emailType: "inactive" | "tips" | "offer" = "inactive";
        if (daysSinceLastEmail && daysSinceLastEmail > 60) {
          emailType = "offer";
        } else if (daysSinceLastEmail && daysSinceLastEmail > 45) {
          emailType = "tips";
        }

        await resend.emails.send({
          from: "Site Architect <info@mail.sitearchitect.be>",
          to: subscriber.email,
          subject:
            emailType === "offer"
              ? "Speciale aanbieding voor jou! 🎁"
              : emailType === "tips"
              ? "Tips voor een betere website 💡"
              : "We missen je! 👋",
          react: CustomerRetentionEmail({
            firstName: subscriber.name || "Klant",
            type: emailType,
            unsubscribeUrl,
          }),
        });

        // Update last email sent
        await db
          .update(newsletterSubscribers)
          .set({
            lastEmailSent: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(newsletterSubscribers.id, subscriber.id));

        successCount++;
      } catch (error) {
        logger.error("Error sending retention email", error, {
          email: subscriber.email,
        });
        errorCount++;
      }
    }

    logger.info("Retention emails sent", {
      total: inactiveSubscribers.length,
      success: successCount,
      errors: errorCount,
    });

    return {
      success: true,
      sent: successCount,
      errors: errorCount,
      total: inactiveSubscribers.length,
    };
  } catch (error) {
    logger.error("Error sending retention emails", error);
    return { success: false, error: "Fout bij verzenden retention emails" };
  }
}

/**
 * Unsubscribe from newsletter
 */
export async function unsubscribeNewsletter(email: string, token: string) {
  try {
    const subscriber = await db
      .select({
        id: newsletterSubscribers.id,
        email: newsletterSubscribers.email,
        name: newsletterSubscribers.name,
        subscribed: newsletterSubscribers.subscribed,
        subscribedAt: newsletterSubscribers.subscribedAt,
        unsubscribedAt: newsletterSubscribers.unsubscribedAt,
        lastEmailSent: newsletterSubscribers.lastEmailSent,
        createdAt: newsletterSubscribers.createdAt,
        updatedAt: newsletterSubscribers.updatedAt,
      })
      .from(newsletterSubscribers)
      .where(
        and(
          eq(newsletterSubscribers.email, email.toLowerCase().trim()),
          eq(newsletterSubscribers.id, token)
        )
      )
      .limit(1);

    if (subscriber.length === 0) {
      return { success: false, error: "Abonnee niet gevonden" };
    }

    await db
      .update(newsletterSubscribers)
      .set({
        subscribed: false,
        unsubscribedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(newsletterSubscribers.id, token));

    logger.info("Newsletter unsubscribed", { email });

    return { success: true, message: "Je bent uitgeschreven van de nieuwsbrief" };
  } catch (error) {
    logger.error("Error unsubscribing from newsletter", error, { email });
    return { success: false, error: "Fout bij uitschrijven" };
  }
}

