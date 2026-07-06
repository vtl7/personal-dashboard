"use client";

import * as React from "react";
import { useChat, ChatResponse } from "@/lib/api/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, Loader2, User, Bot, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useQueryClient } from "@tanstack/react-query";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  isPendingConfirmation?: boolean;
};

export default function ChatPage() {
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [input, setInput] = React.useState("");
  const chatMutation = useChat();
  const qc = useQueryClient();
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, chatMutation.isPending]);

  const handleSubmit = (e?: React.FormEvent, overrideMessage?: string) => {
    if (e) e.preventDefault();
    const msgToSend = overrideMessage || input;
    if (!msgToSend.trim() || chatMutation.isPending) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: msgToSend,
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!overrideMessage) setInput("");

    chatMutation.mutate(msgToSend, {
      onSuccess: (data: ChatResponse) => {
        const aiMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: data.reply,
          isPendingConfirmation: data.pending_confirmation,
        };
        setMessages((prev) => [...prev, aiMsg]);

        // If the backend processed a confirmation or mutated state, refresh dashboard data
        if (data.reply.toLowerCase().includes("erfolgreich") || overrideMessage === "Ja" || overrideMessage === "Nein") {
          qc.invalidateQueries({ queryKey: ["dashboardData"] });
        }
      },
      onError: (error) => {
        const errorMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: `Fehler: ${error instanceof Error ? error.message : "Unbekannt"}`,
        };
        setMessages((prev) => [...prev, errorMsg]);
      },
    });
  };

  return (
    <Card className="flex flex-col h-[calc(100vh-8rem)] lg:h-[calc(100vh-10rem)] border-border">
      <CardHeader className="border-b bg-card/50 px-4 py-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          Coach Chat
        </CardTitle>
      </CardHeader>
      
      <CardContent className="flex-1 p-4 flex flex-col min-h-0">
        <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-4 pr-2">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-3 opacity-50">
              <Bot className="h-12 w-12" />
              <p>Wie kann ich heute bei deinem Training helfen?</p>
            </div>
          )}

          {messages.map((msg) => (
            <div key={msg.id} className={cn("flex w-full", msg.role === "user" ? "justify-end" : "justify-start")}>
              <div className={cn("flex max-w-[80%] gap-3", msg.role === "user" ? "flex-row-reverse" : "flex-row")}>
                <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full", msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-accent")}>
                  {msg.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>
                <div className="flex flex-col gap-2 min-w-0">
                  <div className={cn("rounded-lg px-4 py-2 text-sm", msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-accent/50 text-foreground whitespace-pre-wrap")}>
                    {msg.content}
                  </div>
                  {msg.isPendingConfirmation && msg.role === "assistant" && (
                    <div className="flex items-center gap-2 mt-1">
                      <Button size="sm" onClick={() => handleSubmit(undefined, "Ja")} disabled={chatMutation.isPending} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                        Ja, bestätigen
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleSubmit(undefined, "Nein")} disabled={chatMutation.isPending} className="border-rose-500 text-rose-500 hover:bg-rose-500/20">
                        Nein, abbrechen
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {chatMutation.isPending && (
            <div className="flex justify-start w-full">
              <div className="flex max-w-[80%] gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="rounded-lg px-4 py-2 bg-accent/50 flex items-center justify-center">
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                </div>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="pt-4 mt-2 border-t flex gap-2 shrink-0">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Nachricht an den Coach..."
            disabled={chatMutation.isPending}
            className="flex-1"
          />
          <Button type="submit" size="icon" disabled={!input.trim() || chatMutation.isPending}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
