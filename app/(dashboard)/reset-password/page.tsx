"use client";

import { Suspense } from "react";
import AnimationBtn from "@/components/animation";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { redirect, useSearchParams } from "next/navigation";
import { useState } from "react";

function ResetPasswordForm() {
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const searchParams = useSearchParams();
    const token = searchParams.get("token") || "";

    const resetPassword = async () => {
        if (newPassword !== confirmPassword) {
            alert("Wachtwoorden komen niet overeen");
            return;
        }

        const { data, error } = await authClient.resetPassword({
            newPassword: newPassword,
            token: token,
        });

        if (!error) {
            redirect("/inloggen");
        }
    }

    return (
        <div className="flex flex-col items-center justify-center h-screen">
            <div className="flex flex-col gap-2 p-4 bg-[var(--dashboard-card)] rounded-lg shadow-md border-[var(--dashboard-card-border)]">
                <h1 className="text-2xl font-bold">Wachtwoord resetten</h1>
                <p className="text-sm text-muted-foreground">
                    Vul hieronder uw nieuwe wachtwoord in om uw wachtwoord te resetten.
                </p>
                <Input type="password" placeholder="Nieuw wachtwoord" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                <Input type="password" placeholder="Nieuw wachtwoord bevestigen" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                <AnimationBtn disabled={!newPassword || !confirmPassword} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.9 }} onClick={resetPassword} className="w-full cursor-pointer bg-primary text-primary-foreground h-10 rounded-md font-medium">Wachtwoord resetten</AnimationBtn>
            </div>
        </div>
    );
}

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={
            <div className="flex flex-col items-center justify-center h-screen">
                <div className="flex flex-col gap-2 p-4 bg-[var(--dashboard-card)] rounded-lg shadow-md border-[var(--dashboard-card-border)]">
                    <h1 className="text-2xl font-bold">Wachtwoord resetten</h1>
                    <p className="text-sm text-muted-foreground">Laden...</p>
                </div>
            </div>
        }>
            <ResetPasswordForm />
        </Suspense>
    );
}