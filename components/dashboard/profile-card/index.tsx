"use client";

import Image from "next/image";
import { authClient } from "@/lib/auth-client";
import { Loader, Pencil } from "lucide-react";
import SignOutBtn from "../sign-out-btn";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { useRef, useState } from "react";
import { toast } from "sonner";

export default function ProfileCard() {

    const { data: session } = authClient.useSession();
    const user = session?.user;

    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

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

        try {
            const result = await authClient.requestPasswordReset({
                email: user?.email || "",
                redirectTo: `${window.location.origin}/reset-password`,
            });

            console.log("Password reset response", result);

            // Check for error
            const hasError = result && typeof result === 'object' && 'error' in result && result.error;
            
            if (hasError) {
                const errorMessage = result.error && typeof result.error === 'object' && 'message' in result.error
                    ? (result.error as { message: string }).message
                    : "Er is een fout opgetreden. Probeer het later opnieuw.";
                
                toast.error("Fout bij verzenden e-mail", {
                    description: errorMessage,
                    duration: 4000,
                });
            } else {
                // Altijd success tonen (security best practice - niet verklappen of email bestaat)
                toast.success("E-mail verzonden", {
                    description: "Als dit e-mailadres bij ons bekend is, ontvangt u een link om uw wachtwoord te resetten.",
                    duration: 5000,
                });
            }
        } catch (error) {
            console.error("Exception occurred", error);
            toast.error("Fout bij verzenden e-mail", {
                description: error instanceof Error ? error.message : "Er is een fout opgetreden. Probeer het later opnieuw.",
                duration: 4000,
            });
        }
    }

    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setIsUploading(true);
            setUploadProgress(0);

            try {
                // Upload file with progress tracking
                const formData = new FormData();
                formData.set("file", file);

                const xhr = new XMLHttpRequest();

                // Track upload progress
                xhr.upload.addEventListener("progress", (event) => {
                    if (event.lengthComputable) {
                        const percentComplete = (event.loaded / event.total) * 100;
                        setUploadProgress(Math.round(percentComplete));
                    }
                });

                // Handle completion
                const signedUrl = await new Promise<string>((resolve, reject) => {
                    xhr.addEventListener("load", () => {
                        if (xhr.status === 200) {
                            try {
                                const response = JSON.parse(xhr.responseText);
                                resolve(response);
                            } catch (error) {
                                reject(new Error("Failed to parse response"));
                            }
                        } else {
                            reject(new Error(`Upload failed with status ${xhr.status}`));
                        }
                    });

                    xhr.addEventListener("error", () => {
                        reject(new Error("Upload failed"));
                    });

                    xhr.open("POST", "/api/files");
                    xhr.send(formData);
                });

                setUploadProgress(100);

                // Update user image
                await authClient.updateUser({
                    image: signedUrl,
                });

                // Refresh session to get updated user data
                await authClient.getSession();
            } catch (error) {
                console.error("Error uploading image:", error);
                alert("Fout bij het uploaden van de afbeelding");
            } finally {
                setIsUploading(false);
                setUploadProgress(0);
            }
        }
    }

    return user ? (
        <Card className="w-full">
            <CardContent className="p-4 space-y-4">
                <div className="space-y-2">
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
                    {isUploading && (
                        <div className="w-full max-w-[75px] space-y-1">
                            <Progress value={uploadProgress} className="h-2" />
                            <p className="text-xs text-muted-foreground text-center">{uploadProgress}%</p>
                        </div>
                    )}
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
            </CardContent>
        </Card>
    ) : <Loader className="size-4 animate-spin" />;
}