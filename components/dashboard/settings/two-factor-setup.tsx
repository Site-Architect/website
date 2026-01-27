"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { generate2FASecret, verifyAndEnable2FA, disable2FA, getBackupCodes } from "@/app/actions/two-factor";
import { Loader2, Shield, Copy, Check } from "lucide-react";
import Image from "next/image";

interface TwoFactorSetupProps {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
}

export default function TwoFactorSetup({ enabled, onToggle }: TwoFactorSetupProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [step, setStep] = useState<"generate" | "verify" | "backup">("generate");
  const [qrCode, setQrCode] = useState<string>("");
  const [secret, setSecret] = useState<string>("");
  const [token, setToken] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedCode, setCopiedCode] = useState<number | null>(null);

  const handleGenerate = async () => {
    setIsLoading(true);
    try {
      const result = await generate2FASecret();
      if (result.success && result.secret && result.qrCode) {
        setSecret(result.secret);
        setQrCode(result.qrCode);
        setStep("verify");
      } else {
        toast.error(result.error || "Fout bij genereren QR code");
      }
    } catch (error) {
      toast.error("Er is een fout opgetreden");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async () => {
    if (!token || token.length !== 6) {
      toast.error("Voer een 6-cijferige code in");
      return;
    }

    setIsLoading(true);
    try {
      const result = await verifyAndEnable2FA(token, secret);
      if (result.success && result.backupCodes) {
        setBackupCodes(result.backupCodes);
        setStep("backup");
        onToggle(true);
      } else {
        toast.error(result.error || "Ongeldige code");
      }
    } catch (error) {
      toast.error("Er is een fout opgetreden");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDisable = async () => {
    setIsLoading(true);
    try {
      const result = await disable2FA();
      if (result.success) {
        toast.success("2FA uitgeschakeld");
        onToggle(false);
        setIsDialogOpen(false);
        setStep("generate");
        setQrCode("");
        setSecret("");
        setToken("");
        setBackupCodes([]);
      } else {
        toast.error(result.error || "Fout bij uitschakelen 2FA");
      }
    } catch (error) {
      toast.error("Er is een fout opgetreden");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyCode = async (code: string, index: number) => {
    await navigator.clipboard.writeText(code);
    setCopiedCode(index);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleCopyAll = async () => {
    const allCodes = backupCodes.join("\n");
    await navigator.clipboard.writeText(allCodes);
    toast.success("Alle backup codes gekopieerd");
  };

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger asChild>
        <Button variant={enabled ? "destructive" : "default"}>
          {enabled ? "2FA Uitschakelen" : "2FA Inschakelen"}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="size-5" />
            Twee-factor Authenticatie
          </DialogTitle>
          <DialogDescription>
            {enabled
              ? "2FA is momenteel ingeschakeld. Je kunt het uitschakelen."
              : "Voeg een extra beveiligingslaag toe aan je account."}
          </DialogDescription>
        </DialogHeader>

        {enabled ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              2FA is ingeschakeld voor je account. Je moet een authenticator code invoeren bij elke login.
            </p>
            <Button
              variant="destructive"
              onClick={handleDisable}
              disabled={isLoading}
              className="w-full"
            >
              {isLoading ? (
                <>
                  <Loader2 className="size-4 animate-spin mr-2" />
                  Uitschakelen...
                </>
              ) : (
                "2FA Uitschakelen"
              )}
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {step === "generate" && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Scan de QR code met je authenticator app (bijv. Google Authenticator, Authy).
                </p>
                <Button
                  onClick={handleGenerate}
                  disabled={isLoading}
                  className="w-full"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="size-4 animate-spin mr-2" />
                      Genereren...
                    </>
                  ) : (
                    "QR Code Genereren"
                  )}
                </Button>
              </div>
            )}

            {step === "verify" && qrCode && (
              <div className="space-y-4">
                <div className="flex justify-center">
                  <Image
                    src={qrCode}
                    alt="2FA QR Code"
                    width={200}
                    height={200}
                    className="border rounded-lg"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="token">Voer de 6-cijferige code in</Label>
                  <Input
                    id="token"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    value={token}
                    onChange={(e) => setToken(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="000000"
                    className="text-center text-2xl tracking-widest"
                  />
                </div>
                <Button
                  onClick={handleVerify}
                  disabled={isLoading || token.length !== 6}
                  className="w-full"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="size-4 animate-spin mr-2" />
                      Verifiëren...
                    </>
                  ) : (
                    "Verifiëren en Inschakelen"
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setStep("generate");
                    setQrCode("");
                    setSecret("");
                  }}
                  className="w-full"
                >
                  Terug
                </Button>
              </div>
            )}

            {step === "backup" && backupCodes.length > 0 && (
              <div className="space-y-4">
                <div className="bg-muted p-4 rounded-lg space-y-2">
                  <p className="text-sm font-semibold">Backup Codes</p>
                  <p className="text-xs text-muted-foreground">
                    Bewaar deze codes op een veilige plek. Je kunt ze gebruiken om in te loggen als je je telefoon verliest.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {backupCodes.map((code, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-2 bg-muted rounded border"
                    >
                      <code className="text-sm font-mono">{code}</code>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-6"
                        onClick={() => handleCopyCode(code, index)}
                      >
                        {copiedCode === index ? (
                          <Check className="size-3 text-green-600" />
                        ) : (
                          <Copy className="size-3" />
                        )}
                      </Button>
                    </div>
                  ))}
                </div>
                <Button
                  variant="outline"
                  onClick={handleCopyAll}
                  className="w-full"
                >
                  <Copy className="size-4 mr-2" />
                  Kopieer Alle Codes
                </Button>
                <Button
                  onClick={() => {
                    setIsDialogOpen(false);
                    setStep("generate");
                    setQrCode("");
                    setSecret("");
                    setToken("");
                    setBackupCodes([]);
                  }}
                  className="w-full"
                >
                  Voltooid
                </Button>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

