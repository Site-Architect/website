"use client";

import { authClient } from "@/lib/auth-client";
import { Button } from "../ui/button";
import { useRouter } from "next/navigation";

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
        <Button onClick={signOut}>Uitloggen</Button>
    )
}