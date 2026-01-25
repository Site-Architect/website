"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { IconLoader2, IconCircleCheck, IconMail } from "@tabler/icons-react";
import Link from "next/link";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [emailSent, setEmailSent] = useState(false);

    // Test toast on mount to verify Toaster is working
    useEffect(() => {
        console.log("=== FORGOT PASSWORD PAGE MOUNTED ===");
        console.log("Component mounted, testing toast...");
        
        // Check if toast function exists
        console.log("toast function exists:", typeof toast === 'function');
        console.log("toast object:", toast);
        
        // Try multiple times with different delays
        const timers = [
            setTimeout(() => {
                console.log("=== CALLING TOAST.INFO (IMMEDIATE) ===");
                try {
                    toast.info("Test 1 - Direct", {
                        description: "Directe test toast",
                        duration: 5000,
                    });
                    console.log("toast.info called successfully");
                } catch (error) {
                    console.error("Error calling toast.info:", error);
                }
            }, 100),
            setTimeout(() => {
                console.log("=== CALLING TOAST.INFO (DELAYED) ===");
                try {
                    toast.info("Test 2 - Delayed", {
                        description: "Delayed test toast",
                        duration: 5000,
                    });
                    console.log("toast.info (delayed) called successfully");
                } catch (error) {
                    console.error("Error calling toast.info (delayed):", error);
                }
            }, 500),
            setTimeout(() => {
                console.log("=== CALLING TOAST.SUCCESS (TEST) ===");
                try {
                    toast.success("Test 3 - Success", {
                        description: "Success test toast",
                        duration: 5000,
                    });
                    console.log("toast.success (test) called successfully");
                } catch (error) {
                    console.error("Error calling toast.success (test):", error);
                }
            }, 1000),
        ];
        return () => timers.forEach(timer => clearTimeout(timer));
    }, []);

    const sendForgotPasswordEmail = async () => {
        if (!email || !email.includes("@")) {
            console.log("Invalid email, showing error toast");
            toast.error("Ongeldig e-mailadres", {
                description: "Voer een geldig e-mailadres in",
                duration: 3000,
            });
            return;
        }

        setIsLoading(true);
        
        try {
            const result = await authClient.requestPasswordReset({
                email: email,
                redirectTo: `${window.location.origin}/reset-password`,
            });

            console.log("Password reset response", result);

            // Better Auth kan verschillende response structuren hebben
            // Soms: { data, error }
            // Soms: { status, message } of andere formaten
            // We checken op verschillende manieren voor errors
            
            let hasError = false;
            let errorMessage = "Er is een fout opgetreden. Probeer het later opnieuw.";
            
            if (result && typeof result === 'object') {
                // Check voor { error } structuur
                if ('error' in result && result.error) {
                    hasError = true;
                    if (typeof result.error === 'object' && result.error !== null && 'message' in result.error) {
                        errorMessage = (result.error as { message: string }).message;
                    }
                }
                // Check voor { status: false } of andere error indicatoren
                else if ('status' in result && result.status === false) {
                    hasError = true;
                    if ('message' in result && typeof result.message === 'string') {
                        errorMessage = result.message;
                    }
                }
            }
            
            if (hasError) {
                console.log("Has error, showing error toast");
                toast.error("Fout bij verzenden e-mail", {
                    description: errorMessage,
                    duration: 4000,
                });
            } else {
                // Altijd success tonen (security best practice - niet verklappen of email bestaat)
                // Toon toast DIRECT - ongeacht response structuur
                console.log("=== ABOUT TO CALL TOAST.SUCCESS ===");
                console.log("Response was successful, showing toast...");
                
                // Force toast to show - try multiple times if needed
                const showToast = () => {
                    console.log("=== CALLING TOAST.SUCCESS NOW ===");
                    try {
                        toast.success("E-mail verzonden", {
                            description: "Als dit e-mailadres bij ons bekend is, ontvangt u een link om uw wachtwoord te resetten.",
                            duration: 5000,
                        });
                        console.log("=== TOAST.SUCCESS CALLED SUCCESSFULLY ===");
                    } catch (error) {
                        console.error("=== ERROR CALLING TOAST.SUCCESS ===", error);
                    }
                };
                
                // Show immediately
                showToast();
                
                // Also try after a small delay to ensure Toaster is ready
                setTimeout(showToast, 50);
                setTimeout(showToast, 100);
                setTimeout(showToast, 200);
                
                // Wacht even zodat de toast zichtbaar is voordat we naar success scherm gaan
                setTimeout(() => {
                    console.log("=== SETTING EMAILSENT TO TRUE ===");
                    setEmailSent(true);
                }, 1000); // Increased delay to give toast time to appear
            }
        } catch (error) {
            console.error("Exception occurred", error);
            toast.error("Fout bij verzenden e-mail", {
                description: error instanceof Error ? error.message : "Er is een fout opgetreden. Probeer het later opnieuw.",
                duration: 4000,
            });
        } finally {
            setIsLoading(false);
        }
    }

    if (emailSent) {
        return (
            <div className="flex flex-col items-center justify-center h-screen px-4">
                <div className="flex flex-col gap-4 p-6 bg-[var(--dashboard-card)] rounded-lg shadow-md border-[var(--dashboard-card-border)] max-w-md w-full">
                    <div className="flex items-center justify-center w-16 h-16 mx-auto rounded-full bg-green-100 dark:bg-green-900/20">
                        <IconCircleCheck className="size-8 text-green-600 dark:text-green-400" />
                    </div>
                    <div className="text-center space-y-2">
                        <h1 className="text-2xl font-bold">E-mail verzonden!</h1>
                        <p className="text-sm text-muted-foreground">
                            Als het e-mailadres <strong>{email}</strong> bij ons bekend is, ontvangt u binnen enkele minuten een e-mail met een link om uw wachtwoord te resetten.
                        </p>
                        <div className="pt-4 space-y-2">
                            <p className="text-xs text-muted-foreground">
                                <IconMail className="size-4 inline mr-1" />
                                Controleer ook uw spam/junk folder
                            </p>
                            <p className="text-xs text-muted-foreground">
                                De link is 1 uur geldig
                            </p>
                        </div>
                    </div>
                    <div className="pt-4 flex flex-col gap-2">
                        <Link
                            href="/inloggen"
                            className="text-center text-sm text-primary hover:underline"
                        >
                            Terug naar inloggen
                        </Link>
                        <button
                            onClick={() => {
                                setEmailSent(false);
                                setEmail("");
                            }}
                            className="text-center text-sm text-muted-foreground hover:text-foreground"
                        >
                            Opnieuw proberen
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center justify-center h-screen px-4">
            <div className="flex flex-col gap-4 p-6 bg-[var(--dashboard-card)] rounded-lg shadow-md border-[var(--dashboard-card-border)] max-w-md w-full">
                <div className="space-y-2">
                    <h1 className="text-2xl font-bold">Wachtwoord vergeten</h1>
                    <p className="text-sm text-muted-foreground">
                        Vul hieronder uw e-mailadres in om een wachtwoord reset link te ontvangen.
                    </p>
                </div>
                <div className="space-y-3">
                    <Input 
                        type="email" 
                        placeholder="Uw e-mailadres" 
                        value={email} 
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={isLoading}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && email && !isLoading) {
                                sendForgotPasswordEmail();
                            }
                        }}
                    />
                    <Button
                        type="button"
                        disabled={!email || isLoading}
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            console.log("Button clicked, calling sendForgotPasswordEmail");
                            sendForgotPasswordEmail();
                        }}
                        className="w-full cursor-pointer bg-primary text-primary-foreground h-10 rounded-md font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {isLoading ? (
                            <>
                                <IconLoader2 className="size-4 animate-spin" />
                                Verzenden...
                            </>
                        ) : (
                            "Verstuur reset link"
                        )}
                    </Button>
                </div>
                <div className="pt-2">
                    <Link
                        href="/inloggen"
                        className="text-sm text-muted-foreground hover:text-foreground text-center block"
                    >
                        Terug naar inloggen
                    </Link>
                </div>
            </div>
        </div>
    );
}
