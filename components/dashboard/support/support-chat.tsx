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
}

export default function SupportChat({ projectId }: { projectId: string }) {

  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { data: session } = authClient.useSession();
  const [messages, setMessages] = useState<Message[]>([]);

  const user = session?.user as User;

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
      listener: (eventData) => {
        setMessages(prev => [...prev, eventData])
      },
    },
  [])

  useEffect(() => {
    const fetchMessages = async () => {
      console.log(`Fetching messages for project ${projectId}`);
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/get-message/${projectId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      const data = await response.json();
      setMessages(data);
    }
    fetchMessages();

  }, [projectId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);


  const handleSend = async () => {
    const content = input.trim();
    if (!content || isSending) return;


    setInput("");
    setIsTyping(false);
    setIsSending(true);
    await sendSupportMessage(projectId, content);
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
    <Card className="flex h-[600px] w-full flex-col overflow-hidden">
      <CardHeader className="border-b bg-muted/30">
        <CardTitle className="text-lg">Kom in contact met ons</CardTitle>
      </CardHeader>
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
                variant={(message.userId === user.id) ? "outgoing" : "incoming"}
              />
          )})}
          <div ref={messagesEndRef} />
        </div>

        {isTyping && (
          <div className="px-4 md:px-6">
            <p className="text-xs text-muted-foreground">Aan het typen...</p>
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
