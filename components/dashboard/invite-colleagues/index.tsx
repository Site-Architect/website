"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Send,
  Trash2,
  CheckCircle2,
  XCircle,
  Loader2,
  AlertCircle,
  Clock,
} from "lucide-react";
import {
  getProjectInvitesAndCollaborators,
  sendProjectInvite,
  cancelProjectInvite,
  removeProjectCollaborator,
} from "@/app/actions/project-invites";
import Title from "@/components/dashboard/title";

type Invite = {
  id: string;
  inviteeEmail: string;
  status: "pending" | "accepted" | "declined";
  createdAt: number;
  expiresAt: number;
};

type Collaborator = {
  id: string;
  userEmail: string;
  addedBy: string;
  createdAt: number;
};

interface InviteColleaguesContentProps {
  projectId: string;
  projectName: string;
  userEmail: string;
  userName: string;
}

export default function InviteColleaguesContent({
  projectId,
  projectName,
  userEmail,
  userName,
}: InviteColleaguesContentProps) {
  const [email, setEmail] = useState("");
  const [invites, setInvites] = useState<Invite[]>([]);
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [loading, setLoading] = useState(true);
  const [sendingInvite, setSendingInvite] = useState(false);
  const [alertMessage, setAlertMessage] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const loadData = async () => {
    setLoading(true);
    const result = await getProjectInvitesAndCollaborators(projectId, userEmail);
    if (result.error) {
      setAlertMessage({ type: "error", message: result.error });
    } else {
      setInvites(result.invites || []);
      setCollaborators(result.collaborators || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [projectId, userEmail]);

  const handleSendInvite = async () => {
    if (!email || !email.includes("@")) {
      setAlertMessage({ type: "error", message: "Voer een geldig e-mailadres in" });
      return;
    }

    if (email === userEmail) {
      setAlertMessage({ type: "error", message: "Je kunt jezelf niet uitnodigen" });
      return;
    }

    setSendingInvite(true);
    const result = await sendProjectInvite(
      projectId,
      userEmail,
      userName,
      email,
      projectName
    );

    if (result.error) {
      setAlertMessage({ type: "error", message: result.error });
    } else {
      setAlertMessage({ type: "success", message: "Uitnodiging verzonden!" });
      setEmail("");
      await loadData();
    }
    setSendingInvite(false);
  };

  const handleCancelInvite = async (inviteId: string) => {
    const result = await cancelProjectInvite(inviteId);
    if (result.error) {
      setAlertMessage({ type: "error", message: result.error });
    } else {
      setAlertMessage({ type: "success", message: "Uitnodiging ingetrokken" });
      await loadData();
    }
  };

  const handleRemoveCollaborator = async (
    collaboratorId: string,
    collaboratorEmail: string
  ) => {
    const result = await removeProjectCollaborator(
      collaboratorId,
      userEmail,
      userName,
      projectName,
      collaboratorEmail,
      projectId
    );

    if (result.error) {
      setAlertMessage({ type: "error", message: result.error });
    } else {
      setAlertMessage({ type: "success", message: "Collega verwijderd" });
      await loadData();
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString("nl-NL", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="secondary" className="gap-1">
            <Clock className="size-3" />
            In afwachting
          </Badge>
        );
      case "accepted":
        return (
          <Badge variant="default" className="gap-1 bg-green-500">
            <CheckCircle2 className="size-3" />
            Geaccepteerd
          </Badge>
        );
      case "declined":
        return (
          <Badge variant="destructive" className="gap-1">
            <XCircle className="size-3" />
            Geweigerd
          </Badge>
        );
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Alert Message */}
      {alertMessage && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className={`p-4 rounded-lg border flex items-center gap-3 ${
            alertMessage.type === "success"
              ? "bg-green-50 border-green-200 text-green-800 dark:bg-green-950 dark:border-green-800 dark:text-green-200"
              : "bg-red-50 border-red-200 text-red-800 dark:bg-red-950 dark:border-red-800 dark:text-red-200"
          }`}
        >
          {alertMessage.type === "success" ? (
            <CheckCircle2 className="size-5 shrink-0" />
          ) : (
            <AlertCircle className="size-5 shrink-0" />
          )}
          <p className="flex-1">{alertMessage.message}</p>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setAlertMessage(null)}
            className="h-auto p-1"
          >
            <XCircle className="size-4" />
          </Button>
        </motion.div>
      )}

      {/* Header */}
      <Title 
        title="Collega's Uitnodigen"
        description={`Nodig teamleden uit om samen te werken aan ${projectName}`}
      />

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column - Active Collaborators */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="bg-[var(--dashboard-card)] border rounded-lg p-6 shadow-sm"
        >
          <h2 className="text-xl font-semibold mb-4">Actieve Collega's</h2>
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
          ) : collaborators.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              Nog geen actieve collega's
            </p>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>E-mailadres</TableHead>
                    <TableHead>Toegevoegd door</TableHead>
                    <TableHead>Toegevoegd op</TableHead>
                    <TableHead className="text-right">Acties</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {collaborators.map((collaborator) => (
                    <TableRow key={collaborator.id}>
                      <TableCell className="font-medium">
                        {collaborator.userEmail}
                      </TableCell>
                      <TableCell>{collaborator.addedBy}</TableCell>
                      <TableCell>{formatDate(collaborator.createdAt)}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() =>
                            handleRemoveCollaborator(
                              collaborator.id,
                              collaborator.userEmail
                            )
                          }
                          className="gap-2"
                        >
                          <Trash2 className="size-4" />
                          Verwijderen
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </motion.div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Invite Form */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="bg-[var(--dashboard-card)] border rounded-lg p-6 shadow-sm"
          >
            <h2 className="text-xl font-semibold mb-4">Nieuwe Uitnodiging</h2>
            <div className="flex gap-3">
              <Input
                type="email"
                placeholder="collega@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendInvite()}
                disabled={sendingInvite}
                className="flex-1"
              />
              <Button
                onClick={handleSendInvite}
                disabled={sendingInvite || !email}
                className="gap-2"
              >
                {sendingInvite ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Verzenden...
                  </>
                ) : (
                  <>
                    <Send className="size-4" />
                    Verstuur
                  </>
                )}
              </Button>
            </div>
          </motion.div>

          {/* Pending Invites */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="bg-[var(--dashboard-card)] border rounded-lg p-6 shadow-sm"
          >
            <h2 className="text-xl font-semibold mb-4">Openstaande Uitnodigingen</h2>
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="size-6 animate-spin text-muted-foreground" />
              </div>
            ) : invites.filter(i => i.status === "pending").length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                Geen openstaande uitnodigingen
              </p>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>E-mailadres</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Verzonden op</TableHead>
                      <TableHead>Verloopt op</TableHead>
                      <TableHead className="text-right">Acties</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {invites.filter(i => i.status === "pending").map((invite) => (
                      <TableRow key={invite.id}>
                        <TableCell className="font-medium">
                          {invite.inviteeEmail}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="gap-1">
                            <Clock className="size-3" />
                            In afwachting
                          </Badge>
                        </TableCell>
                        <TableCell>{formatDate(invite.createdAt)}</TableCell>
                        <TableCell>
                          {new Date(invite.expiresAt) < new Date() ? (
                            <Badge variant="destructive">Verlopen</Badge>
                          ) : (
                            formatDate(invite.expiresAt)
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleCancelInvite(invite.id)}
                            className="gap-2"
                          >
                            <Trash2 className="size-4" />
                            Intrekken
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
