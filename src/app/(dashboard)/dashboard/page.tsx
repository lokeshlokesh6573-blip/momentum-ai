"use client";

import React, { useState, useEffect } from "react";
import { 
  Target, 
  Zap, 
  Clock,
  Sparkles,
  ChevronRight,
  TrendingUp,
  Brain,
  Plus,
  ArrowUpRight,
  TrendingDown
} from "lucide-react";
import { motion } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/common/skeleton";

export default function DashboardPage() {
  const [primaryGoal, setPrimaryGoal] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [momentumScore, setMomentumScore] = useState(84);

  useEffect(() => {
    async function loadData() {
      const supabase = createClient();
      const { data: goals } = await supabase
        .from("goals")
        .select("*")
        .eq("is_primary", true)
        .maybeSingle();
      
      if (goals) setPrimaryGoal(goals);
      setLoading(false);
    }
    loadData();
  }, []);

  return (
    <div className="space-y-10 max-w-7xl mx-auto pb-20">
      {/* Hero Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-4xl font-black tracking-tighter uppercase italic leading-none">
            Main Terminal
          </h1>
          <p className="text-muted-foreground font-medium">Welcome back, Commander. Your peak performance window is now.</p>
        </div>
        <div className="flex items-center gap-4 bg-card border rounded-2xl px-6 py-3 shadow-sm font-mono text-[10px] tracking-widest uppercase">
          <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          Neural Link Active · Volatility Low
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Mission Control */}
        <div className="lg:col-span-2 space-y-8">
          {/* Today's Mission Card - Displays Primary Goal */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-primary text-primary-foreground rounded-[48px] p-12 relative overflow-hidden group shadow-2xl shadow-primary/20"
          >
            <div className="absolute top-0 right-0 p-12 opacity-10 group-hover:scale-110 transition-transform duration-700 pointer-events-none">
               <Target size={240} />
            </div>
            <div className="relative z-10 space-y-8">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/10">
                <Sparkles size={12} className="text-amber-300" />
                Strategic Mandate
              </div>
              <div className="space-y-2">
                <h3 className="text-xs font-black uppercase tracking-[0.3em] opacity-60">Primary Directive</h3>
                {loading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-16 w-3/4 bg-white/10" />
                    <Skeleton className="h-4 w-1/2 bg-white/10" />
                  </div>
                ) : (
                  <h2 className="text-4xl md:text-6xl font-black tracking-tight leading-none max-w-xl">
                    {primaryGoal ? primaryGoal.title.toUpperCase() : "INITIALIZE CORE OBJECTIVE"}
                  </h2>
                )}
              </div>
              <div className="flex gap-4">
                <Link 
                  href={primaryGoal ? "/goals" : "/goals"}
                  className="bg-white text-black px-8 py-4 rounded-[20px] font-black text-xs uppercase tracking-widest hover:translate-x-2 transition-transform flex items-center gap-3 w-fit shadow-xl"
                >
                  {primaryGoal ? "Execute Strategy" : "Define Goal"} <ChevronRight size={18} />
                </Link>
                <Link 
                  href="/tasks" 
                  onClick={(e) => {
                    // In a real app we'd open a modal, for now just navigates
                  }}
                  className="bg-primary-foreground/10 text-primary-foreground px-8 py-4 rounded-[20px] font-black text-xs uppercase tracking-widest hover:bg-white/20 transition-colors flex items-center gap-3 w-fit border border-white/10"
                >
                  <Plus size={18} />
                  Append Task
                </Link>
              </div>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Rapid Tasks */}
            <div className="bg-card border rounded-[40px] p-10 space-y-8 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold uppercase tracking-tight">Focus Matrix</h3>
                <Link href="/tasks" className="text-[10px] font-black uppercase tracking-widest px-3 py-1 bg-accent rounded-full hover:bg-zinc-200 transition-colors">Expand</Link>
              </div>
              <div className="space-y-5">
                {[
                  { label: "Refactor middleware tracking", time: "High" },
                  { label: "Enable Google Auth Provider", time: "Med" },
                  { label: "Finalize Goals logic", time: "High" }
                ].map((task, i) => (
                  <div key={i} className="flex items-center justify-between group cursor-pointer border-b border-dashed pb-4 last:border-0 last:pb-0">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                        <span className="text-xs font-black">{i + 1}</span>
                      </div>
                      <span className="text-sm font-bold opacity-80 group-hover:opacity-100 transition-opacity">{task.label}</span>
                    </div>
                    <ArrowUpRight size={16} className="text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                ))}
              </div>
            </div>

            {/* AI Insights Card */}
            <div className="bg-indigo-600 text-white rounded-[40px] p-10 space-y-6 shadow-2xl shadow-indigo-600/20 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-10 blur-sm">
                <Brain size={120} />
              </div>
              <div className="relative z-10 flex flex-col h-full justify-between">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 font-black uppercase text-[10px] tracking-widest opacity-80">
                    <Brain size={16} />
                    AI Strategy Hub
                  </div>
                  <p className="text-lg font-medium leading-relaxed italic pr-4">
                    "Commander, your technical velocity is 12% above baseline. I recommends a 5-minute deep-breath reset before the next sprint."
                  </p>
                </div>
                <Link href="/ai-coach" className="mt-8 text-xs font-black uppercase tracking-widest border border-white/20 px-6 py-3 rounded-2xl hover:bg-white/10 transition-colors w-fit">
                  Consult Coach
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Side Panel: Quantified Performance */}
        <div className="space-y-6">
           {/* Momentum Engine */}
           <div className="bg-card border rounded-[40px] p-10 flex flex-col items-center text-center space-y-6 shadow-sm">
              <div className="relative w-40 h-40 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90">
                  <circle cx="80" cy="80" r="72" stroke="currentColor" strokeWidth="16" fill="transparent" className="text-accent" />
                  <motion.circle 
                    cx="80" cy="80" r="72" stroke="currentColor" strokeWidth="16" fill="transparent" 
                    className="text-primary"
                    strokeDasharray="452.4"
                    initial={{ strokeDashoffset: 452.4 }}
                    animate={{ strokeDashoffset: 452.4 - (452.4 * (momentumScore/100)) }}
                    transition={{ duration: 2, ease: "circOut" }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
                   <span className="text-5xl font-black italic tracking-tighter">{momentumScore}</span>
                   <span className="text-[10px] font-black text-muted-foreground uppercase mt-1 tracking-widest">Score</span>
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="font-black uppercase tracking-[0.2em] text-[10px] opacity-40">Performance Trajectory</h3>
                <div className="flex items-center gap-2 text-emerald-500 font-black bg-emerald-500/10 px-4 py-2 rounded-full text-[10px] uppercase tracking-widest">
                  <TrendingUp size={14} /> Peak Potential
                </div>
              </div>
           </div>

           {/* Biometric Deadlines */}
           <div className="bg-card border rounded-[40px] p-10 space-y-8 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="font-bold uppercase tracking-tight flex items-center gap-2">
                  <Clock size={18} className="text-primary" />
                  Horizon Lock
                </h3>
                <span className="text-[10px] font-black px-2 py-0.5 bg-amber-500/10 text-amber-600 rounded-md uppercase">Alert</span>
              </div>
              <div className="space-y-6">
                {[
                  { label: "Beta System Launch", time: "T-Minus 48h", color: "bg-primary" },
                  { label: "User Feedback Sync", time: "Friday 14:00", color: "bg-accent" },
                ].map((item, i) => (
                  <div key={i} className="flex flex-col gap-2 group">
                    <div className="flex justify-between items-end">
                      <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{item.time}</span>
                      <span className="text-xs font-bold">{item.label}</span>
                    </div>
                    <div className="h-1.5 w-full bg-accent rounded-full overflow-hidden">
                       <div className={cn("h-full rounded-full transition-all duration-1000", item.color)} style={{ width: i === 0 ? "85%" : "40%" }} />
                    </div>
                  </div>
                ))}
              </div>
              <Link 
                href="/calendar"
                className="w-full py-4 text-[10px] font-black uppercase tracking-[0.2em] bg-accent rounded-2xl hover:bg-zinc-200 transition-colors mt-4 text-center block"
              >
                Sync Temporal Hub
              </Link>
           </div>
        </div>
      </div>
    </div>
  );
}
