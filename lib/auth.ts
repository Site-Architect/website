import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "./db";
import { resend } from "./resend";
import { EmailTemplate } from "@/components/email-template/verify";
import { ResetPasswordTemplate } from "@/components/email-template/reset-password";
import * as schema from '@/lib/db/schema'
import { emailOTP } from "better-auth/plugins"
import stripe from "./stripe";
import { user as userTable } from "./db/schema";
import { eq } from "drizzle-orm";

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

            const { data, error } = await resend.emails.send({
                from: 'Site Architect <info@mail.sitearchitect.be>',
                to: [user.email],
                subject: 'Reset uw wachtwoord',
                react: ResetPasswordTemplate({ firstName: user.name, url }),
            });

            console.log("sendResetPassword", data, error);
        },
        onPasswordReset: async ({ user }, request) => {
            // your logic here
            console.log(`Password for user ${user.email} has been reset.`);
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
                if (type === "forget-password") {
                    console.log(email, otp, type);
                }
			}
		}),
    ],
    emailVerification: {
        sendVerificationEmail: async ( { user, url, token }, request) => {

            const { data, error } = await resend.emails.send({
                from: 'Site Architect <info@mail.sitearchitect.be>',
                to: [user.email],
                subject: 'Verifieer je emailadres',
                react: EmailTemplate({ firstName: user.name, url }),
            });

            console.log(data, error);
        },
    },
    baseURL: process.env.BETTER_AUTH_URL, 
    socialProviders: {
        google: { 
            clientId: process.env.GOOGLE_CLIENT_ID as string, 
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string, 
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

                        console.log(`Stripe customer created for user ${newUser.email}: ${customer.id}`);
                    } catch (error) {
                        console.error(`Failed to create Stripe customer for user ${newUser.email}:`, error);
                        // Don't throw - user creation should still succeed even if Stripe fails
                    }
                },
            },
        },
        session: {
            create: {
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

                            console.log(`Stripe customer created for existing user ${userWithStripe.email}: ${customer.id}`);
                        }
                    } catch (error) {
                        console.error(`Failed to create Stripe customer for existing user:`, error);
                        // Don't throw - login should still succeed even if Stripe fails
                    }
                },
            },
        },
    },
});