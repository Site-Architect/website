"use client";

import { useState } from "react";
import { Plus, Loader2, Check, X } from "lucide-react";
import { motion } from "motion/react";
import { submitProject, withdrawProject } from "@/app/actions/projects";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

export default function ProjectPageHeaderRequest({
    projectId,
    submitted,
    active,
}: {
    projectId: string;
    submitted: boolean;
    active: boolean;
}) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isWithdrawing, setIsWithdrawing] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);
    const router = useRouter();

    const handleSubmit = async () => {
        if (submitted || isSubmitting) return;

        setIsSubmitting(true);
        try {
            const result = await submitProject(projectId);
            if (result.success) {
                toast.success(result.message || "Project succesvol ingediend");
                router.refresh();
            } else {
                toast.error(result.error || "Fout bij indienen project");
            }
        } catch (error) {
            toast.error("Er is een fout opgetreden");
            console.error(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleWithdraw = async () => {
        if (!submitted || isWithdrawing) return;

        setIsWithdrawing(true);
        try {
            const result = await withdrawProject(projectId);
            if (result.success) {
                toast.success(result.message || "Indiening succesvol ingetrokken");
                setDialogOpen(false);
                router.refresh();
            } else {
                toast.error(result.error || "Fout bij intrekken indiening");
            }
        } catch (error) {
            toast.error("Er is een fout opgetreden");
            console.error(error);
        } finally {
            setIsWithdrawing(false);
        }
    };

    if (active) {
        return (
            <div className="flex flex-wrap items-center gap-2">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-2 px-4 py-2 bg-green-500/10 text-green-600 rounded-lg text-sm font-medium border border-green-500/20"
                >
                    <Check className="size-4" />
                    <span>Actief</span>
                </motion.div>
            </div>
        );
    }

    if (submitted) {
        return (
            <div className="flex flex-wrap items-center gap-2">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-2 px-4 py-2 bg-green-500/10 text-green-600 rounded-lg text-sm font-medium border border-green-500/20"
                >
                    <Check className="size-4" />
                    <span>Ingediend</span>
                </motion.div>
                
                <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
                    <AlertDialogTrigger asChild>
                        <Button
                            variant="outline"
                            size="sm"
                            className="text-orange-600 border-orange-500/30 hover:bg-orange-500/10 hover:text-orange-700"
                        >
                            <X className="size-4 mr-1" />
                            Intrekken
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Indiening intrekken?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Weet u zeker dat u de indiening wilt intrekken?
                                U kunt het project later opnieuw indienen.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel disabled={isWithdrawing}>
                                Annuleren
                            </AlertDialogCancel>
                            <AlertDialogAction
                                onClick={handleWithdraw}
                                disabled={isWithdrawing}
                                className="bg-orange-600 hover:bg-orange-700"
                            >
                                {isWithdrawing ? (
                                    <>
                                        <Loader2 className="size-4 mr-2 animate-spin" />
                                        Intrekken...
                                    </>
                                ) : (
                                    "Ja, intrekken"
                                )}
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        );
    }

    return (
        <div className="flex flex-wrap items-center gap-2">
            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex cursor-pointer items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
            {isSubmitting ? (
                <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Indienen...</span>
                </>
            ) : (
                <>
                    <Plus className="size-4" />
                    <span>Indienen (vrijblijvend)</span>
                </>
            )}
            </motion.button>
        </div>
    );
}
