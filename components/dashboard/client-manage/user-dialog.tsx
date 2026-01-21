"use client";

import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UserWithProjects } from ".";
import Image from "next/image";
import { Calendar, Mail, Shield, CheckCircle, XCircle, FolderOpen, Receipt, CreditCard, Loader2, Save } from "lucide-react";
import Notes from "./notes";
import InvoiceManagement from "./invoices";
import SubscriptionManagement from "./subscriptions";
import { updateUserMaxProjects } from "@/app/actions/admin/projects";
import { toast } from "sonner";

export default function UserDialog({
    user,
    open,
    onOpenChange,
}: {
    user: UserWithProjects;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const [maxProjects, setMaxProjects] = useState(user.maxProjects);
    const [isUpdating, setIsUpdating] = useState(false);

    const handleUpdateMaxProjects = async () => {
        if (maxProjects === user.maxProjects) return;
        
        setIsUpdating(true);
        try {
            const result = await updateUserMaxProjects(user.id, maxProjects);
            if (result.success) {
                toast.success("Maximum projecten bijgewerkt");
            } else {
                toast.error(result.error || "Kon maximum projecten niet bijwerken");
                setMaxProjects(user.maxProjects); // Reset on error
            }
        } catch {
            toast.error("Er is een fout opgetreden");
            setMaxProjects(user.maxProjects);
        } finally {
            setIsUpdating(false);
        }
    };

    const formatDate = (date: Date) => {
        return new Date(date).toLocaleDateString("nl-NL", {
            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const getRoleBadgeVariant = (role: string) => {
        switch (role) {
            case "admin":
                return "destructive";
            case "developer":
                return "secondary";
            default:
                return "default";
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="w-[95vw] sm:max-w-7xl lg:max-w-7xl h-[85vh] max-h-[85vh] flex flex-col p-0 gap-0">
                <DialogHeader className="px-6 pt-6 pb-4 border-b shrink-0">
                    <div className="flex items-center gap-4">
                        <Image
                            src={user.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || user.email)}&background=random`}
                            alt={user.name}
                            width={64}
                            height={64}
                            className="rounded-full"
                        />
                        <div>
                            <DialogTitle className="text-2xl">{user.name}</DialogTitle>
                            <DialogDescription className="text-base mt-1">
                                {user.email}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <div className="flex-1 flex overflow-hidden min-h-0">
                    <Tabs defaultValue="overview" className="flex-1 flex flex-row overflow-hidden">
                        <div className="w-64 border-r shrink-0 flex flex-col">
                            <TabsList className="flex mt-10 flex-col h-25 w-full bg-transparent p-2 gap-1">
                                <TabsTrigger 
                                    value="overview" 
                                    className="w-full justify-start data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                                >
                                    <Shield className="size-4 mr-2" />
                                    Overzicht
                                </TabsTrigger>
                                <TabsTrigger 
                                    value="projects" 
                                    className="w-full justify-start data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                                >
                                    <FolderOpen className="size-4 mr-2" />
                                    Projecten ({user.projects.length})
                                </TabsTrigger>
                                <TabsTrigger 
                                    value="invoices" 
                                    className="w-full justify-start data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                                >
                                    <Receipt className="size-4 mr-2" />
                                    Facturen
                                </TabsTrigger>
                                <TabsTrigger 
                                    value="subscriptions" 
                                    className="w-full justify-start data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                                >
                                    <CreditCard className="size-4 mr-2" />
                                    Abonnementen
                                </TabsTrigger>
                                <TabsTrigger 
                                    value="details" 
                                    className="w-full justify-start data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                                >
                                    <Mail className="size-4 mr-2" />
                                    Details
                                </TabsTrigger>
                            </TabsList>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto min-w-0">

                        <TabsContent value="overview" className="space-y-4 p-6 m-0">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2 p-4 rounded-lg border bg-muted/50">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Shield className="size-4" />
                                    <span>Rol</span>
                                </div>
                                <Badge variant={getRoleBadgeVariant(user.role)} className="text-sm">
                                    {user.role}
                                </Badge>
                            </div>

                            <div className="space-y-2 p-4 rounded-lg border bg-muted/50">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Mail className="size-4" />
                                    <span>Email Status</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    {user.emailVerified ? (
                                        <>
                                            <CheckCircle className="size-4 text-green-500" />
                                            <span className="text-sm font-medium">Geverifieerd</span>
                                        </>
                                    ) : (
                                        <>
                                            <XCircle className="size-4 text-red-500" />
                                            <span className="text-sm font-medium">Niet geverifieerd</span>
                                        </>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2 p-4 rounded-lg border bg-muted/50">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Calendar className="size-4" />
                                    <span>Aangemaakt</span>
                                </div>
                                <p className="text-sm font-medium">{formatDate(user.createdAt)}</p>
                            </div>

                            <div className="space-y-2 p-4 rounded-lg border bg-muted/50">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Calendar className="size-4" />
                                    <span>Laatst bijgewerkt</span>
                                </div>
                                <p className="text-sm font-medium">{formatDate(user.updatedAt)}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 rounded-lg border bg-muted/50">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                                    <FolderOpen className="size-4" />
                                    <span>Projecten Overzicht</span>
                                </div>
                                <p className="text-2xl font-bold">{user.projects.length}</p>
                                <p className="text-sm text-muted-foreground">
                                    {user.projects.length === 1 ? "project" : "projecten"} beheerd door deze gebruiker
                                </p>
                            </div>

                            <div className="p-4 rounded-lg border bg-muted/50">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                                    <FolderOpen className="size-4" />
                                    <span>Maximum Projecten</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Input
                                        type="number"
                                        min={0}
                                        max={100}
                                        value={maxProjects}
                                        onChange={(e) => setMaxProjects(parseInt(e.target.value) || 0)}
                                        className="w-20 h-9"
                                        disabled={isUpdating}
                                    />
                                    <Button
                                        size="sm"
                                        onClick={handleUpdateMaxProjects}
                                        disabled={isUpdating || maxProjects === user.maxProjects}
                                    >
                                        {isUpdating ? (
                                            <Loader2 className="size-4 animate-spin" />
                                        ) : (
                                            <Save className="size-4" />
                                        )}
                                    </Button>
                                </div>
                                <p className="text-sm text-muted-foreground mt-2">
                                    Huidig: {user.projects.length} / {user.maxProjects}
                                </p>
                            </div>
                        </div>
                    </TabsContent>

                        <TabsContent value="projects" className="space-y-4 p-6 m-0">
                        {user.projects.length === 0 ? (
                            <div className="text-center py-8 text-muted-foreground">
                                <FolderOpen className="size-12 mx-auto mb-4 opacity-50" />
                                <p>Deze gebruiker heeft nog geen projecten</p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {user.projects.map((project) => (
                                    <div
                                        key={project.id}
                                        className="p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <h4 className="font-semibold">{project.name}</h4>
                                                <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                                                    <span className="flex items-center gap-1">
                                                        <Calendar className="size-3" />
                                                        Aangemaakt: {new Date(project.createdAt).toLocaleDateString("nl-NL", {
                                                            day: "numeric",
                                                            month: "short",
                                                            year: "numeric",
                                                        })}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <Calendar className="size-3" />
                                                        Bijgewerkt: {new Date(project.updatedAt).toLocaleDateString("nl-NL", {
                                                            day: "numeric",
                                                            month: "short",
                                                            year: "numeric",
                                                        })}
                                                    </span>
                                                </div>
                                            </div>
                                            <Badge variant="outline">Project ID: {project.id.slice(0, 8)}...</Badge>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </TabsContent>

                        <TabsContent value="invoices" className="space-y-4 p-6 m-0">
                            <InvoiceManagement 
                                stripeCustomerId={user.stripeCustomerId} 
                                userId={user.id} 
                            />
                        </TabsContent>

                        <TabsContent value="subscriptions" className="space-y-4 p-6 m-0">
                            <SubscriptionManagement 
                                stripeCustomerId={user.stripeCustomerId} 
                                userId={user.id} 
                            />
                        </TabsContent>

                        <TabsContent value="details" className="space-y-4 p-6 m-0">
                        <div className="space-y-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                            <div className="p-4 rounded-lg h-full border">
                                <h4 className="font-semibold mb-3">Gebruikers Informatie</h4>
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">Gebruikers ID</span>
                                        <span className="text-sm font-mono">{user.id}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">Naam</span>
                                        <span className="text-sm font-medium">{user.name}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">Email</span>
                                        <span className="text-sm font-medium">{user.email}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">Rol</span>
                                        <Badge variant={getRoleBadgeVariant(user.role)}>
                                            {user.role}
                                        </Badge>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">Email Geverifieerd</span>
                                        <Badge variant={user.emailVerified ? "default" : "secondary"}>
                                            {user.emailVerified ? "Ja" : "Nee"}
                                        </Badge>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">Profielfoto</span>
                                        <span className="text-sm">
                                            {user.image ? "Aanwezig" : "Niet ingesteld"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="p-4 rounded-lg border">
                                <h4 className="font-semibold mb-3">Account Informatie</h4>
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">Account Aangemaakt</span>
                                        <span className="text-sm">{formatDate(user.createdAt)}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">Laatst Bijgewerkt</span>
                                        <span className="text-sm">{formatDate(user.updatedAt)}</span>
                                    </div>
                                </div>
                            </div>

                            <Notes />
                        </div>
                        </TabsContent>
                        </div>
                    </Tabs>
                </div>
            </DialogContent>
        </Dialog>
    );
}

