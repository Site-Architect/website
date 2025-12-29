"use client";

import { authClient } from "@/lib/auth-client";
import { Button } from "../ui/button";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export default function SignOutBtn() {
    const router = useRouter();

    const signOut = async () => {	
        await authClient.signOut({
            fetchOptions: {
                onSuccess: () => {
                    router.push("/inloggen");
                },
            },
        });
    }
    
    return (
        <Button className="cursor-pointer w-max group relative overflow-x-hidden border border-transparent hover:border-red-600 transition-all duration-300" variant="destructive" size="sm" onClick={signOut}>
            <LogOut className="size-4 -ml-[30px] group-hover:ml-0 transition-all duration-300" />
            <span className="ml-2 group-hover:ml-0 transition-all duration-300">Uitloggen</span>
        </Button>
    )
}