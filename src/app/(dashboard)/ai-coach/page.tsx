"use client";

import React, { useState, useEffect, useRef } from "react";
import { Brain, Send, Loader2, User, Sparkles, RefreshCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface Message {
  id?: string;
  role: "user" | "assistant";
  content: string;
  created_at?: string;
}

export default function AICoachPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Fetch history
  useEffect(() => {
    async function fetchHistory() {
      try {
        const res = await fetch("/api/chat");
        if (res.ok) {
          const data = await res.json();
          setMessages(data);
        }
      } catch (error) {
        console.error("Failed to fetch chat history");
      }
    }
    fetchHistory();
  }, []);

  // Scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isStreaming]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        body: JSON.stringify({ message: input }),
      });

      if (!response.ok) throw new Error("Failed to connect to AI Coach");

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader available");

      setIsStreaming(true);
      const assistantMessage: Message = { role: "assistant", content: "" };
      setMessages((prev) => [...prev, assistantMessage]);

      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = decoder.decode(value, { stream: true });
        setMessages((prev) => {
          const last = prev[prev.length - 1];
          const updated = { ...last, content: last.content + text };
          return [...prev.slice(0, -1), updated];
        });
      }
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Error: I've encountered a neural break. Please try re-initializing." },
      ]);
    } finally {
      setIsLoading(false);
      setIsStreaming(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-140px)] flex flex-col space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/20">
            <Brain size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight leading-none uppercase">Momentum AI Coach</h1>
            <p className="text-sm font-medium text-muted-foreground mt-1 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Strategic Optimization Active
            </p>
          </div>
        </div>
        <button 
          onClick={() => window.location.reload()}
          className="p-3 text-muted-foreground hover:text-foreground transition-colors"
          title="Reset Session"
        >
          <RefreshCcw size={18} />
        </button>
      </div>

      {/* Chat Container */}
      <div 
        ref={scrollRef}
        className="flex-1 bg-card border rounded-[40px] p-8 overflow-y-auto space-y-6 shadow-sm scroll-smooth"
      >
        <AnimatePresence initial={false}>
          {messages.length === 0 && !isLoading && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50"
            >
              <Brain size={48} className="text-indigo-600" />
              <div>
                <h3 className="font-bold">Neural link established.</h3>
                <p className="text-sm">Awaiting your first directive, Commander.</p>
              </div>
            </motion.div>
          )}

          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "flex items-start gap-4",
                msg.role === "user" ? "flex-row-reverse" : "flex-row"
              )}
            >
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center text-white shrink-0 mt-1",
                msg.role === "assistant" ? "bg-indigo-600" : "bg-zinc-800"
              )}>
                {msg.role === "assistant" ? <Brain size={14} /> : <User size={14} />}
              </div>
              <div className={cn(
                "p-5 rounded-3xl max-w-[80%] text-sm font-medium leading-relaxed shadow-sm",
                msg.role === "assistant" 
                  ? "bg-accent/50 rounded-tl-none text-foreground" 
                  : "bg-primary text-primary-foreground rounded-tr-none"
              )}>
                {msg.content}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isLoading && !isStreaming && (
          <div className="flex items-center gap-4">
             <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white shrink-0">
               <Loader2 size={14} className="animate-spin" />
             </div>
             <div className="bg-accent/50 p-4 rounded-2xl rounded-tl-none">
               <div className="flex gap-1">
                 <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce [animation-delay:-0.3s]" />
                 <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce [animation-delay:-0.15s]" />
                 <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce" />
               </div>
             </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <form onSubmit={handleSubmit} className="relative group">
        <input 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isLoading}
          placeholder="Describe your current bottleneck..."
          className="w-full bg-card border-2 border-accent group-hover:border-primary/50 focus:border-primary px-8 py-6 rounded-[32px] outline-none shadow-xl transition-all font-medium pr-20 disabled:opacity-50"
        />
        <button 
          type="submit"
          disabled={!input.trim() || isLoading}
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-primary text-primary-foreground p-4 rounded-2xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:hover:scale-100"
        >
          {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
        </button>
      </form>

      {/* Quick Suggestions */}
      {!messages.length && (
        <div className="flex flex-wrap gap-2 justify-center">
          {[
            "Review today's mission metrics",
            "Identify time-theft bottlenecks",
            "Optimize my sprint schedule",
            "Draft a cognitive reset plan"
          ].map((s) => (
            <button 
              key={s}
              onClick={() => setInput(s)}
              className="text-[10px] font-black uppercase tracking-widest bg-accent hover:bg-zinc-200 px-4 py-2 rounded-full transition-colors"
            >
              <Sparkles size={10} className="inline mr-2" />
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
