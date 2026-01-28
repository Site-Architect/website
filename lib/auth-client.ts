"use client";

import { createAuthClient } from "better-auth/react"
import { emailOTPClient, twoFactorClient } from "better-auth/client/plugins"

// Dynamisch baseURL bepalen - gebruikt automatisch de huidige origin
// Dit werkt in zowel development (localhost:3000) als productie
export const authClient = createAuthClient({
    baseURL: typeof window !== 'undefined' 
        ? window.location.origin 
        : process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000",
    plugins: [
        emailOTPClient(),
        twoFactorClient(),
    ],
})