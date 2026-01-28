"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, CheckCircle2, Copy, Download, Shield, Info } from "lucide-react";
import { toast } from "sonner";
import QRCode from "react-qr-code";
import { authClient } from "@/lib/auth-client";
import { saveUserSettings } from "@/app/actions/settings";

type SetupStep = "password" | "qr-code" | "verify" | "success";

interface TwoFactorSetupProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export default function TwoFactorSetup({ open, onOpenChange, onSuccess }: TwoFactorSetupProps) {
  const [step, setStep] = useState<SetupStep>("password");
  const [password, setPassword] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [totpData, setTotpData] = useState<{
    totpURI: string;
    backupCodes: string[];
    secret: string;
  } | null>(null);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { data, error } = await authClient.twoFactor.enable({ password });
      if (!error && data) {
        const totpURI = data.totpURI;
        const backupCodes = data.backupCodes || [];
        
        // Extract secret from totpURI (Better Auth doesn't return secret directly)
        let secret = "";
        if (totpURI) {
          try {
            const url = new URL(totpURI);
            secret = url.searchParams.get("secret") || "";
          } catch (parseError) {
            console.warn("[2FA Setup] Failed to extract secret from totpURI:", parseError);
          }
        }

        setTotpData({
          totpURI,
          backupCodes,
          secret,
        });
        setStep("qr-code");
        toast.success("2FA setup gestart", {
          description: "Scan de QR code met uw authenticator app",
        });
      } else {
        toast.error("Fout", {
          description: error?.message || "Kon 2FA niet inschakelen",
        });
      }
    } catch (error) {
      toast.error("Fout", {
        description: "Er is een fout opgetreden bij het inschakelen van 2FA",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Clean and validate code
    const cleanCode = totpCode.replace(/\D/g, "").slice(0, 6);
    if (cleanCode.length !== 6) {
      toast.error("Ongeldige code", {
        description: "Voer een 6-cijferige code in",
      });
      return;
    }

    setIsLoading(true);

    try {
      console.log("[2FA Setup] Verifying code:", cleanCode);
      const { data, error } = await authClient.twoFactor.verifyTotp({
        code: cleanCode,
        trustDevice: true,
      });
      console.log("[2FA Setup] Verification response:", { data, error });

      if (!error && data) {
        // Update user settings - Better Auth automatically sets twoFactorEnabled to true after verification
        // But we also update our userSettings table for UI consistency
        await saveUserSettings({ twoFactorEnabled: true });
        setStep("success");
        toast.success("2FA ingeschakeld", {
          description: "Twee-factor authenticatie is succesvol ingeschakeld",
        });
        setTimeout(() => {
          onSuccess();
          onOpenChange(false);
          // Reset state
          setStep("password");
          setPassword("");
          setTotpCode("");
          setTotpData(null);
        }, 2000);
      } else {
        console.error("[2FA Setup] Verification failed:", error);
        toast.error("Ongeldige code", {
          description: error?.message || "De code is ongeldig. Probeer het opnieuw.",
        });
        setTotpCode("");
      }
    } catch (error) {
      console.error("[2FA Setup] Verification error:", error);
      toast.error("Fout", {
        description: error instanceof Error ? error.message : "Er is een fout opgetreden bij het verifiëren van de code",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const copyBackupCodes = () => {
    if (totpData?.backupCodes) {
      navigator.clipboard.writeText(totpData.backupCodes.join("\n"));
      toast.success("Backup codes gekopieerd", {
        description: "De backup codes zijn naar uw klembord gekopieerd",
      });
    }
  };

  const downloadBackupCodes = () => {
    if (totpData?.backupCodes) {
      const blob = new Blob([totpData.backupCodes.join("\n")], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "site-architect-backup-codes.txt";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success("Backup codes gedownload", {
        description: "De backup codes zijn gedownload",
      });
    }
  };

  const handleClose = () => {
    if (step === "success") {
      onOpenChange(false);
      onSuccess();
      // Reset state
      setStep("password");
      setPassword("");
      setTotpCode("");
      setTotpData(null);
    } else if (step !== "password") {
      // Warn user if they're closing during setup
      if (confirm("Weet u zeker dat u de setup wilt annuleren? Uw progressie gaat verloren.")) {
        onOpenChange(false);
        setStep("password");
        setPassword("");
        setTotpCode("");
        setTotpData(null);
      }
    } else {
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="size-5" />
            Twee-factor authenticatie inschakelen
          </DialogTitle>
          <DialogDescription>
            Voeg een extra beveiligingslaag toe aan uw account met TOTP authenticatie
          </DialogDescription>
        </DialogHeader>

        {/* Step 1: Password Verification */}
        {step === "password" && (
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password">Bevestig uw wachtwoord</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Voer uw wachtwoord in"
                required
                disabled={isLoading}
              />
              <p className="text-sm text-muted-foreground">
                Uw wachtwoord is nodig om 2FA in te schakelen
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={handleClose} disabled={isLoading}>
                Annuleren
              </Button>
              <Button type="submit" disabled={isLoading || !password}>
                {isLoading ? (
                  <>
                    <Loader2 className="size-4 animate-spin mr-2" />
                    Verifiëren...
                  </>
                ) : (
                  "Doorgaan"
                )}
              </Button>
            </div>
          </form>
        )}

        {/* Step 2: QR Code Display */}
        {step === "qr-code" && totpData && (
          <div className="space-y-6">
            <div className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg">
              <Info className="size-5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
              <p className="text-sm text-blue-900 dark:text-blue-100">
                Scan de QR code met uw authenticator app (bijv. Google Authenticator, Authy, of Microsoft Authenticator)
              </p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Scan QR Code</CardTitle>
                <CardDescription>
                  Open uw authenticator app en scan deze QR code
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center space-y-4">
                <div className="bg-white p-4 rounded-lg">
                  <QRCode value={totpData.totpURI} size={256} />
                </div>
                <div className="w-full space-y-2">
                  <Label>Secret Key (als backup)</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      value={totpData.secret}
                      readOnly
                      className="font-mono text-sm"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => {
                        navigator.clipboard.writeText(totpData.secret);
                        toast.success("Secret gekopieerd");
                      }}
                    >
                      <Copy className="size-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Backup Codes</CardTitle>
                <CardDescription>
                  Bewaar deze codes op een veilige plek. U kunt ze gebruiken om in te loggen als u uw telefoon verliest.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-muted p-4 rounded-lg">
                  <div className="grid grid-cols-2 gap-2 font-mono text-sm">
                    {totpData.backupCodes.map((code, index) => (
                      <div key={index} className="p-2 bg-background rounded">
                        {code}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button type="button" variant="outline" onClick={copyBackupCodes} className="flex-1">
                    <Copy className="size-4 mr-2" />
                    Kopieer
                  </Button>
                  <Button type="button" variant="outline" onClick={downloadBackupCodes} className="flex-1">
                    <Download className="size-4 mr-2" />
                    Download
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setStep("password")}>
                Terug
              </Button>
              <Button type="button" onClick={() => setStep("verify")}>
                Ik heb de QR code gescand
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Verify TOTP Code */}
        {step === "verify" && (
          <form onSubmit={handleVerifyCode} className="space-y-4">
            <div className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg">
              <Info className="size-5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
              <p className="text-sm text-blue-900 dark:text-blue-100">
                Voer de 6-cijferige code in van uw authenticator app om de setup te voltooien
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="totp-code">TOTP Code</Label>
              <Input
                id="totp-code"
                type="text"
                value={totpCode}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "").slice(0, 6);
                  setTotpCode(value);
                }}
                placeholder="000000"
                maxLength={6}
                required
                disabled={isLoading}
                className="text-center text-2xl font-mono tracking-widest"
              />
              <p className="text-sm text-muted-foreground">
                Voer de 6-cijferige code in van uw authenticator app
              </p>
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setStep("qr-code")} disabled={isLoading}>
                Terug
              </Button>
              <Button type="submit" disabled={isLoading || totpCode.length !== 6}>
                {isLoading ? (
                  <>
                    <Loader2 className="size-4 animate-spin mr-2" />
                    Verifiëren...
                  </>
                ) : (
                  "Verifiëren en inschakelen"
                )}
              </Button>
            </div>
          </form>
        )}

        {/* Step 4: Success */}
        {step === "success" && (
          <div className="space-y-4 text-center py-8">
            <div className="flex justify-center">
              <div className="rounded-full bg-green-100 p-4">
                <CheckCircle2 className="size-12 text-green-600" />
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-semibold">2FA succesvol ingeschakeld!</h3>
              <p className="text-muted-foreground">
                Twee-factor authenticatie is nu actief voor uw account
              </p>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

