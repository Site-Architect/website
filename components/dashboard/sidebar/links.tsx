import { IconDashboard, IconSettings, IconUser } from "@tabler/icons-react";
import { DashboardSidebarType, Links } from ".";
import { FileArchive, FileText, Users, Receipt, UserCog, Palette, Activity, MessageCircle } from "lucide-react";

type LinksList = Record<DashboardSidebarType, Links[]>;

export const linksList: LinksList = {
    user: [
        {
            label: "Dashboard",
            href: "/klant-portaal",
            icon: <IconDashboard />,
        },
        {
            label: "Facturen & Abonnementen",
            href: "/klant-portaal/facturen",
            icon: <Receipt />,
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
    ],
    admin: [
        {
            label: "Klanten Beheren",
            href: "/klant-portaal/admin",
            icon: <Users />,
        },
        {
            label: "Projecten Beheren",
            href: "/klant-portaal/admin/projecten-beheren",
            icon: <FileText />,
        },
        {
            label: "Project Aanvragen",
            href: "/klant-portaal/admin/project-aanvragen",
            icon: <FileArchive />,
        }
    ],
    project: [
        {
            label: "Project Manager",
            href: "",
            icon: <UserCog />,
        },
        {
            label: "Status",
            href: "/status",
            icon: <Activity />,
        },
        {
            label: "Website Designer",
            href: "/website-designer",
            icon: <Palette />,
        },
        {
            label: "Invite Colleagues",
            href: "/invite-colleagues",
            icon: <Users />,
        },
        {
            label: "Support",
            href: "/support",
            icon: <MessageCircle />,
        }
    ]
}
