import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { ScrollArea } from "./ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export function AuntieBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  // Create a default conversation if none exists, or fetch latest
  const { data: conversations } = useQuery({
    queryKey: ['/api/conversations'],
    queryFn: async () => {
      const res = await fetch('/api/conversations');
      if (!res.ok) return [];
      return await res.json();
    }
  });

  const conversationId = conversations?.[0]?.id;

  // Create convo if needed
  const createConvoMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: "Health Chat" })
      });
      return await res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/conversations'] })
  });

  useEffect(() => {
    if (conversations && conversations.length === 0 && !createConvoMutation.isPending) {
      createConvoMutation.mutate();
    }
  }, [conversations]);

  // Messages query (poll every 2s for simplicity, or just invalidate on send)
  const { data: messagesData } = useQuery({
    queryKey: ['/api/conversations', conversationId, 'messages'],
    queryFn: async () => {
      if (!conversationId) return { messages: [] };
      const res = await fetch(`/api/conversations/${conversationId}`);
      if (!res.ok) return { messages: [] };
      return await res.json();
    },
    enabled: !!conversationId,
    refetchInterval: isOpen ? 2000 : false
  });

  const messages = messagesData?.messages || [];

  // Send message mutation (streaming handling simplified for this component)
  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      if (!conversationId) return;
      // We are using the non-streaming endpoint pattern or expecting the backend to handle it.
      // The backend provided uses SSE. For this simple UI, we'll just fire and wait for poll to update.
      // Ideally we'd implement full SSE reading here, but for brevity/robustness in generated code:
      const res = await fetch(`/api/conversations/${conversationId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content })
      });
      // SSE response reading omitted for brevity; relying on refetchInterval to pick up assistant response
      // In a real app, parse the stream here.
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/conversations', conversationId, 'messages'] });
    }
  });

  const handleSend = () => {
    if (!input.trim()) return;
    sendMessageMutation.mutate(input);
    setInput("");
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <>
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="fixed bottom-6 right-6 z-50"
          >
            <Button
              onClick={() => setIsOpen(true)}
              className="h-16 w-16 rounded-full shadow-lg bg-secondary hover:bg-secondary/90 text-white p-0 relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              <MessageCircle className="h-8 w-8" />
              <span className="absolute top-2 right-2 h-3 w-3 bg-green-400 rounded-full border-2 border-secondary animate-pulse" />
            </Button>
            <div className="absolute -top-12 right-0 bg-white px-4 py-2 rounded-xl shadow-lg border border-border whitespace-nowrap">
              <span className="text-sm font-medium">Ask Auntie! 👇</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 w-[90vw] md:w-[400px] h-[600px] bg-white rounded-3xl shadow-2xl border border-border flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 bg-secondary text-white flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10 border-2 border-white/50">
                  <AvatarImage src="/auntie-avatar.png" />
                  <AvatarFallback className="bg-orange-200 text-orange-800">AU</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-bold text-lg leading-none">Auntie</h3>
                  <p className="text-xs text-white/80">Always judging, always caring ❤️</p>
                </div>
              </div>
              <Button size="icon" variant="ghost" onClick={() => setIsOpen(false)} className="text-white hover:bg-white/20">
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 p-4 bg-slate-50" ref={scrollRef}>
              <div className="space-y-4">
                {/* Intro message */}
                <div className="flex justify-start">
                  <div className="bg-white border border-border p-3 rounded-2xl rounded-tl-none shadow-sm max-w-[80%]">
                    <p className="text-sm">Beta, have you eaten properly today? Tell Auntie everything.</p>
                  </div>
                </div>

                {messages.map((msg: any, i: number) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`
                      p-3 rounded-2xl shadow-sm max-w-[80%] text-sm
                      ${msg.role === 'user' 
                        ? 'bg-primary text-white rounded-tr-none' 
                        : 'bg-white border border-border rounded-tl-none'
                      }
                    `}>
                      <p>{msg.content}</p>
                    </div>
                  </div>
                ))}
                
                {sendMessageMutation.isPending && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-border p-3 rounded-2xl rounded-tl-none shadow-sm">
                      <div className="flex gap-1">
                        <span className="w-2 h-2 bg-secondary rounded-full animate-bounce" />
                        <span className="w-2 h-2 bg-secondary rounded-full animate-bounce delay-100" />
                        <span className="w-2 h-2 bg-secondary rounded-full animate-bounce delay-200" />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>

            {/* Input */}
            <div className="p-4 bg-white border-t border-border">
              <div className="flex gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask for advice..."
                  className="rounded-full bg-slate-50 border-slate-200 focus:ring-secondary focus:border-secondary"
                />
                <Button 
                  size="icon" 
                  onClick={handleSend}
                  disabled={sendMessageMutation.isPending || !input.trim()}
                  className="rounded-full bg-primary hover:bg-primary/90"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
