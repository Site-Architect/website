import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "./db";
import { resend } from "./resend";
import { EmailTemplate } from "@/components/email-template/verify";
import { ResetPasswordTemplate } from "@/components/email-template/reset-password";
import * as schema from '@/lib/db/schema'
import { emailOTP } from "better-auth/plugins"

export const auth = betterAuth({
    database: drizzleAdapter(db, {
        provider: "sqlite",
        schema: schema,
    }),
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
});