import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "./db";
import { resend } from "./resend";
import { EmailTemplate } from "@/components/email-template/verify";
import { ResetPasswordTemplate } from "@/components/email-template/reset-password";
import { OTPTemplate } from "@/components/email-template/otp";
import * as schema from '@/lib/db/schema'
import { emailOTP } from "better-auth/plugins"
import stripe from "./stripe";
import { user as userTable, userSettings } from "./db/schema";
import { eq } from "drizzle-orm";
import { logger } from "./logger";

export const auth = betterAuth({
    database: drizzleAdapter(db, {
        provider: "sqlite",
        schema: schema,
    }),
    experimental: {
        joins: false, // Disable experimental joins to avoid fallback join errors
    },
    emailAndPassword: {
        enabled: true,
        requireEmailVerification: false,
        sendResetPassword: async ({user, url, token}, request) => {
            try {
                const { data, error } = await resend.emails.send({
                    from: 'Site Architect <info@mail.sitearchitect.be>',
                    to: [user.email],
                    subject: 'Reset uw wachtwoord',
                    react: ResetPasswordTemplate({ firstName: user.name, url }),
                });

                if (error) {
                    logger.error("Failed to send password reset email", error, { userId: user.id, email: user.email });
                }
            } catch (error) {
                logger.error("Error in sendResetPassword", error, { userId: user.id, email: user.email });
            }
        },
        onPasswordReset: async ({ user }, request) => {
            logger.info("Password reset completed", { userId: user.id, email: user.email });
        }
    },
    user: {
        additionalFields: {
            role: {
                type: "string",
                required: false,
                defaultValue: "user",
                input: false
            },
            stripeCustomerId: {
                type: "string",
                required: false,
                input: false
            },
        },
    },
    plugins: [
		emailOTP({
			async sendVerificationOTP({ email, otp, type }) {
                try {
                    const userRecord = await db
                        .select()
                        .from(userTable)
                        .where(eq(userTable.email, email))
                        .limit(1);

                    const firstName = userRecord.length > 0 ? userRecord[0].name : "Gebruiker";
                    const subject = type === "forget-password" 
                        ? "Wachtwoord Reset Code" 
                        : "Verificatie Code";

                    const { data, error } = await resend.emails.send({
                        from: 'Site Architect <info@mail.sitearchitect.be>',
                        to: [email],
                        subject: subject,
                        react: OTPTemplate({ firstName, otp, type }),
                    });

                    if (error) {
                        logger.error("Failed to send OTP email", error, { email });
                    }
                } catch (error) {
                    logger.error("Error sending OTP email", error, { email });
                }
			}
		}),
    ],
    emailVerification: {
        sendVerificationEmail: async ( { user, url, token }, request) => {
            try {
                const { data, error } = await resend.emails.send({
                    from: 'Site Architect <info@mail.sitearchitect.be>',
                    to: [user.email],
                    subject: 'Verifieer je emailadres',
                    react: EmailTemplate({ firstName: user.name, url }),
                });

                if (error) {
                    logger.error("Failed to send verification email", error, { userId: user.id, email: user.email });
                }
            } catch (error) {
                logger.error("Error sending verification email", error, { userId: user.id, email: user.email });
            }
        },
    },
    baseURL: process.env.BETTER_AUTH_URL, 
    socialProviders: {
        google: { 
            clientId: process.env.GOOGLE_CLIENT_ID as string, 
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
            callbackURL: "/klant-portaal/auth-callback", 
        }, 
    },
    databaseHooks: {
        user: {
            create: {
                after: async (newUser, ctx) => {
                    try {
                        // Create Stripe customer
                        const customer = await stripe.customers.create({
                            email: newUser.email,
                            name: newUser.name,
                            metadata: {
                                userId: newUser.id,
                            },
                        });

                        // Save Stripe customer ID to database using internal adapter
                        if (ctx?.context?.internalAdapter) {
                            await ctx.context.internalAdapter.updateUser(newUser.id, {
                                stripeCustomerId: customer.id,
                            });
                        } else {
                            // Fallback: update database directly if internal adapter is not available
                            await db.update(userTable)
                                .set({ stripeCustomerId: customer.id })
                                .where(eq(userTable.id, newUser.id));
                        }

                        logger.info("Stripe customer created", { userId: newUser.id, email: newUser.email, customerId: customer.id });
                    } catch (error) {
                        logger.error("Failed to create Stripe customer", error, { userId: newUser.id, email: newUser.email });
                        // Don't throw - user creation should still succeed even if Stripe fails
                    }
                },
            },
        },
        session: {
            create: {
                before: async (sessionData, ctx) => {
                    try {
                        const [settings] = await db
                            .select()
                            .from(userSettings)
                            .where(eq(userSettings.userId, sessionData.userId))
                            .limit(1);

                        // Check if 2FA is required
                        if (settings?.twoFactorEnabled) {
                            // Check if 2FA has been verified via cookie (for Google login)
                            const request = ctx?.context?.request;
                            if (request) {
                                const cookies = request.headers.get("cookie") || "";
                                const verifiedCookie = cookies.includes(`2fa-verified-${sessionData.userId}=true`);
                                
                                // If 2FA is required but not verified, don't create session
                                // This will be handled by the callback page
                                if (!verifiedCookie) {
                                    // Allow session creation - callback page will handle 2FA check
                                }
                            }
                        }

                        const timeoutMinutes = settings?.sessionTimeout ?? 30;
                        const expiresAt = new Date();
                        expiresAt.setMinutes(expiresAt.getMinutes() + timeoutMinutes);
                        sessionData.expiresAt = expiresAt;
                    } catch (error) {
                        logger.error("Error setting custom session timeout", error, { userId: sessionData.userId });
                    }
                },
                after: async (session, ctx) => {
                    try {
                        // Get the user from the session using internal adapter
                        if (!ctx?.context?.internalAdapter) {
                            return;
                        }

                        const user = await ctx.context.internalAdapter.findUserById(session.userId);
                        
                        if (!user) {
                            return;
                        }

                        // Check if user already has a Stripe customer ID
                        const userWithStripe = user as typeof user & { stripeCustomerId?: string | null };
                        if (!userWithStripe.stripeCustomerId) {
                            // Create Stripe customer for existing user
                            const customer = await stripe.customers.create({
                                email: userWithStripe.email,
                                name: userWithStripe.name,
                                metadata: {
                                    userId: userWithStripe.id,
                                },
                            });

                            // Save Stripe customer ID to database using internal adapter
                            await ctx.context.internalAdapter.updateUser(userWithStripe.id, {
                                stripeCustomerId: customer.id,
                            });

                            logger.info("Stripe customer created for existing user", { userId: userWithStripe.id, email: userWithStripe.email, customerId: customer.id });
                        }
                    } catch (error) {
                        logger.error("Failed to create Stripe customer for existing user", error, { userId: session.userId });
                        // Don't throw - login should still succeed even if Stripe fails
                    }
                },
            },
        },
    },
});