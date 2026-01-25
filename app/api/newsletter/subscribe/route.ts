"use server";

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { newsletterSubscribers } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { resend } from "@/lib/resend";
import { NewsletterWelcomeEmail } from "@/components/email-template/newsletter-welcome";
import { logger } from "@/lib/logger";
import crypto from "crypto";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, name } = body;

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Geldig e-mailadres is vereist" },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check if already subscribed
    const existing = await db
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
      .where(eq(newsletterSubscribers.email, normalizedEmail))
      .limit(1);

    if (existing.length > 0) {
      const subscriber = existing[0];
      
      // If unsubscribed, resubscribe them
      if (!subscriber.subscribed) {
        await db
          .update(newsletterSubscribers)
          .set({
            subscribed: true,
            subscribedAt: new Date(),
            unsubscribedAt: null,
            updatedAt: new Date(),
          })
          .where(eq(newsletterSubscribers.email, normalizedEmail));

        // Send welcome back email
        try {
          await resend.emails.send({
            from: "Site Architect <info@mail.sitearchitect.be>",
            to: normalizedEmail,
            subject: "Welkom terug bij Site Architect! 🎉",
            react: NewsletterWelcomeEmail({
              firstName: name || subscriber.name || "Klant",
              isResubscribe: true,
            }),
          });
        } catch (emailError) {
          logger.error("Error sending resubscribe email", emailError, { email: normalizedEmail });
        }

        return NextResponse.json({
          success: true,
          message: "Je bent opnieuw ingeschreven voor onze nieuwsbrief!",
        });
      }

      return NextResponse.json(
        { error: "Dit e-mailadres is al ingeschreven" },
        { status: 400 }
      );
    }

    // Create new subscriber
    const id = crypto.randomUUID();
    await db.insert(newsletterSubscribers).values({
      id,
      email: normalizedEmail,
      name: name || null,
      subscribed: true,
      subscribedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Send welcome email
    try {
      await resend.emails.send({
        from: "Site Architect <info@mail.sitearchitect.be>",
        to: normalizedEmail,
        subject: "Welkom bij Site Architect! 🎉",
        react: NewsletterWelcomeEmail({
          firstName: name || "Klant",
          isResubscribe: false,
        }),
      });
    } catch (emailError) {
      logger.error("Error sending welcome email", emailError, { email: normalizedEmail });
      // Don't fail the subscription if email fails
    }

    logger.info("Newsletter subscription created", { email: normalizedEmail });

    return NextResponse.json({
      success: true,
      message: "Je bent succesvol ingeschreven voor onze nieuwsbrief!",
    });
  } catch (error: any) {
    logger.error("Error subscribing to newsletter", error);
    
    if (error.message?.includes("UNIQUE constraint")) {
      return NextResponse.json(
        { error: "Dit e-mailadres is al ingeschreven" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Er is een fout opgetreden bij het inschrijven" },
      { status: 500 }
    );
  }
}

