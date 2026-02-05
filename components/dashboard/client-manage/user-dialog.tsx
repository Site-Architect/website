"use client";

import { useState, useEffect } from "react";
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
import { Calendar, Mail, Shield, CheckCircle, XCircle, FolderOpen, Receipt, CreditCard, Loader2, Save, Eye} from "lucide-react";
import Notes from "./notes";
import InvoiceManagement from "./invoices";
import SubscriptionManagement from "./subscriptions";
import { updateUserMaxProjects } from "@/app/actions/admin/projects";
import { toast } from "sonner";
import Link from "next/link";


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
    const [hasUnpaidInvoices, setHasUnpaidInvoices] = useState(false);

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

    // Check for unpaid invoices when dialog opens
    useEffect(() => {
        if (open && user.stripeCustomerId) {
            const checkUnpaidInvoices = async () => {
                try {
                    const response = await fetch(
                        `/api/invoices?customerId=${user.stripeCustomerId}`
                    );
                    const data = await response.json();
                    
                    if (response.ok && data.invoices) {
                        const unpaidCount = data.invoices.filter(
                            (invoice: { status: string }) => invoice.status === "open"
                        ).length;
                        setHasUnpaidInvoices(unpaidCount > 0);
                    }
                } catch (error) {
                    // Silently fail - don't show error for this check
                    console.error("Error checking unpaid invoices:", error);
                }
            };
            
            checkUnpaidInvoices();
        }
    }, [open, user.stripeCustomerId]);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="w-[95vw] max-w-[95vw] sm:max-w-[90vw] md:max-w-4xl lg:max-w-6xl xl:max-w-7xl h-[90vh] sm:h-[85vh] max-h-[90vh] sm:max-h-[85vh] flex flex-col p-0 gap-0">
                <DialogHeader className="px-4 sm:px-6 pt-4 sm:pt-6 pb-3 sm:pb-4 border-b shrink-0">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
                        <Image
                            src={user.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || user.email)}&background=random`}
                            alt={user.name}
                            width={64}
                            height={64}
                            className="rounded-full shrink-0 w-12 h-12 sm:w-16 sm:h-16"
                        />
                        <div className="min-w-0 flex-1">
                            <DialogTitle className="text-xl sm:text-2xl truncate">{user.name}</DialogTitle>
                            <DialogDescription className="text-sm sm:text-base mt-1 truncate">
                                {user.email}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <div className="flex-1 flex flex-col sm:flex-row overflow-hidden min-h-0">
                    <Tabs defaultValue="overview" className="flex-1 flex flex-col sm:flex-row overflow-hidden">
                        <div className="w-full sm:w-48 lg:w-64 border-b sm:border-b-0 sm:border-r shrink-0 flex flex-col bg-muted/30 sm:bg-transparent">
                            <TabsList className="flex flex-row sm:flex-col mt-0 sm:mt-10 h-auto sm:h-auto w-full bg-transparent p-2 gap-1 overflow-x-auto sm:overflow-x-visible">
                                <TabsTrigger 
                                    value="overview" 
                                    className="w-auto sm:w-full justify-start flex-shrink-0 sm:flex-shrink data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-xs sm:text-sm"
                                >
                                    <Shield className="size-3 sm:size-4 mr-1 sm:mr-2" />
                                    <span className="hidden xs:inline">Overzicht</span>
                                    <span className="xs:hidden">Overzicht</span>
                                </TabsTrigger>
                                <TabsTrigger 
                                    value="projects" 
                                    className="w-auto sm:w-full justify-start flex-shrink-0 sm:flex-shrink data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-xs sm:text-sm"
                                >
                                    <FolderOpen className="size-3 sm:size-4 mr-1 sm:mr-2" />
                                    Projecten ({user.projects.length})
                                </TabsTrigger>
                                <TabsTrigger 
                                    value="invoices" 
                                    className="w-auto sm:w-full justify-start flex-shrink-0 sm:flex-shrink data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-xs sm:text-sm relative"
                                >
                                    <Receipt className="size-3 sm:size-4 mr-1 sm:mr-2" />
                                    <span className="flex items-center gap-1.5">
                                        Facturen
                                        {hasUnpaidInvoices && (
                                            <span className="relative flex h-2 w-2 shrink-0">
                                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                                            </span>
                                        )}
                                    </span>
                                </TabsTrigger>
                                <TabsTrigger 
                                    value="subscriptions" 
                                    className="w-auto sm:w-full justify-start flex-shrink-0 sm:flex-shrink data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-xs sm:text-sm"
                                >
                                    <CreditCard className="size-3 sm:size-4 mr-1 sm:mr-2" />
                                    <span className="hidden sm:inline">Abonnementen</span>
                                    <span className="sm:hidden">Abonnement</span>
                                </TabsTrigger>
                                <TabsTrigger 
                                    value="details" 
                                    className="w-auto sm:w-full justify-start flex-shrink-0 sm:flex-shrink data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-xs sm:text-sm"
                                >
                                    <Mail className="size-3 sm:size-4 mr-1 sm:mr-2" />
                                    Details
                                </TabsTrigger>
                            </TabsList>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto min-w-0 min-h-0">

                        <TabsContent value="overview" className="space-y-4 p-4 sm:p-6 m-0">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                            <div className="space-y-2 p-3 sm:p-4 rounded-lg border bg-muted/50">
                                <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
                                    <Shield className="size-3 sm:size-4" />
                                    <span>Rol</span>
                                </div>
                                <Badge variant={getRoleBadgeVariant(user.role)} className="text-xs sm:text-sm">
                                    {user.role}
                                </Badge>
                            </div>

                            <div className="space-y-2 p-3 sm:p-4 rounded-lg border bg-muted/50">
                                <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
                                    <Mail className="size-3 sm:size-4" />
                                    <span>Email Status</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    {user.emailVerified ? (
                                        <>
                                            <CheckCircle className="size-3 sm:size-4 text-green-500" />
                                            <span className="text-xs sm:text-sm font-medium">Geverifieerd</span>
                                        </>
                                    ) : (
                                        <>
                                            <XCircle className="size-3 sm:size-4 text-red-500" />
                                            <span className="text-xs sm:text-sm font-medium">Niet geverifieerd</span>
                                        </>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2 p-3 sm:p-4 rounded-lg border bg-muted/50">
                                <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
                                    <Calendar className="size-3 sm:size-4" />
                                    <span>Aangemaakt</span>
                                </div>
                                <p className="text-xs sm:text-sm font-medium break-words">{formatDate(user.createdAt)}</p>
                            </div>

                            <div className="space-y-2 p-3 sm:p-4 rounded-lg border bg-muted/50">
                                <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
                                    <Calendar className="size-3 sm:size-4" />
                                    <span>Laatst bijgewerkt</span>
                                </div>
                                <p className="text-xs sm:text-sm font-medium break-words">{formatDate(user.updatedAt)}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                            <div className="p-3 sm:p-4 rounded-lg border bg-muted/50">
                                <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground mb-2">
                                    <FolderOpen className="size-3 sm:size-4" />
                                    <span>Projecten Overzicht</span>
                                </div>
                                <p className="text-xl sm:text-2xl font-bold">{user.projects.length}</p>
                                <p className="text-xs sm:text-sm text-muted-foreground">
                                    {user.projects.length === 1 ? "project" : "projecten"} beheerd door deze gebruiker
                                </p>
                            </div>

                            <div className="p-3 sm:p-4 rounded-lg border bg-muted/50">
                                <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground mb-2">
                                    <FolderOpen className="size-3 sm:size-4" />
                                    <span>Maximum Projecten</span>
                                </div>
                                <div className="flex items-center gap-2 flex-wrap">
                                    <Input
                                        type="number"
                                        min={0}
                                        max={100}
                                        value={maxProjects}
                                        onChange={(e) => setMaxProjects(parseInt(e.target.value) || 0)}
                                        className="w-20 h-8 sm:h-9 text-sm"
                                        disabled={isUpdating}
                                    />
                                    <Button
                                        size="sm"
                                        onClick={handleUpdateMaxProjects}
                                        disabled={isUpdating || maxProjects === user.maxProjects}
                                        className="h-8 sm:h-9"
                                    >
                                        {isUpdating ? (
                                            <Loader2 className="size-3 sm:size-4 animate-spin" />
                                        ) : (
                                            <Save className="size-3 sm:size-4" />
                                        )}
                                    </Button>
                                </div>
                                <p className="text-xs sm:text-sm text-muted-foreground mt-2">
                                    Huidig: {user.projects.length} / {user.maxProjects}
                                </p>
                            </div>
                        </div>
                    </TabsContent>

                        <TabsContent value="projects" className="space-y-4 p-4 sm:p-6 m-0">
                        {user.projects.length === 0 ? (
                            <div className="text-center py-8 text-muted-foreground">
                                <FolderOpen className="size-8 sm:size-12 mx-auto mb-4 opacity-50" />
                                <p className="text-sm sm:text-base">Deze gebruiker heeft nog geen projecten</p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {user.projects.map((project) => (
                                    <div
                                        key={project.id}
                                        className="p-3 sm:p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                                    >
                                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-semibold text-sm sm:text-base truncate">{project.name}</h4>
                                                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mt-2 text-xs sm:text-sm text-muted-foreground">
                                                    <span className="flex items-center gap-1">
                                                        <Calendar className="size-3 shrink-0" />
                                                        <span className="truncate">Aangemaakt: {new Date(project.createdAt).toLocaleDateString("nl-NL", {
                                                            day: "numeric",
                                                            month: "short",
                                                            year: "numeric",
                                                        })}</span>
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <Calendar className="size-3 shrink-0" />
                                                        <span className="truncate">Bijgewerkt: {new Date(project.updatedAt).toLocaleDateString("nl-NL", {
                                                            day: "numeric",
                                                            month: "short",
                                                            year: "numeric",
                                                        })}</span>
                                                    </span>
                                                </div>
                                            </div>


                                            <div className="flex items-center gap-2">
                                                <Button 
                                                    variant="default" 
                                                    size="sm" 
                                                    className="h-8 gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
                                                    asChild
                                                >
                                                    <Link href={`/klant-portaal/project/${project.id}`}>
                                                        <Eye className="size-4" />
                                                        Project Overzicht
                                                    </Link>
                                                </Button>
                                                <Badge variant="outline" className="text-xs font-mono bg-muted/50">
                                                    ID: {project.id.slice(0, 8)}...
                                                </Badge>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </TabsContent>

                        <TabsContent value="invoices" className="space-y-4 p-4 sm:p-6 m-0">
                            <InvoiceManagement 
                                stripeCustomerId={user.stripeCustomerId} 
                                userId={user.id} 
                            />
                        </TabsContent>

                        <TabsContent value="subscriptions" className="space-y-4 p-4 sm:p-6 m-0">
                            <SubscriptionManagement 
                                stripeCustomerId={user.stripeCustomerId} 
                                userId={user.id} 
                            />
                        </TabsContent>

                        <TabsContent value="details" className="space-y-4 p-4 sm:p-6 m-0">
                        <div className="space-y-4 grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
                            <div className="p-3 sm:p-4 rounded-lg h-full border">
                                <h4 className="font-semibold mb-3 text-sm sm:text-base">Gebruikers Informatie</h4>
                                <div className="space-y-2 sm:space-y-3">
                                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-0">
                                        <span className="text-xs sm:text-sm text-muted-foreground">Gebruikers ID</span>
                                        <span className="text-xs sm:text-sm font-mono break-all sm:break-normal">{user.id}</span>
                                    </div>
                                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-0">
                                        <span className="text-xs sm:text-sm text-muted-foreground">Naam</span>
                                        <span className="text-xs sm:text-sm font-medium truncate">{user.name}</span>
                                    </div>
                                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-0">
                                        <span className="text-xs sm:text-sm text-muted-foreground">Email</span>
                                        <span className="text-xs sm:text-sm font-medium truncate">{user.email}</span>
                                    </div>
                                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-0">
                                        <span className="text-xs sm:text-sm text-muted-foreground">Rol</span>
                                        <Badge variant={getRoleBadgeVariant(user.role)} className="text-xs sm:text-sm w-fit">
                                            {user.role}
                                        </Badge>
                                    </div>
                                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-0">
                                        <span className="text-xs sm:text-sm text-muted-foreground">Email Geverifieerd</span>
                                        <Badge variant={user.emailVerified ? "default" : "secondary"} className="text-xs sm:text-sm w-fit">
                                            {user.emailVerified ? "Ja" : "Nee"}
                                        </Badge>
                                    </div>
                                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-0">
                                        <span className="text-xs sm:text-sm text-muted-foreground">Profielfoto</span>
                                        <span className="text-xs sm:text-sm">
                                            {user.image ? "Aanwezig" : "Niet ingesteld"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="p-3 sm:p-4 rounded-lg border">
                                <h4 className="font-semibold mb-3 text-sm sm:text-base">Account Informatie</h4>
                                <div className="space-y-2 sm:space-y-3">
                                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-0">
                                        <span className="text-xs sm:text-sm text-muted-foreground">Account Aangemaakt</span>
                                        <span className="text-xs sm:text-sm break-words">{formatDate(user.createdAt)}</span>
                                    </div>
                                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-0">
                                        <span className="text-xs sm:text-sm text-muted-foreground">Laatst Bijgewerkt</span>
                                        <span className="text-xs sm:text-sm break-words">{formatDate(user.updatedAt)}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="lg:col-span-2">
                                <Notes />
                            </div>
                        </div>
                        </TabsContent>
                        </div>
                    </Tabs>
                </div>
            </DialogContent>
        </Dialog>
    );
}

