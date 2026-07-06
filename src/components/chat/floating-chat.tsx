"use client";

import * as React from "react";
import { useChat, ChatResponse, useChatHistory } from "@/lib/api/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, Loader2, User, Bot, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useQueryClient } from "@tanstack/react-query";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  isPendingConfirmation?: boolean;
  model?: string | null;
  tokens?: number | null;
};

export function FloatingChat() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [input, setInput] = React.useState("");
  const [hasLoadedHistory, setHasLoadedHistory] = React.useState(false);
  const chatMutation = useChat();
  const { data: historyData, isLoading: historyLoading } = useChatHistory();
  const qc = useQueryClient();
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (historyData?.messages && !hasLoadedHistory) {
      const historyMessages: ChatMessage[] = historyData.messages.map((m, idx) => ({
        id: `hist-${idx}`,
        role: m.role as "user" | "assistant",
        content: m.content,
        model: m.model,
        tokens: m.tokens,
      }));
      setMessages((prev) => [...historyMessages, ...prev]);
      setHasLoadedHistory(true);
    }
  }, [historyData, hasLoadedHistory]);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, chatMutation.isPending, isOpen]);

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
          model: data.model,
          tokens: data.tokens,
        };
        setMessages((prev) => [...prev, aiMsg]);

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
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button
          size="icon"
          className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-2xl bg-vital-violet hover:bg-vital-violet/90 text-white z-50 transition-transform hover:scale-105 active:scale-95"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:w-[400px] p-0 flex flex-col border-l border-border/50">
        <SheetHeader className="p-4 border-b bg-card/50 backdrop-blur-sm shrink-0">
          <SheetTitle className="flex items-center gap-2 text-vital-violet">
            <Bot className="h-5 w-5" />
            VitalityAI Coach
          </SheetTitle>
        </SheetHeader>
        
        <div className="flex-1 flex flex-col min-h-0 bg-background/50">
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && !historyLoading && (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-3 opacity-60">
                <Bot className="h-12 w-12 text-vital-violet" />
                <p className="text-base md:text-sm">Wie kann ich heute bei deinem Training helfen?</p>
              </div>
            )}

            {historyLoading && (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-3 opacity-60">
                <Loader2 className="h-8 w-8 animate-spin text-vital-violet" />
                <p className="text-sm">Lade Chat-Verlauf...</p>
              </div>
            )}

            {messages.map((msg) => (
              <div key={msg.id} className={cn("flex w-full", msg.role === "user" ? "justify-end" : "justify-start")}>
                <div className={cn("flex max-w-[85%] gap-2", msg.role === "user" ? "flex-row-reverse" : "flex-row")}>
                  <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full mt-1", msg.role === "user" ? "bg-vital-cyan text-primary-foreground" : "bg-vital-violet/20 text-vital-violet")}>
                    {msg.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                  </div>
                  <div className="flex flex-col gap-1 min-w-0">
                    <div className={cn(
                      "rounded-2xl px-4 py-2 text-base md:text-sm",
                      msg.role === "user" 
                        ? "bg-vital-cyan text-primary-foreground rounded-tr-sm" 
                        : "bg-card border border-border/50 text-foreground whitespace-pre-wrap rounded-tl-sm border-l-2 border-l-vital-violet"
                    )}>
                      {msg.content}
                    </div>
                    {msg.role === "assistant" && (msg.model || msg.tokens) && (
                      <div className="text-[10px] text-muted-foreground/70 ml-2 mt-0.5">
                        _(Generiert von: {msg.model || "Unbekannt"}{msg.tokens ? ` - ${msg.tokens} Tokens` : ""})_
                      </div>
                    )}
                    {msg.isPendingConfirmation && msg.role === "assistant" && (
                      <div className="flex items-center gap-2 mt-2">
                        <Button size="sm" onClick={() => handleSubmit(undefined, "Ja")} disabled={chatMutation.isPending} className="bg-signal-mint hover:bg-signal-mint/80 text-background">
                          Ja, bestätigen
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleSubmit(undefined, "Nein")} disabled={chatMutation.isPending} className="border-signal-rose text-signal-rose hover:bg-signal-rose/10">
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
                <div className="flex max-w-[85%] gap-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-vital-violet/20 mt-1">
                    <Bot className="h-4 w-4 text-vital-violet" />
                  </div>
                  <div className="rounded-2xl px-4 py-2 bg-card border border-border/50 border-l-2 border-l-vital-violet flex items-center justify-center">
                    <Loader2 className="h-4 w-4 animate-spin text-vital-violet" />
                  </div>
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="p-4 bg-card/50 backdrop-blur-sm border-t border-border/50 flex gap-2 shrink-0">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Frag den Coach..."
              disabled={chatMutation.isPending}
              className="flex-1 bg-background"
            />
            <Button type="submit" size="icon" disabled={!input.trim() || chatMutation.isPending} className="bg-vital-cyan hover:bg-vital-cyan/90 text-background">
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  );
}
