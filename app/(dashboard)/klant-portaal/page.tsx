import SignOutBtn from "@/components/dashboard/sign-out-btn";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function KlantPortaal() {
    const session = await auth.api.getSession({
        headers: await headers()
    })

    if (!session) {
        redirect("/inloggen")
    }
    
    return (
        <div>
            <h1>Klant Portaal</h1>
            <p>Welkom, {session.user?.name}</p>
            <p>Je email is {session.user?.email}</p>
            <p>Je email is geverifieerd: {session.user?.emailVerified ? "Ja" : "Nee"}</p>
            <p>Je rol is {session.user.role}</p>
            <p>Je account is gemaakt op {session.user?.createdAt.toLocaleTimeString('nl-BE')}</p>
            <p>Je account is bijgewerkt op {session.user?.updatedAt.toLocaleTimeString('nl-BE')}</p>
            <SignOutBtn />
        </div>
    );
}