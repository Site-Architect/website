"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import TwoFactorVerification from "@/components/two-factor-verification";
import { Loader2 } from "lucide-react";

export default function AuthCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [show2FA, setShow2FA] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const redirectUrl = searchParams.get("redirect") || "/klant-portaal";

  useEffect(() => {
    check2FA();
  }, []);

  const check2FA = async () => {
    try {
      const twoFAVerified = searchParams.get("2faVerified");
      
      if (twoFAVerified === "true") {
        setIsChecking(false);
        router.push(redirectUrl);
        return;
      }

      await new Promise(resolve => setTimeout(resolve, 500));
      
      const session = await authClient.getSession();
      
      if (!session?.data?.user) {
        router.push(redirectUrl);
        return;
      }

      const currentUserId = session.data.user.id;
      setUserId(currentUserId);
      
      const response = await fetch("/api/auth/check-2fa", {
        method: "GET",
        credentials: "include",
      });
      const data = await response.json();
      
      setIsChecking(false);
      
      if (data.requires2FA) {
        setShow2FA(true);
      } else {
        router.push(redirectUrl);
      }
    } catch (err) {
      setIsChecking(false);
      router.push(redirectUrl);
    }
  };

  const handle2FAVerified = async (token: string) => {
    if (!userId) return;

    try {
      const response = await fetch("/api/auth/create-session-after-2fa", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ userId, token }),
      });

      const data = await response.json();

      if (data.success) {
        window.location.href = redirectUrl;
      } else {
        router.push(`/inloggen?redirect=${encodeURIComponent(redirectUrl)}`);
      }
    } catch (error) {
      router.push(`/inloggen?redirect=${encodeURIComponent(redirectUrl)}`);
    }
  };

  if (isChecking) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Bezig met inloggen...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <TwoFactorVerification
        open={show2FA}
        onVerified={async () => {
          setShow2FA(false);
        }}
        redirectUrl={redirectUrl}
        userId={userId || undefined}
        on2FAVerified={handle2FAVerified}
      />
    </>
  );
}

