"use client";

import Image from "next/image";
import { authClient } from "@/lib/auth-client";
import { Loader } from "lucide-react";
import SignOutBtn from "../sign-out-btn";
import { Button } from "@/components/ui/button";

export default function ProfileCard() {

    const { data: session } = authClient.useSession();
    const user = session?.user;

    const sendVerificationEmail = async () => {

        if (!user) {
            return;
        }

        const { data, error } = await authClient.sendVerificationEmail({
            email: user.email,
        });

        console.log(data, error);
    }

    const sendForgotPasswordEmail = async () => {
        if (!user) {
            return;
        }

        const { data, error } = await authClient.requestPasswordReset({
            email: user?.email || "",
            redirectTo: `http://localhost:3000/reset-password`,
        });

        console.log(data, error);
    }

    return user ? (
        <div className="w-full bg-[var(--dashboard-card)] shadow-md rounded-lg border-[var(--dashboard-card-border)] p-4 space-y-4">
            <div className="flex items-center gap-4">
                <Image src={user.image || ""} alt="Profile" width={75} height={75} className="rounded-full" />
            </div>
            <div className="space-y-1">
                <h2 className="text-2xl font-semibold">{user.name}</h2>
                <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
            <div className="">
                <h4 className="text-sm font-medium">Email verificatie</h4>
                {
                    user.emailVerified ? (
                        <p className="text-sm text-muted-foreground">Email geverifieerd</p>
                    ) : (
                        <Button onClick={sendVerificationEmail}>Verifieer je email</Button>
                    )
                }
            </div>
            <div className="flex flex-col gap-2">
                <h4 className="text-sm font-medium">Wachtwoord vergeten</h4>
                <Button className="cursor-pointer w-fit"  onClick={sendForgotPasswordEmail}>Wachtwoord vergeten</Button>
            </div>
            <SignOutBtn />
        </div>
    ) : <Loader className="size-4 animate-spin" />;
}