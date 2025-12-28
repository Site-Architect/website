import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "./db";
import { resend } from "./resend";
import { EmailTemplate } from "@/components/email-template/verify";
import * as schema from '@/lib/db/schema'

export const auth = betterAuth({
    database: drizzleAdapter(db, {
        provider: "sqlite",
        schema: schema,
    }),
    emailAndPassword: {
        enabled: true,
        requireEmailVerification: true,
    },
    user: {
        additionalFields: {
            role: {
                type: "string",
                required: false,
                defaultValue: "user",
                input: false
            },
        },
    },
    emailVerification: {
        sendVerificationEmail: async ( { user, url, token }, request) => {
            const { data, error } = await resend.emails.send({
                from: 'Acme <info@sitearchitect.be>',
                to: [user.email],
                subject: 'Verifieer je emailadres',
                react: EmailTemplate({ firstName: user.name, url }),
            });
        },
    },
    baseURL: process.env.BETTER_AUTH_URL, 
    socialProviders: {
        google: { 
            clientId: process.env.GOOGLE_CLIENT_ID as string, 
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string, 
        }, 
    },
});