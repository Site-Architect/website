"use client";

import { useIsMobile } from "@/hooks/use-mobile";
import MobileRestriction from "./mobile-restriction";
import WebsiteDesigner from "./index";
import type { WebsiteDesignerProps } from "./index";

export default function WebsiteDesignerWrapper(props: WebsiteDesignerProps) {
  const isMobile = useIsMobile();

  if (isMobile) {
    return <MobileRestriction projectId={props.projectId} />;
  }

  return <WebsiteDesigner {...props} />;
}
