"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  CheckCircle2,
  XCircle,
  Loader2,
  ArrowRight,
  Briefcase,
  User,
  Mail,
  LogIn,
  UserPlus,
} from "lucide-react";
import { acceptProjectInvite, getInviteInfo } from "@/app/actions/project-invites";
import { authClient } from "@/lib/auth-client";

type InviteInfo = {
  inviterEmail: string;
  inviteeEmail: string;
  projectName: string;
  projectId: string;
  createdAt: number;
};

export default function AcceptInvitePage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<"loading" | "invite-info" | "accepting" | "success" | "error">("loading");
  const [message, setMessage] = useState("");
  const [inviteInfo, setInviteInfo] = useState<InviteInfo | null>(null);
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Ongeldige uitnodigingslink");
      return;
    }

    loadInviteInfo();
  }, [token]);

  const loadInviteInfo = async () => {
    if (!token) return;
    
    setStatus("loading");
    const result = await getInviteInfo(token);

    if (result.error) {
      setStatus("error");
      setMessage(result.error);
      return;
    }
    
    if (result.inviterEmail && result.inviteeEmail && result.projectName && result.projectId) {
      const createdAt = result.createdAt;
      const createdAtValue = createdAt instanceof Date 
        ? createdAt.getTime() 
        : (typeof createdAt === 'number' ? createdAt : Date.now());
      
      setInviteInfo({
        inviterEmail: result.inviterEmail,
        inviteeEmail: result.inviteeEmail,
        projectName: result.projectName,
        projectId: result.projectId,
        createdAt: createdAtValue,
      });
      setStatus("invite-info");
    }
  };

  const handleAcceptInvite = async () => {
    if (!token) return;

    if (!session?.user?.email) {
      router.push(`/inloggen?redirect=/klant-portaal/accept-invite?token=${token}`);
      return;
    }

    setStatus("accepting");
    const result = await acceptProjectInvite(token, session.user.email);

    if (result.error) {
      setStatus("error");
      setMessage(result.error);
    } else {
      setStatus("success");
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString("nl-NL", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-muted flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        
        {/* Loading State */}
        {status === "loading" && (
          <div className="bg-[var(--dashboard-card)] rounded-lg border p-6">
            <div className="flex items-center gap-3">
              <Loader2 className="size-5 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Uitnodiging laden...</p>
            </div>
          </div>
        )}

        {/* Invite Info State */}
        {status === "invite-info" && inviteInfo && (
          <div className="bg-[var(--dashboard-card)] rounded-lg border overflow-hidden">
            <div className="p-6 border-b">
              <h1 className="text-xl font-semibold">Project Uitnodiging</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Je bent uitgenodigd om samen te werken
              </p>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex items-center gap-3">
                <Briefcase className="size-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Project</p>
                  <p className="font-medium">{inviteInfo.projectName}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <User className="size-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Uitgenodigd door</p>
                  <p className="font-medium">{inviteInfo.inviterEmail}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="size-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Voor</p>
                  <p className="font-medium">{inviteInfo.inviteeEmail}</p>
                </div>
              </div>
            </div>

            <div className="p-6 border-t space-y-3">
              {!isPending && session?.user ? (
                <Button onClick={handleAcceptInvite} className="w-full">
                  Accepteer Uitnodiging
                </Button>
              ) : (
                <>
                  <p className="text-xs text-muted-foreground text-center mb-3">
                    Log in om deze uitnodiging te accepteren
                  </p>
                  <Button
                    onClick={() => router.push(`/inloggen?redirect=/klant-portaal/accept-invite?token=${token}`)}
                    className="w-full gap-2"
                  >
                    <LogIn className="size-4" />
                    Inloggen
                  </Button>
                  <Button
                    onClick={() => router.push(`/registreren?redirect=/klant-portaal/accept-invite?token=${token}`)}
                    variant="outline"
                    className="w-full gap-2"
                  >
                    <UserPlus className="size-4" />
                    Maak Account
                  </Button>
                </>
              )}
              <p className="text-xs text-muted-foreground text-center">
                Verzonden op {formatDate(inviteInfo.createdAt)}
              </p>
            </div>
          </div>
        )}

        {/* Accepting State */}
        {status === "accepting" && (
          <div className="bg-[var(--dashboard-card)] rounded-lg border p-6">
            <div className="flex items-center gap-3">
              <Loader2 className="size-5 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Verwerken...</p>
            </div>
          </div>
        )}

        {/* Success State */}
        {status === "success" && inviteInfo && (
          <div className="bg-[var(--dashboard-card)] rounded-lg border p-6">
            <div className="flex items-center gap-3 mb-4">
              <CheckCircle2 className="size-5 text-green-500" />
              <div>
                <p className="font-medium">Uitnodiging geaccepteerd</p>
                <p className="text-sm text-muted-foreground">
                  Je hebt nu toegang tot {inviteInfo.projectName}
                </p>
              </div>
            </div>
            <div className="space-y-2">
              <Button
                onClick={() => router.push(`/klant-portaal/project/${inviteInfo.projectId}`)}
                className="w-full gap-2"
              >
                Open Project
                <ArrowRight className="size-4" />
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push("/klant-portaal")}
                className="w-full"
              >
                Ga naar Dashboard
              </Button>
            </div>
          </div>
        )}

        {/* Error State */}
        {status === "error" && (
          <div className="bg-[var(--dashboard-card)] rounded-lg border p-6">
            <div className="flex items-center gap-3 mb-4">
              <XCircle className="size-5 text-red-500" />
              <div>
                <p className="font-medium">Fout</p>
                <p className="text-sm text-muted-foreground">{message}</p>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={() => router.push("/")}
              className="w-full"
            >
              Terug naar Home
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
