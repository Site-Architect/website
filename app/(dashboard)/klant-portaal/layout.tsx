import { DashboardSidebar, UserRole } from "@/components/dashboard/sidebar";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function KlantPortaalLayout({ children }: { children: React.ReactNode }) {
    const session = await auth.api.getSession({
        headers: await headers()
    })

    if (!session) {
        redirect("/inloggen")
    }
    
    return <>
        <DashboardSidebar role={session.user.role as UserRole}>
            <main className="p-4 md:p-12 w-full overflow-y-auto  mt-16 md:mt-0">
                {children}
            </main>
        </DashboardSidebar>
    </>
}