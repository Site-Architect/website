"use client";

import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send } from "lucide-react";
import { sendSupportMessage } from "@/app/actions/support";
import { useStreamGroup,  useStreamEventHandler } from "@motiadev/stream-client-react";
import { SupportChatMessage } from "./support-chat-message";
import { authClient } from "@/lib/auth-client";
import { User } from "better-auth";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export interface Message {
  id: string;
  isAdmin: boolean;
  isRead: boolean;
  message: string;
  projectId: string;
  senderImage: string;
  senderName: string;
  timestamp: string;
  userId: string;
  /** False only for optimistic (just-sent) messages until stream "add" confirms. Default true. */
  isSynced?: boolean;
  /** Set from send-message response; used to match stream "add" event to optimistic message. */
  traceId?: string;
}

type SupportChatProps = {
  projectId: string;
  compact?: boolean;
};

export default function SupportChat({ projectId, compact = false }: SupportChatProps) {

  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { data: session } = authClient.useSession();
  const [messages, setMessages] = useState<Message[]>([]);
  const [typingUsers, setTypingUsers] = useState<{ userId: string, userName: string, userImage: string, isTyping: boolean }[]>([]);

  const user = session?.user as User | null;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const { data: _, event } = useStreamGroup<{ id: string }>({
    streamName: 'chatMessage',
    groupId: projectId,
  })

  useStreamEventHandler(
    {
      event,
      type: 'add',
      listener: async (eventData: Message & { traceId?: string }) => {
        setMessages((prev) => {
          const syncedMessage = { ...eventData, isSynced: true as const };
          const byTraceId = eventData.traceId != null && prev.some((m) => m.traceId === eventData.traceId);
          if (byTraceId) {
            return prev.map((m) => (m.traceId === eventData.traceId ? syncedMessage : m));
          }
          if (user && eventData.userId === user.id) {
            let lastUnsyncedIdx = -1;
            for (let i = prev.length - 1; i >= 0; i--) {
              if (prev[i].userId === user.id && prev[i].isSynced === false) {
                lastUnsyncedIdx = i;
                break;
              }
            }
            if (lastUnsyncedIdx !== -1) {
              const next = [...prev];
              next[lastUnsyncedIdx] = syncedMessage;
              return next;
            }
          }
          return [...prev, syncedMessage];
        });

        if (user && eventData.userId !== user.id) {
          await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/read-messages`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ messageId: [eventData.id], projectId }),
          });
        }
      },
    },
  [user?.id])

  useStreamEventHandler(
    {
      event,
      type: 'edit',
      listener: (eventData) => {
        setMessages(prev => prev.map(message => message.id === eventData.id ? eventData : message))
      },
    },
  [])

  const { data: __, event: isTypingEvent } = useStreamGroup<{ id: string }>({
    streamName: 'isTyping',
    groupId: projectId,
  })

  useStreamEventHandler(
    {
      event: isTypingEvent,
      type: 'typing',
      listener: (eventData) => {
        if (user && eventData.userId !== user.id) {
          if (eventData.isTyping) {
            console.log("ËventData:", eventData)
            setTypingUsers(prev => [...prev, eventData]);
          } else {
            setTypingUsers(prev => prev.filter(data => data.userId !== eventData.userId));
          }
        }
      },
    },
    []
  )

  useEffect(() => {
    const res = async () => {

      if (!user || !user.id) {
        return;
      }

      await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/typing`, {
        method: "POST",
        body: JSON.stringify({
          projectId,
          userId: user.id,
          isTyping,
        }),
        headers: {
          "Content-Type": "application/json",
        },
      });
    }
    res();
  }, [isTyping])

  useEffect(() => {
    const fetchMessages = async () => {
      
      if (!user?.id) return;

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/get-message/${projectId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      const data = await response.json();
      console.log(data)
      setMessages(data);

      const messageIds = (data as Message[])
        .filter((m) => m.userId !== user.id && !m.isRead)
        .map((m) => m.id);
      if (messageIds.length > 0) {
        await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/read-messages`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ messageIds, projectId }),
        });
      }
    };
    fetchMessages();
  }, [projectId, user?.id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);


  const handleSend = async () => {
    const content = input.trim();
    if (!content || isSending || !user?.id) return;

    const tempId = `pending-${Date.now()}-${crypto.randomUUID?.() ?? Math.random().toString(36).slice(2)}`;
    const optimisticMessage: Message = {
      id: tempId,
      isAdmin: false,
      isRead: false,
      message: content,
      projectId,
      senderImage: user.image ?? "",
      senderName: user.name ?? user.email ?? "Jij",
      timestamp: new Date().toISOString(),
      userId: user.id,
      isSynced: false,
    };

    setInput("");
    setIsTyping(false);
    setIsSending(true);
    setMessages((prev) => [...prev, optimisticMessage]);

    const result = await sendSupportMessage(projectId, content);
    if (result.success && result.traceId) {
      setMessages((prev) =>
        prev.map((m) => (m.id === tempId ? { ...m, traceId: result.traceId } : m))
      );
    } else {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      toast.error(result.error ?? "Bericht kon niet worden verzonden");
    }
    setIsSending(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    setIsTyping(e.target.value.length > 0);
  };

  return (
    <Card className={cn("flex w-full flex-col overflow-hidden", compact ? "h-[520px]" : "h-[600px] xl:h-[750px]")}>
      {/* <CardHeader className="border-b bg-muted/30">
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader> */}
      <CardContent className="flex flex-1 flex-col gap-4 overflow-hidden p-0">
        <div className="flex-1 space-y-4 overflow-y-auto p-4 md:p-6">
          {messages.map((message) => {

            if (!user || !user?.id) {
              return null;
            }

            return (
              <SupportChatMessage
                key={message.id}
                senderName={message.senderName}
                senderImage={message.senderImage}
                message={message.message}
                timestamp={message.timestamp}
                isRead={message.isRead}
                isSynced={message.isSynced ?? true}
                isAdmin={message.isAdmin}
                variant={(message.userId === user.id) ? "outgoing" : "incoming"}
              />
          )})}
          <div ref={messagesEndRef} />
        </div>

        {typingUsers.length > 0 && (
          <div className="px-4 md:px-6 space-y-1">
            {typingUsers.map((data) => (
              <div key={data.userId} className="flex items-center gap-2 text-xs text-muted-foreground">
                <Image src={data.userImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(data.userName)}&background=random`} alt={data.userName} width={20} height={20} className="rounded-full" />
                <span>{data.userName} is aan het typen...</span>
              </div>
            ))}
          </div>
        )}

        <div className="border-t px-4 md:px-6 pt-4 md:pt-6">
          <div className="flex gap-2">
            <Textarea
              ref={textareaRef}
              placeholder="Typ een bericht..."
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              className="focus-visible:ring-0 min-h-0 resize-none"
              rows={1}
              disabled={isSending}
            />
            <Button
              onClick={() => handleSend()}
              disabled={!input.trim() || isSending}
              size="icon"
              className="shrink-0"
            >
              <Send className="size-5" />
              <span className="sr-only">Verstuur</span>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
