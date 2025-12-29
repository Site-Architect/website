"use client";

import Image from "next/image";
import { authClient } from "@/lib/auth-client";
import { Loader } from "lucide-react";
import SignOutBtn from "../sign-out-btn";

export default function ProfileCard() {

    const { data: session } = authClient.useSession();
    const user = session?.user;

    return user ? (
        <div className="w-full bg-[var(--dashboard-card)] shadow-md rounded-lg border-[var(--dashboard-card-border)] p-4 space-y-4">
            <div className="flex items-center gap-4">
                <Image src={user.image || ""} alt="Profile" width={75} height={75} className="rounded-full" />
            </div>
            <div className="space-y-1">
                <h2 className="text-2xl font-semibold">{user.name}</h2>
                <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
            <SignOutBtn />
        </div>
    ) : <Loader className="size-4 animate-spin" />;
}