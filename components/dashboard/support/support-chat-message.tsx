"use client";

import Image from "next/image";
import { Check, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SupportChatMessageProps {
  senderName: string;
  senderImage: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  /** False = one gray check (sent, not yet synced); true = two checks (synced). Default true. */
  isSynced?: boolean;
  /** When true, show an admin/support indicator next to the sender name. */
  isAdmin?: boolean;
  variant: "incoming" | "outgoing";
}

function formatTimestamp(timestamp: string): string {
  try {
    return new Date(timestamp).toLocaleString("nl-NL", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return timestamp;
  }
}

export function SupportChatMessage({
  senderName,
  senderImage,
  message,
  timestamp,
  isRead,
  isSynced = true,
  isAdmin = false,
  variant,
}: SupportChatMessageProps) {
  const avatarSrc =
    senderImage ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(senderName)}&background=random`;

  const isOutgoing = variant === "outgoing";

  return (
    <div
      className={cn(
        "flex gap-3",
        isOutgoing ? "flex-row-reverse" : "flex-row"
      )}
    >
      <div className="shrink-0">
        <Image
          src={avatarSrc}
          alt={senderName}
          width={40}
          height={40}
          className="rounded-full border border-border object-cover"
        />
      </div>
      <div
        className={cn(
          "flex max-w-[85%] flex-col gap-0.5",
          isOutgoing ? "items-end" : "items-start"
        )}
      >
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-muted-foreground">{senderName}</span>
          {isAdmin && (
            <span className="inline-flex items-center gap-0.5 rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary" title="Support">
              <ShieldCheck className="size-3" aria-hidden />
              Support
            </span>
          )}
        </div>
        <div
          className={cn(
            "rounded-2xl border px-4 py-2.5 text-sm leading-relaxed shadow-sm",
            isOutgoing
              ? "rounded-br-md border-primary/30 bg-primary text-primary-foreground"
              : "rounded-bl-md border-border bg-white text-gray-900 dark:bg-white dark:text-gray-900"
          )}
        >
          {message}
        </div>
        <div
          className={cn(
            "flex items-center gap-1.5 text-xs text-muted-foreground",
            isOutgoing ? "flex-row-reverse" : "flex-row"
          )}
        >
          <span>{formatTimestamp(timestamp)}</span>
          {isOutgoing && (
            <span className="flex items-center" aria-label={!isSynced ? "Verzonden" : isRead ? "Gelezen" : "Verzonden"}>
              {!isSynced ? (
                <Check className="size-3.5 text-muted-foreground" strokeWidth={2.5} />
              ) : isRead ? (
                <>
                  <Check className="size-3.5 text-blue-500" strokeWidth={2.5} />
                  <Check className="size-3.5 -ml-2.5 text-blue-500" strokeWidth={2.5} />
                </>
              ) : (
                <>
                  <Check className="size-3.5 text-muted-foreground" strokeWidth={2.5} />
                  <Check className="size-3.5 -ml-2.5 text-muted-foreground" strokeWidth={2.5} />
                </>
              )}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
