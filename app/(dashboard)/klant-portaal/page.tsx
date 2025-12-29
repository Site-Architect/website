import Title from "@/components/dashboard/title";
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
            <Title title="Klant Portaal" description="Hier kunt u uw project (websites) beheren." />
        </div>
    );
}