import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "./db";
import { resend } from "./resend";
import { EmailTemplate } from "@/components/email-template/verify";

export const auth = betterAuth({
    database: drizzleAdapter(db, {
        provider: "sqlite",
    }),
    emailAndPassword: {
        enabled: true,
        requireEmailVerification: true,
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
});