"use client";

import Image from "next/image";
import { authClient } from "@/lib/auth-client";
import { Loader, Pencil } from "lucide-react";
import SignOutBtn from "../sign-out-btn";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useRef, useState } from "react";

export default function ProfileCard() {

    const { data: session } = authClient.useSession();
    const user = session?.user;

    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isUploading, setIsUploading] = useState(false);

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

    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setIsUploading(true);
            const data = new FormData();
            data.set("file", file);
            const uploadRequest = await fetch("/api/files", {
                method: "POST",
                body: data,
            });

            const signedUrl = await uploadRequest.json();

            await authClient.updateUser({
                image: signedUrl,
            });

            setIsUploading(false);
        }
    }

    return user ? (
        <div className="w-full bg-[var(--dashboard-card)] shadow-md rounded-lg border-[var(--dashboard-card-border)] p-4 space-y-4">
            <div className="flex items-center gap-4 relative bg-white w-fit rounded-full">
                <Image src={user.image || "/avatar-default.svg"} alt="Profile" width={75} height={75} className="rounded-full" />
                <>
                        <input 
                            ref={fileInputRef}
                            type="file" 
                            accept="image/*"
                            className="hidden" 
                            onChange={handleImageChange}
                            disabled={isUploading}
                        />
                        <motion.button 
                            whileHover={{ scale: 1.15 }} 
                            whileTap={{ scale: 0.85 }} 
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isUploading}
                            className="absolute cursor-pointer bottom-0 right-0 bg-primary rounded-full p-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isUploading ? <Loader className="size-3 text-white animate-spin" /> : <Pencil className="size-3 text-white" />}
                        </motion.button>
                    </>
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
                <h4 className="text-sm font-medium">Wachtwoord herstellen</h4>
                <Button className="cursor-pointer w-fit"  onClick={sendForgotPasswordEmail}>Wachtwoord vergeten</Button>
            </div>
            <SignOutBtn />
        </div>
    ) : <Loader className="size-4 animate-spin" />;
}