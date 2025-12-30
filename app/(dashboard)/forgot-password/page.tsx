"use client";

import AnimationBtn from "@/components/animation";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { redirect } from "next/navigation";
import { useState } from "react";

export default function ForgotPasswordPage() {

    const [email, setEmail] = useState("");

    const sendForgotPasswordEmail = async () => {

        const { data, error } = await authClient.requestPasswordReset({
            email: email,
            redirectTo: `http://localhost:3000/reset-password`,
        });

        if (!error) {
            redirect("/inloggen");
        }
    }

    return (
        <div className="flex flex-col items-center justify-center h-screen">
            <div className="flex flex-col gap-2 p-4 bg-[var(--dashboard-card)] rounded-lg shadow-md border-[var(--dashboard-card-border)]">
                <h1 className="text-2xl font-bold">Wachtwoord vergeten</h1>
                <p className="text-sm text-muted-foreground">
                    Vul hieronder uw emailadres in om uw wachtwoord te resetten.
                </p>
                <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
                <AnimationBtn disabled={!email} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.9 }} onClick={sendForgotPasswordEmail} className="w-full cursor-pointer bg-primary text-primary-foreground h-10 rounded-md font-medium">Wachtwoord vergeten</AnimationBtn>
            </div>
           
        </div>
    )
}