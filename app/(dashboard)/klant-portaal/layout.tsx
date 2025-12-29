import { DashboardSidebar } from "@/components/dashboard/sidebar";
import type { Links } from "@/components/dashboard/sidebar";
import { IconDashboard, IconSettings, IconUser } from "@tabler/icons-react";

const links: Links[] = [
    {
        label: "Dashboard",
        href: "/klant-portaal",
        icon: <IconDashboard />,
    },
    {
        label: "Profiel",
        href: "/klant-portaal/profiel",
        icon: <IconUser />,
    },
    {
        label: "Instellingen",
        href: "/klant-portaal/instellingen",
        icon: <IconSettings />,
    },
]


export default function KlantPortaalLayout({ children }: { children: React.ReactNode }) {
    return <>
        <DashboardSidebar links={links}>
            <main className="p-4 md:p-12 w-full mt-16 md:mt-0">
                {children}
            </main>
        </DashboardSidebar>
    </>
}