"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import {
  CheckCircle2,
  XCircle,
  Loader2,
  ArrowRight,
  Mail,
  Briefcase,
  UserCheck,
  LogIn,
  UserPlus,
} from "lucide-react";
import { acceptProjectInvite, getInviteInfo } from "@/app/actions/project-invites";
import { authClient } from "@/lib/auth-client";
import NavigationBar from "@/components/navigation-bar";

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
    } else {
      setInviteInfo({
        inviterEmail: result.inviterEmail!,
        inviteeEmail: result.inviteeEmail!,
        projectName: result.projectName!,
        projectId: result.projectId!,
        createdAt: result.createdAt!,
      });
      setStatus("invite-info");
    }
  };

  const handleAcceptInvite = async () => {
    if (!token) return;

    // Check if user is logged in
    if (!session?.user?.email) {
      // Redirect to login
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
      setMessage("Uitnodiging geaccepteerd!");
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
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      
      <div className="container mx-auto max-w-2xl px-4 pb-16">
        {status === "loading" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-2xl shadow-xl p-12"
          >
            <div className="text-center space-y-6">
              <div className="flex justify-center">
                <Loader2 className="size-16 animate-spin text-primary" />
              </div>
              <h2 className="text-3xl font-bold">Uitnodiging Laden...</h2>
              <p className="text-muted-foreground text-lg">
                Een moment geduld terwijl we je uitnodiging ophalen.
              </p>
            </div>
          </motion.div>
        )}

        {status === "invite-info" && inviteInfo && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-2xl shadow-xl overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-primary to-primary/80 p-8 text-white">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="flex justify-center mb-6"
              >
                <div className="p-4 bg-white/20 rounded-full backdrop-blur-sm">
                  <Mail className="size-12" />
                </div>
              </motion.div>
              <h1 className="text-4xl font-bold text-center mb-2">
                Je Bent Uitgenodigd!
              </h1>
              <p className="text-center text-primary-foreground/80 text-lg">
                Om samen te werken aan een project
              </p>
            </div>

            {/* Content */}
            <div className="p-8 space-y-6">
              {/* Invite Details */}
              <div className="space-y-4">
                <div className="flex items-start gap-4 p-4 bg-muted/50 rounded-lg">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Briefcase className="size-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground mb-1">Project</p>
                    <p className="text-xl font-semibold">{inviteInfo.projectName}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 bg-muted/50 rounded-lg">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <UserCheck className="size-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground mb-1">Uitgenodigd door</p>
                    <p className="text-lg font-medium">{inviteInfo.inviterEmail}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 bg-muted/50 rounded-lg">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Mail className="size-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground mb-1">Voor e-mailadres</p>
                    <p className="text-lg font-medium">{inviteInfo.inviteeEmail}</p>
                  </div>
                </div>
              </div>

              {/* Info Box */}
              <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
                <p className="text-blue-800 text-sm">
                  <strong>Opmerking:</strong> Als collega krijg je toegang tot alle project-informatie en kun je samen werken aan dit project.
                </p>
              </div>

              {/* Action Button */}
              <div className="pt-4">
                {!isPending && session?.user ? (
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button
                      onClick={handleAcceptInvite}
                      size="lg"
                      className="w-full text-lg h-14 gap-3"
                    >
                      <CheckCircle2 className="size-6" />
                      Accepteer Uitnodiging
                      <ArrowRight className="size-5" />
                    </Button>
                  </motion.div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-center text-sm text-muted-foreground mb-4">
                      Je moet ingelogd zijn om deze uitnodiging te accepteren
                    </p>
                    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                      <Button
                        onClick={() => router.push(`/inloggen?redirect=/klant-portaal/accept-invite?token=${token}`)}
                        size="lg"
                        className="w-full text-lg h-14 gap-3"
                      >
                        <LogIn className="size-6" />
                        Inloggen
                      </Button>
                    </motion.div>
                    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                      <Button
                        onClick={() => router.push(`/registreren?redirect=/klant-portaal/accept-invite?token=${token}`)}
                        variant="outline"
                        size="lg"
                        className="w-full text-lg h-14 gap-3"
                      >
                        <UserPlus className="size-6" />
                        Maak Account
                      </Button>
                    </motion.div>
                  </div>
                )}
              </div>

              <p className="text-center text-xs text-muted-foreground">
                Uitnodiging verzonden op {formatDate(inviteInfo.createdAt)}
              </p>
            </div>
          </motion.div>
        )}

        {status === "accepting" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-2xl shadow-xl p-12"
          >
            <div className="text-center space-y-6">
              <div className="flex justify-center">
                <Loader2 className="size-16 animate-spin text-primary" />
              </div>
              <h2 className="text-3xl font-bold">Uitnodiging Accepteren...</h2>
              <p className="text-muted-foreground text-lg">
                Een moment geduld terwijl we je toevoegen aan het project.
              </p>
            </div>
          </motion.div>
        )}

        {status === "success" && inviteInfo && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-2xl shadow-xl p-12"
          >
            <div className="text-center space-y-6">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="flex justify-center"
              >
                <div className="p-6 bg-green-500/10 rounded-full">
                  <CheckCircle2 className="size-20 text-green-500" />
                </div>
              </motion.div>
              <h2 className="text-4xl font-bold">Gelukt! 🎉</h2>
              <p className="text-xl text-muted-foreground">{message}</p>
              <p className="text-muted-foreground">
                Je hebt nu toegang tot <strong>{inviteInfo.projectName}</strong> en kunt aan de slag.
              </p>
              <div className="pt-6 space-y-3">
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    onClick={() => router.push(`/klant-portaal/project/${inviteInfo.projectId}`)}
                    size="lg"
                    className="w-full text-lg h-14 gap-3"
                  >
                    Open Project
                    <ArrowRight className="size-6" />
                  </Button>
                </motion.div>
                <Button
                  variant="outline"
                  onClick={() => router.push("/klant-portaal")}
                  size="lg"
                  className="w-full text-lg h-14"
                >
                  Ga naar Dashboard
                </Button>
              </div>
            </div>
          </motion.div>
        )}

        {status === "error" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-2xl shadow-xl p-12"
          >
            <div className="text-center space-y-6">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="flex justify-center"
              >
                <div className="p-6 bg-red-500/10 rounded-full">
                  <XCircle className="size-20 text-red-500" />
                </div>
              </motion.div>
              <h2 className="text-4xl font-bold">Oeps!</h2>
              <p className="text-xl text-muted-foreground">{message}</p>
              <p className="text-muted-foreground">
                Neem contact op met degene die je heeft uitgenodigd als je denkt dat dit een fout is.
              </p>
              <div className="pt-6">
                <Button
                  variant="outline"
                  onClick={() => router.push("/")}
                  size="lg"
                  className="w-full text-lg h-14"
                >
                  Terug naar Home
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
