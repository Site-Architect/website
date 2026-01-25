"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Bell, Shield, Globe, Save, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getUserSettings, saveUserSettings } from "@/app/actions/settings";

export default function Settings() {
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

    useEffect(() => {
        loadSettings();
    }, []);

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
            const result = await saveUserSettings({
                language,
                emailNotifications,
                projectUpdates,
                marketingEmails,
                twoFactorEnabled,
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
                    twoFactorEnabled,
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
                    <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                            <Label htmlFor="two-factor">Twee-factor authenticatie</Label>
                            <p className="text-sm text-muted-foreground">
                                Voeg een extra beveiligingslaag toe aan uw account
                            </p>
                        </div>
                        <Switch
                            id="two-factor"
                            checked={twoFactorEnabled}
                            onCheckedChange={(checked) => {
                                setTwoFactorEnabled(checked);
                                checkForChanges();
                            }}
                        />
                    </div>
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
        </div>
    );
}

