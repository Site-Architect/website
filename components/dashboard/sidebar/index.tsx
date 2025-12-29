"use client";
import React, { useState } from "react";
import { Sidebar, SidebarBody, SidebarLink } from "@/components/ui/sidebar";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import Image from "next/image";

export type Links = {
  label: string;
  href: string;
  icon: React.JSX.Element | React.ReactNode;
}

export function DashboardSidebar({ links, children }: { links: Links[], children: React.ReactNode }) {
    const [open, setOpen] = useState(false);
    const { data: session } = authClient.useSession();
    const user  = session?.user;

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
      href="#"
      className="relative z-20 flex items-center space-x-2 py-1 text-sm font-normal text-black"
    >
      <div className="h-5 w-6 shrink-0 rounded-tl-lg rounded-tr-sm rounded-br-lg rounded-bl-sm bg-black dark:bg-white" />
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="font-medium whitespace-pre text-white"
      >
        Site Architect
      </motion.span>
    </a>
  );
};

export const LogoIcon = () => {
  return (
    <a
      href="#"
      className="relative z-20 flex items-center space-x-2 py-1 text-sm font-normal text-black"
    >
      <div className="h-5 w-6 shrink-0 rounded-tl-lg rounded-tr-sm rounded-br-lg rounded-bl-sm bg-black dark:bg-white" />
    </a>
  );
}