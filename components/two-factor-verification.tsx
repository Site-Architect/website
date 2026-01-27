"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Shield, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface TwoFactorVerificationProps {
  open: boolean;
  onVerified: () => void | Promise<void>;
  redirectUrl?: string;
  email?: string;
  password?: string;
  userId?: string;
  on2FAVerified?: (token: string) => Promise<void>;
}

export default function TwoFactorVerification({
  open,
  onVerified,
  redirectUrl = "/klant-portaal",
  email,
  password,
  userId,
  on2FAVerified,
}: TwoFactorVerificationProps) {
  const [token, setToken] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleVerify = async () => {
    if (!token || token.length !== 6) {
      toast.error("Voer een 6-cijferige code in");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/verify-2fa", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          token,
          email,
          password,
          userId,
        }),
      });

      const data = await response.json();

      if (data.success && data.verified) {
        toast.success("Verificatie succesvol");
        
        if (on2FAVerified && userId) {
          await on2FAVerified(token);
        } else {
          await onVerified();
        }
      } else {
        const errorMessage = data.error || data.details || "Ongeldige code";
        toast.error(errorMessage);
      }
    } catch (error) {
      toast.error("Er is een fout opgetreden");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="size-5" />
            Twee-factor Authenticatie
          </DialogTitle>
          <DialogDescription>
            Voer de 6-cijferige code in van je authenticator app
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="2fa-token">Authenticator Code</Label>
            <Input
              id="2fa-token"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              value={token}
              onChange={(e) => setToken(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="000000"
              className="text-center text-2xl tracking-widest"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter" && token.length === 6) {
                  handleVerify();
                }
              }}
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
              "Verifiëren"
            )}
          </Button>
          <p className="text-xs text-center text-muted-foreground">
            Je kunt ook een backup code gebruiken
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

