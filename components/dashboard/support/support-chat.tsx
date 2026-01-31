"use client";

import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { sendSupportMessage } from "@/app/actions/support";

export interface Message {
  id: string;
  role: "user" | "support";
  content: string;
  createdAt?: Date;
}

export default function SupportChat({ projectId }: { projectId: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    const content = input.trim();
    if (!content || isSending) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content,
      createdAt: new Date(),
    };

    setMessages((prev) => [...prev, newMessage]);
    setInput("");
    setIsTyping(false);
    setIsSending(true);

    const result = await sendSupportMessage(projectId, content);
    setIsSending(false);

    console.log(result);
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
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                "flex",
                message.role === "user" ? "justify-end" : "justify-start"
              )}
            >
              <div
                className={cn(
                  "max-w-[80%] rounded-lg px-4 py-2.5 text-sm leading-relaxed shadow-sm",
                  message.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-foreground"
                )}
              >
                {message.content}
              </div>
            </div>
          ))}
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
