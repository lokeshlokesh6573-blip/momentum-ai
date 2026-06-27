"use client";

import React from "react";
import { Zap, TrendingUp, BarChart, PieChart, ArrowUpRight, Activity, Calendar } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export default function AnalyticsPage() {
  const stats = [
    { label: "Efficiency Index", value: "92%", icon: Zap, trend: "+4.1%", positive: true },
    { label: "Growth Vector", value: "+14.2%", icon: TrendingUp, trend: "+2.5%", positive: true },
    { label: "Deep Work Hours", value: "32.5h", icon: BarChart, trend: "-1.2h", positive: false },
    { label: "Goal Alignment", value: "88%", icon: PieChart, trend: "+12%", positive: true },
  ];

  const chartData = [45, 62, 58, 75, 90, 85, 95];

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-4xl font-black tracking-tighter uppercase italic">Strategic Analytics</h1>
          <p className="text-muted-foreground font-medium">Quantified performance visualization and neural insights.</p>
        </div>
        <div className="flex items-center gap-2 bg-accent/50 px-4 py-2 rounded-2xl border border-dashed">
          <Calendar size={16} className="text-muted-foreground" />
          <span className="text-xs font-bold uppercase tracking-widest">Last 30 Days</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            key={i} 
            className="bg-card border rounded-[40px] p-8 shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all group"
          >
             <div className="flex justify-between items-start mb-6">
               <div className="w-12 h-12 rounded-2xl bg-accent flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                 <stat.icon size={24} />
               </div>
               <div className={cn(
                 "flex items-center gap-1 text-[10px] font-black px-2 py-1 rounded-lg",
                 stat.positive ? "bg-emerald-500/10 text-emerald-600" : "bg-rose-500/10 text-rose-600"
               )}>
                 {stat.trend} <ArrowUpRight size={10} className={stat.positive ? "" : "rotate-90"} />
               </div>
             </div>
             <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mb-1">{stat.label}</h3>
             <p className="text-3xl font-black italic tracking-tighter">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Performance Chart */}
        <div className="lg:col-span-2 bg-card border rounded-[48px] p-10 space-y-8 shadow-sm">
          <div className="flex items-center justify-between">
             <div className="flex items-center gap-3">
               <Activity size={20} className="text-primary" />
               <h3 className="font-bold uppercase tracking-tight">Velocity Trajectory</h3>
             </div>
             <div className="flex gap-2">
               {["W", "M", "Y"].map((t) => (
                 <button key={t} className={cn("px-3 py-1 rounded-lg text-[10px] font-black", t === "M" ? "bg-primary text-white" : "bg-accent text-muted-foreground")}>{t}</button>
               ))}
             </div>
          </div>
          
          <div className="h-64 mt-12 flex items-end justify-between gap-2 px-4">
            {chartData.map((val, i) => (
               <div key={i} className="flex-1 flex flex-col items-center gap-4 group">
                  <motion.div 
                    initial={{ height: 0 }}
                    animate={{ height: `${val}%` }}
                    transition={{ duration: 1, delay: i * 0.1, ease: "circOut" }}
                    className="w-full bg-linear-to-t from-primary/5 via-primary/40 to-primary rounded-2xl group-hover:to-indigo-500 transition-all relative"
                  >
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-black">{val}%</div>
                  </motion.div>
                  <span className="text-[10px] font-black text-muted-foreground uppercase opacity-40">Day {i + 1}</span>
               </div>
            ))}
          </div>
        </div>

        {/* Neural Insights */}
        <div className="bg-primary text-primary-foreground rounded-[48px] p-10 space-y-8 shadow-2xl shadow-primary/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-10 opacity-5">
            <Zap size={160} />
          </div>
          <div className="relative z-10 flex flex-col h-full justify-between">
            <div className="space-y-6">
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60">Neural Pulse</h3>
              <p className="text-2xl font-black leading-tight tracking-tight">
                Your deep work capacity has expanded by <span className="text-amber-300">18%</span> since optimizing the Strategic Goal Matrix.
              </p>
            </div>
            
            <div className="space-y-4">
              <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/10">
                 <p className="text-xs font-bold leading-relaxed opacity-90 italic">
                   "Warning: Peak performance window expires in 4 hours. Recommend high-priority task completion now."
                 </p>
              </div>
              <button className="w-full py-4 bg-white text-black rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] hover:scale-105 transition-transform">
                 Generate Briefing
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
