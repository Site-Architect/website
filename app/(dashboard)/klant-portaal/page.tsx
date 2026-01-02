import Title from "@/components/dashboard/title";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { projects } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function KlantPortaal() {
    const session = await auth.api.getSession({
        headers: await headers()
    })

    if (!session) {
        redirect("/inloggen")
    }

    const projectsData = await db.select().from(projects).where(eq(projects.ownerId, session.user.id))
    
    console.log(projectsData)

    return (
        <div>
            <Title title="Klant Portaal" description="Hier kunt u uw project (websites) beheren." />

        </div>
    );
}