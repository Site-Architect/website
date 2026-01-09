"use client";

import { Button, usePuck } from "@measured/puck";
import type { Overrides } from "@measured/puck";
import type { ReactNode } from "react";
import { GripVertical } from "lucide-react";

// ============================================
// CUSTOM HEADER ACTIONS (Pagina opslaan knop)
// ============================================
export const CustomHeaderActions = () => {
  const { appState } = usePuck();

  const handleSave = () => {
    const event = new CustomEvent("puck:save", { detail: appState.data });
    window.dispatchEvent(event);
  };

  return (
    <Button onClick={handleSave} icon={<SaveIcon />}>
      Pagina opslaan
    </Button>
  );
};

// ============================================
// CUSTOM DRAWER (simplified - no tabs)
// ============================================
const CustomDrawer = ({ children }: { children: ReactNode }) => {
  return (
    <div className="puck-custom-drawer flex flex-col h-full">
      <div className="flex-1 overflow-auto">
        <div className="puck-components-wrapper">
          {children}
        </div>
      </div>
    </div>
  );
};

// ============================================
// CUSTOM DRAWER ITEM
// ============================================
const CustomDrawerItem = ({ name }: { name: string }) => {
  return (
    <div className="group flex items-center gap-2 px-2.5 py-1.5 mx-1 bg-background hover:bg-muted/80 border border-border/60 hover:border-border rounded-md cursor-grab active:cursor-grabbing transition-all duration-150 hover:shadow-sm">
      <div className="flex items-center justify-center w-5 h-5 rounded bg-muted/60 group-hover:bg-primary/10 transition-colors">
        <GripVertical className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-colors" />
      </div>
      <span className="text-[12px] font-medium text-foreground/80 group-hover:text-foreground transition-colors">
        {name}
      </span>
    </div>
  );
};

// ============================================
// SAVE ICON
// ============================================
const SaveIcon = () => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width="16" 
    height="16" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
    <polyline points="17 21 17 13 7 13 7 21"/>
    <polyline points="7 3 7 8 15 8"/>
  </svg>
);

// ============================================
// EXPORT OVERRIDES
// ============================================
export const overrides: Partial<Overrides> = {
  headerActions: CustomHeaderActions,
  drawer: CustomDrawer,
  drawerItem: CustomDrawerItem,
};
