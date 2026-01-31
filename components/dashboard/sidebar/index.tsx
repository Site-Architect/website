"use client";
import React, { useEffect, useState } from "react";
import { Sidebar, SidebarBody, SidebarLink } from "@/components/ui/sidebar";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import Image from "next/image";
import { LayoutDashboard } from "lucide-react";
import { usePathname } from "next/navigation";
import { linksList } from "./links";
import BackToDashboard from "./back-to-dashboard";
import { logoConfig } from "./logo-config";

export type Links = {
  label: string;
  href: string;
  icon: React.JSX.Element | React.ReactNode;
}

export type DashboardSidebarType = "user" | "project" | "admin";
export type UserRole = "user" | "admin";

export function DashboardSidebar({children, role}: { children: React.ReactNode, role: UserRole}) {
    const [open, setOpen] = useState(false);
    const { data: session } = authClient.useSession();
    const [links, setLinks] = useState<Links[]>([]);
    const user  = session?.user;
    const pathname = usePathname();
    const [type, setType] = useState<DashboardSidebarType>("user");

    useEffect(() => {
      if (pathname.includes("/klant-portaal/admin")) {
        setLinks(linksList["admin"]);
        setType("admin");
      } else if (pathname.includes("/klant-portaal/project")) {
        // Extract project ID from pathname
        const projectIdMatch = pathname.match(/\/klant-portaal\/project\/([^/]+)/);
        const projectId = projectIdMatch ? projectIdMatch[1] : "";

        // Map project links with dynamic project ID
        let projectLinks = linksList["project"].map(link => ({
          ...link,
          href: `/klant-portaal/project/${projectId}` + link.href,
        }));

        setLinks(projectLinks);
        setType("project");

        if (projectId) {
          let cancelled = false;
          fetch(`/api/project/${projectId}/active`, { credentials: "include" })
            .then(res => res.ok ? res.json() : { active: false })
            .then((data: { active?: boolean }) => {
              if (cancelled) return;
              const active = data?.active ?? false;
              const filtered = active ? projectLinks : projectLinks.filter(link => !link.href.endsWith("/status"));
              setLinks(filtered);
            })
            .catch(() => {
              if (!cancelled) setLinks(projectLinks.filter(link => !link.href.endsWith("/status")));
            });
          return () => { cancelled = true; };
        }
      } else {
        setType("user");
        if (role === "user") {
          setLinks(linksList["user"]);
        } else {
          setLinks([...linksList["user"], {
            label: "Admin",
            href: "/klant-portaal/admin",
            icon: <LayoutDashboard />,
          }]);
        }
      }
    }, [pathname, role]);

    return (
    <div
      className={cn(
        "mx-auto flex w-full  flex-1 flex-col overflow-hidden md:flex-row",
        "h-screen", // for your use case, use `h-screen` instead of `h-[60vh]`
      )}
    >
        <Sidebar open={open} setOpen={setOpen}>
        <SidebarBody className="justify-between gap-10 border-r-2 border-sidebar-primary-foreground/50">
            <div className="flex flex-1 flex-col overflow-x-hidden overflow-y-auto">
            {open ? <Logo /> : <LogoIcon />}
            <div className="mt-8 flex flex-col gap-2">
              {links.map((link, idx) => (
                <SidebarLink key={idx} link={link} />
              ))}
            </div>
          </div>
          <div className="overflow-x-hidden">
            {(type !== "user") && (
              <BackToDashboard />
            )}
              {
                open ? <div className="flex flex-col gap-2 select-none">
                  <div className="flex items-center gap-2">
                    {user?.image && <Image src={user?.image} alt={user?.name || ""} width={32} height={32} className="rounded-full" />}
                    <div className="flex flex-col">
                      <p className="text-sm font-medium text-white">{user?.name}</p>
                      <p className="text-xs text-neutral-200 text-wrap">{user?.email}</p>
                    </div>
                  </div>
                </div> : <div>
                    {user?.image && <Image src={user?.image} alt={user?.name || ""} width={32} height={32} className="rounded-full" />}
                </div>
              }
          </div>
        </SidebarBody>
      </Sidebar>
      {children}
    </div>
  );
}

export const Logo = () => {
  return (
    <a
      href="/klant-portaal"
      className="relative z-20 flex items-center space-x-2 py-1 text-sm font-normal"
    >
      {logoConfig.hasCustomLogo ? (
        <Image
          src={logoConfig.logoPath}
          alt={logoConfig.logoAlt}
          width={logoConfig.logoSize.width}
          height={logoConfig.logoSize.height}
          className="shrink-0"
          unoptimized
        />
      ) : (
        <div className="h-5 w-6 shrink-0 rounded-tl-lg rounded-tr-sm rounded-br-lg rounded-bl-sm bg-black dark:bg-white" />
      )}
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="font-medium whitespace-pre text-white"
      >
        {logoConfig.logoText}
      </motion.span>
    </a>
  );
};

export const LogoIcon = () => {
  return (
    <a
      href="/klant-portaal"
      className="relative z-20 flex items-center space-x-2 py-1 text-sm font-normal"
    >
      {logoConfig.hasCustomLogo ? (
        <Image
          src={logoConfig.logoPath}
          alt={logoConfig.logoAlt}
          width={logoConfig.logoIconSize.width}
          height={logoConfig.logoIconSize.height}
          className="shrink-0"
          unoptimized
        />
      ) : (
        <div className="h-5 w-6 shrink-0 rounded-tl-lg rounded-tr-sm rounded-br-lg rounded-bl-sm bg-black dark:bg-white" />
      )}
    </a>
  );
}