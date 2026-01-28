"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Bell, Shield, Globe, Save, Loader2, Info } from "lucide-react";
import { toast } from "sonner";
import { getUserSettings, saveUserSettings } from "@/app/actions/settings";
import { checkAccountType } from "@/app/actions/two-factor";
import { authClient } from "@/lib/auth-client";
import TwoFactorSetup from "./two-factor-setup";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function Settings() {
    const { data: authSession } = authClient.useSession();
    const currentSessionToken =
        (authSession as any)?.session?.token ||
        (authSession as any)?.token;
    const [emailNotifications, setEmailNotifications] = useState(true);
    const [projectUpdates, setProjectUpdates] = useState(true);
    const [marketingEmails, setMarketingEmails] = useState(false);
    const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
    const [language, setLanguage] = useState("nl");
    const [sessionTimeout, setSessionTimeout] = useState(30);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [sessionTimeoutError, setSessionTimeoutError] = useState<string | null>(null);
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
    const [originalSettings, setOriginalSettings] = useState<{
        emailNotifications: boolean;
        projectUpdates: boolean;
        marketingEmails: boolean;
        twoFactorEnabled: boolean;
        language: string;
        sessionTimeout: number;
    } | null>(null);
    const [hasPassword, setHasPassword] = useState<boolean | null>(null);
    const [isSocialOnly, setIsSocialOnly] = useState(false);
    const [accountProviders, setAccountProviders] = useState<string[]>([]);
    const [isCheckingAccountType, setIsCheckingAccountType] = useState(true);
    const [showSetupDialog, setShowSetupDialog] = useState(false);
    const [showDisableDialog, setShowDisableDialog] = useState(false);
    const [disablePassword, setDisablePassword] = useState("");
    const [isDisabling, setIsDisabling] = useState(false);
    const [sessions, setSessions] = useState<any[]>([]);
    const [isLoadingSessions, setIsLoadingSessions] = useState(false);
    const [isRevokingSession, setIsRevokingSession] = useState<string | null>(null);
    const [isReauthing, setIsReauthing] = useState(false);

    useEffect(() => {
        loadSettings();
        checkAccount();
        loadSessions();
    }, []);

    const checkAccount = async () => {
        setIsCheckingAccountType(true);
        try {
            const result = await checkAccountType();
            if (result.success) {
                setHasPassword(result.hasPassword ?? false);
                setIsSocialOnly(result.isSocialOnly ?? false);
                setAccountProviders(result.providers ?? []);
            }
        } catch (error) {
            console.error("Error checking account type:", error);
        } finally {
            setIsCheckingAccountType(false);
        }
    };

    const loadSettings = async () => {
        setIsLoading(true);
        try {
            const result = await getUserSettings();
            if (result.success && result.settings) {
                const settings = result.settings;
                setEmailNotifications(settings.emailNotifications);
                setProjectUpdates(settings.projectUpdates);
                setMarketingEmails(settings.marketingEmails);
                setTwoFactorEnabled(settings.twoFactorEnabled);
                setLanguage(settings.language);
                setSessionTimeout(settings.sessionTimeout);
                setOriginalSettings({
                    emailNotifications: settings.emailNotifications,
                    projectUpdates: settings.projectUpdates,
                    marketingEmails: settings.marketingEmails,
                    twoFactorEnabled: settings.twoFactorEnabled,
                    language: settings.language,
                    sessionTimeout: settings.sessionTimeout,
                });
                setHasUnsavedChanges(false);
            } else {
                toast.error(result.error || "Kon instellingen niet laden");
            }
        } catch (error) {
            console.error("Error loading settings:", error);
            toast.error("Er is een fout opgetreden bij het laden van de instellingen");
        } finally {
            setIsLoading(false);
        }
    };

    const loadSessions = async () => {
        setIsLoadingSessions(true);
        try {
            const result = await authClient.listSessions();
            // Handle both { data, error } structure and direct array
            if (result && 'data' in result) {
                // Better Auth returns { data, error }
                setSessions(Array.isArray(result.data) ? result.data : []);
            } else if (Array.isArray(result)) {
                // Direct array response
                setSessions(result);
            } else {
                setSessions([]);
            }
        } catch (error) {
            console.error("Error loading sessions:", error);
            setSessions([]);
        } finally {
            setIsLoadingSessions(false);
        }
    };

    const handleRevokeSession = async (token: string) => {
        setIsRevokingSession(token);
        try {
            const result = await authClient.revokeSession({ token });
            if (result && 'error' in result && result.error) {
                toast.error("Kon sessie niet verwijderen", {
                    description: result.error.message || "Onbekende fout",
                });
            } else {
                toast.success("Sessie verwijderd", {
                    description: "Het apparaat is uitgelogd.",
                });
                await loadSessions();
            }
        } catch (error) {
            toast.error("Kon sessie niet verwijderen", {
                description: error instanceof Error ? error.message : "Onbekende fout",
            });
        } finally {
            setIsRevokingSession(null);
        }
    };

    const handleRevokeOtherSessions = async () => {
        setIsRevokingSession("other");
        try {
            const result = await authClient.revokeOtherSessions();
            if (result && 'error' in result && result.error) {
                toast.error("Kon andere sessies niet verwijderen", {
                    description: result.error.message || "Onbekende fout",
                });
            } else {
                toast.success("Andere sessies verwijderd", {
                    description: "Alle andere apparaten zijn uitgelogd.",
                });
                await loadSessions();
            }
        } catch (error) {
            toast.error("Kon andere sessies niet verwijderen", {
                description: error instanceof Error ? error.message : "Onbekende fout",
            });
        } finally {
            setIsRevokingSession(null);
        }
    };

    const checkForChanges = () => {
        if (!originalSettings) return;
        const hasChanges = 
            emailNotifications !== originalSettings.emailNotifications ||
            projectUpdates !== originalSettings.projectUpdates ||
            marketingEmails !== originalSettings.marketingEmails ||
            twoFactorEnabled !== originalSettings.twoFactorEnabled ||
            language !== originalSettings.language ||
            sessionTimeout !== originalSettings.sessionTimeout;
        setHasUnsavedChanges(hasChanges);
    };

    const handleDisableTwoFactor = async () => {
        if (!disablePassword) {
            toast.error("Voer uw wachtwoord in");
            return;
        }

        setIsDisabling(true);
        try {
            const { data, error } = await authClient.twoFactor.disable({
                password: disablePassword,
            });

            // Better Auth returns { status: boolean } for disable
            const disabled = !error && (data?.status === true || !!data);
            if (disabled) {
                await saveUserSettings({ twoFactorEnabled: false });
                setTwoFactorEnabled(false);
                setOriginalSettings((prev) => prev ? { ...prev, twoFactorEnabled: false } : null);
                setShowDisableDialog(false);
                setDisablePassword("");
                toast.success("2FA uitgeschakeld", {
                    description: "Twee-factor authenticatie is succesvol uitgeschakeld",
                });
                await loadSettings();

                const sessionResult = await authClient.getSession();
                const hasSession = !!sessionResult?.data;
                if (!hasSession && authSession?.user?.email) {
                    setIsReauthing(true);
                    const callbackURL = typeof window !== "undefined" ? window.location.pathname : "/klant-portaal";
                    const signInResult = await authClient.signIn.email({
                        email: authSession.user.email,
                        password: disablePassword,
                        callbackURL,
                    });
                    if (signInResult?.error) {
                        toast.error("Opnieuw aanmelden mislukt", {
                            description: signInResult.error.message || "Log opnieuw in om verder te gaan.",
                        });
                    }
                    setIsReauthing(false);
                }
            } else {
                toast.error("Fout", {
                    description: error?.message || "Kon 2FA niet uitschakelen",
                });
            }
        } catch (error) {
            toast.error("Fout", {
                description: "Er is een fout opgetreden bij het uitschakelen van 2FA",
            });
        } finally {
            setIsDisabling(false);
        }
    };

    const validateSessionTimeout = (value: number) => {
        if (value < 5 || value > 480) {
            setSessionTimeoutError("Sessie timeout moet tussen 5 en 480 minuten zijn");
            return false;
        }
        setSessionTimeoutError(null);
        return true;
    };

    const handleSave = async () => {
        if (!validateSessionTimeout(sessionTimeout)) {
            toast.error("Controleer de sessie timeout waarde");
            return;
        }

        setIsSaving(true);
        try {
            // Verwijder twoFactorEnabled uit save - wordt nu via dedicated flow beheerd
            const result = await saveUserSettings({
                language,
                emailNotifications,
                projectUpdates,
                marketingEmails,
                sessionTimeout,
            });

            if (result.success) {
                toast.success("Instellingen opgeslagen", {
                    description: "Uw voorkeuren zijn succesvol bijgewerkt",
                });
                setOriginalSettings({
                    emailNotifications,
                    projectUpdates,
                    marketingEmails,
                    twoFactorEnabled, // Behoud huidige waarde
                    language,
                    sessionTimeout,
                });
                setHasUnsavedChanges(false);
            } else {
                toast.error("Kon instellingen niet opslaan", {
                    description: result.error || "Er is een fout opgetreden",
                });
            }
        } catch (error) {
            console.error("Error saving settings:", error);
            toast.error("Er is een fout opgetreden bij het opslaan van de instellingen");
        } finally {
            setIsSaving(false);
        }
    };

    const handleTwoFactorSuccess = async () => {
        await loadSettings();
        await checkAccount();
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-12">
                <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Algemene Instellingen */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Globe className="size-5" />
                        <CardTitle>Algemene Instellingen</CardTitle>
                    </div>
                    <CardDescription>
                        Beheer uw algemene voorkeuren en taalinstellingen
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="language">Taal</Label>
                        <select
                            id="language"
                            value={language}
                            onChange={(e) => {
                                setLanguage(e.target.value);
                                checkForChanges();
                            }}
                            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <option value="nl">Nederlands</option>
                            <option value="en">English</option>
                            <option value="fr">Français</option>
                        </select>
                    </div>
                </CardContent>
            </Card>

            {/* Notificaties */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Bell className="size-5" />
                        <CardTitle>Notificaties</CardTitle>
                    </div>
                    <CardDescription>
                        Beheer hoe en wanneer u notificaties ontvangt
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                            <Label htmlFor="email-notifications">E-mail notificaties</Label>
                            <p className="text-sm text-muted-foreground">
                                Ontvang e-mails over belangrijke updates
                            </p>
                        </div>
                        <Switch
                            id="email-notifications"
                            checked={emailNotifications}
                            onCheckedChange={(checked) => {
                                setEmailNotifications(checked);
                                checkForChanges();
                            }}
                        />
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                            <Label htmlFor="project-updates">Project updates</Label>
                            <p className="text-sm text-muted-foreground">
                                Ontvang updates over uw projecten
                            </p>
                        </div>
                        <Switch
                            id="project-updates"
                            checked={projectUpdates}
                            onCheckedChange={(checked) => {
                                setProjectUpdates(checked);
                                checkForChanges();
                            }}
                        />
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                            <Label htmlFor="marketing-emails">Marketing e-mails</Label>
                            <p className="text-sm text-muted-foreground">
                                Ontvang nieuwsbrieven en promoties
                            </p>
                        </div>
                        <Switch
                            id="marketing-emails"
                            checked={marketingEmails}
                            onCheckedChange={(checked) => {
                                setMarketingEmails(checked);
                                checkForChanges();
                            }}
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Privacy & Beveiliging */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Shield className="size-5" />
                        <CardTitle>Privacy & Beveiliging</CardTitle>
                    </div>
                    <CardDescription>
                        Beheer uw privacy-instellingen en beveiligingsopties
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {isCheckingAccountType ? (
                        <div className="flex items-center justify-center py-4">
                            <Loader2 className="size-4 animate-spin text-muted-foreground" />
                        </div>
                    ) : !hasPassword ? (
                        // Social-only account
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label htmlFor="two-factor">Twee-factor authenticatie</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Voeg een extra beveiligingslaag toe aan uw account
                                    </p>
                                </div>
                                <Switch
                                    id="two-factor"
                                    checked={false}
                                    disabled
                                />
                            </div>
                            <div className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg">
                                <Info className="size-5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                                <div className="space-y-1">
                                    <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                                        Twee-factor authenticatie is alleen beschikbaar voor accounts met een wachtwoord.
                                    </p>
                                    <p className="text-sm text-blue-800 dark:text-blue-200">
                                        Uw account gebruikt {accountProviders.includes("google") ? "Google" : accountProviders.join(", ")} authenticatie. 
                                        {accountProviders.includes("google") && " Voor extra beveiliging kunt u 2FA inschakelen in uw Google account instellingen."}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ) : twoFactorEnabled ? (
                        // 2FA enabled - show disable button
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label htmlFor="two-factor">Twee-factor authenticatie</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Twee-factor authenticatie is ingeschakeld
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-sm text-green-600 dark:text-green-400 font-medium">Ingeschakeld</span>
                                </div>
                            </div>
                            <Button
                                variant="destructive"
                                onClick={() => setShowDisableDialog(true)}
                                className="w-full sm:w-auto"
                            >
                                2FA uitschakelen
                            </Button>
                            {isReauthing && (
                                <p className="text-sm text-muted-foreground">
                                    Bezig met opnieuw aanmelden...
                                </p>
                            )}
                        </div>
                    ) : (
                        // 2FA disabled - show enable button
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label htmlFor="two-factor">Twee-factor authenticatie</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Voeg een extra beveiligingslaag toe aan uw account
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-sm text-muted-foreground">Uitgeschakeld</span>
                                </div>
                            </div>
                            <Button
                                onClick={() => setShowSetupDialog(true)}
                                className="w-full sm:w-auto"
                            >
                                <Shield className="size-4 mr-2" />
                                2FA inschakelen
                            </Button>
                        </div>
                    )}
                    <p className="text-sm text-muted-foreground">
                        2FA wordt gevraagd bij opnieuw inloggen op nieuwe of niet-vertrouwde apparaten. Met
                        “vertrouw dit apparaat” blijft dit apparaat 30 dagen vertrouwd.
                    </p>
                    <Separator />
                    <div className="space-y-2">
                        <Label htmlFor="session-timeout">Sessie timeout (minuten)</Label>
                        <Input
                            id="session-timeout"
                            type="number"
                            value={sessionTimeout}
                            onChange={(e) => {
                                const value = parseInt(e.target.value) || 30;
                                setSessionTimeout(value);
                                validateSessionTimeout(value);
                                checkForChanges();
                            }}
                            min={5}
                            max={480}
                            className={`max-w-xs ${sessionTimeoutError ? "border-destructive" : ""}`}
                        />
                        {sessionTimeoutError && (
                            <p className="text-sm text-destructive">{sessionTimeoutError}</p>
                        )}
                        <p className="text-sm text-muted-foreground">
                            Na hoeveel minuten van inactiviteit wordt u automatisch uitgelogd (5-480 minuten)
                        </p>
                    </div>
                </CardContent>
            </Card>

            {/* Actieve sessies */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Shield className="size-5" />
                        <CardTitle>Actieve sessies</CardTitle>
                    </div>
                    <CardDescription>
                        Beheer op welke apparaten je ingelogd bent
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex justify-end">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleRevokeOtherSessions}
                            disabled={isRevokingSession === "other"}
                        >
                            {isRevokingSession === "other" ? "Bezig..." : "Log uit op andere apparaten"}
                        </Button>
                    </div>

                    {isLoadingSessions ? (
                        <div className="flex items-center justify-center py-6">
                            <Loader2 className="size-4 animate-spin text-muted-foreground" />
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {(() => {
                                const normalized = sessions.map((sessionItem: any) => ({
                                    ...sessionItem,
                                    token: sessionItem?.token || sessionItem?.sessionToken,
                                }));
                                const hasCurrent = currentSessionToken
                                    ? normalized.some((s: any) => s.token === currentSessionToken)
                                    : false;
                                const currentSessionFallback = authSession
                                    ? {
                                          token: currentSessionToken,
                                          userAgent: (authSession as any)?.session?.userAgent || "Huidige sessie",
                                          ipAddress: (authSession as any)?.session?.ipAddress,
                                          createdAt: (authSession as any)?.session?.createdAt,
                                          isCurrent: true,
                                      }
                                    : null;
                                const merged = hasCurrent || !currentSessionFallback
                                    ? normalized
                                    : [currentSessionFallback, ...normalized];

                                if (merged.length === 0) {
                                    return (
                                        <p className="text-sm text-muted-foreground">
                                            Geen actieve sessies gevonden.
                                        </p>
                                    );
                                }

                                return merged.map((sessionItem: any) => {
                                    const token = sessionItem?.token;
                                    const isCurrent = sessionItem?.isCurrent || (token && token === currentSessionToken);
                                    return (
                                        <div
                                            key={token || sessionItem?.id || (isCurrent ? "current-session" : undefined)}
                                            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border rounded-lg p-3"
                                        >
                                            <div className="space-y-1">
                                                <p className="text-sm font-medium">
                                                    {sessionItem?.userAgent || "Onbekend apparaat"}{" "}
                                                    {isCurrent && (
                                                        <span className="text-xs text-green-600 dark:text-green-400">
                                                            (Huidige sessie)
                                                        </span>
                                                    )}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    IP: {sessionItem?.ipAddress || "Onbekend"}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    Aangemaakt:{" "}
                                                    {sessionItem?.createdAt
                                                        ? new Date(sessionItem.createdAt).toLocaleString()
                                                        : "Onbekend"}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => token && handleRevokeSession(token)}
                                                    disabled={!token || isCurrent || isRevokingSession === token}
                                                >
                                                    {isRevokingSession === token ? "Bezig..." : "Verwijderen"}
                                                </Button>
                                            </div>
                                        </div>
                                    );
                                });
                            })()}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Opslaan knop */}
            <div className="flex items-center justify-between">
                {hasUnsavedChanges && (
                    <p className="text-sm text-muted-foreground">
                        U heeft niet-opgeslagen wijzigingen
                    </p>
                )}
                <div className="flex gap-2 ml-auto">
                    <Button 
                        onClick={handleSave} 
                        className="gap-2" 
                        disabled={isSaving || !hasUnsavedChanges}
                    >
                        {isSaving ? (
                            <>
                                <Loader2 className="size-4 animate-spin" />
                                Opslaan...
                            </>
                        ) : (
                            <>
                                <Save className="size-4" />
                                Instellingen opslaan
                            </>
                        )}
                    </Button>
                </div>
            </div>

            {/* 2FA Setup Dialog */}
            <TwoFactorSetup
                open={showSetupDialog}
                onOpenChange={setShowSetupDialog}
                onSuccess={handleTwoFactorSuccess}
            />

            {/* Disable 2FA Dialog */}
            <AlertDialog open={showDisableDialog} onOpenChange={setShowDisableDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>2FA uitschakelen</AlertDialogTitle>
                        <AlertDialogDescription>
                            Weet u zeker dat u twee-factor authenticatie wilt uitschakelen? 
                            Dit vermindert de beveiliging van uw account. U moet uw wachtwoord bevestigen om door te gaan.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="disable-password">Bevestig uw wachtwoord</Label>
                            <Input
                                id="disable-password"
                                type="password"
                                value={disablePassword}
                                onChange={(e) => setDisablePassword(e.target.value)}
                                placeholder="Voer uw wachtwoord in"
                                disabled={isDisabling}
                            />
                        </div>
                    </div>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isDisabling}>Annuleren</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDisableTwoFactor}
                            disabled={isDisabling || !disablePassword}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            {isDisabling ? (
                                <>
                                    <Loader2 className="size-4 animate-spin mr-2" />
                                    Uitschakelen...
                                </>
                            ) : (
                                "2FA uitschakelen"
                            )}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}

