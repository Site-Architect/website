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
        </div>
    );
}