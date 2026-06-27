"use client";

import React, { useState, useEffect } from "react";
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon, 
  Clock, 
  Sparkles, 
  Plus, 
  MoreHorizontal,
  ChevronDown,
  LayoutGrid,
  Rows,
  Target,
  AlertCircle,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { updateTask } from "@/app/(dashboard)/tasks/actions";

type ViewType = "Month" | "Week" | "Day";

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<ViewType>("Month");
  const [tasks, setTasks] = useState<any[]>([]);
  const [goals, setGoals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);

  const supabase = createClient();

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    const { data: tasksData } = await supabase.from("tasks").select("*");
    const { data: goalsData } = await supabase.from("goals").select("*");
    
    if (tasksData) setTasks(tasksData);
    if (goalsData) setGoals(goalsData);
    
    // Simulate AI scheduling analysis
    setTimeout(() => {
      setAiAnalysis("Strategic alignment detected. 3 tasks overlapping on Friday. Recommend shifting 'Feedback Sync' to Monday morning for peak cognitive focus.");
    }, 1500);
    
    setLoading(false);
  }

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const prev = () => {
    if (view === "Month") setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    else if (view === "Week") setCurrentDate(new Date(currentDate.setDate(currentDate.getDate() - 7)));
    else setCurrentDate(new Date(currentDate.setDate(currentDate.getDate() - 1)));
  };

  const next = () => {
    if (view === "Month") setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    else if (view === "Week") setCurrentDate(new Date(currentDate.setDate(currentDate.getDate() + 7)));
    else setCurrentDate(new Date(currentDate.setDate(currentDate.getDate() + 1)));
  };

  // Reschedule task helper
  async function rescheduleTask(taskId: string, newDate: Date) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    
    const formData = new FormData();
    formData.append("title", task.title);
    formData.append("dueDate", newDate.toISOString().split("T")[0]);
    formData.append("status", task.status);
    formData.append("priority", task.priority);
    if (task.goal_id) formData.append("goalId", task.goal_id);
    
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, due_date: newDate.toISOString().split("T")[0] } : t));
    await updateTask(taskId, formData);
  }

  const renderMonthGrid = () => {
    const month = currentDate.getMonth();
    const year = currentDate.getFullYear();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    const grid = [];

    for (let i = 0; i < firstDay; i++) {
        grid.push(<div key={`pad-${i}`} className="aspect-square border-r border-b opacity-5 bg-accent/10" />);
    }

    for (let i = 1; i <= daysInMonth; i++) {
      const d = new Date(year, month, i);
      const dateStr = d.toISOString().split("T")[0];
      const dayTasks = tasks.filter(t => t.due_date === dateStr);
      const dayGoals = goals.filter(g => g.target_date === dateStr);
      const isToday = i === new Date().getDate() && month === new Date().getMonth() && year === new Date().getFullYear();
      const isSelected = selectedDate?.getDate() === i && selectedDate?.getMonth() === month;

      grid.push(
        <div 
          key={i} 
          onClick={() => setSelectedDate(d)}
          className={cn(
            "aspect-square border-r border-b p-3 hover:bg-primary/5 transition-all cursor-pointer group relative",
            isSelected && "bg-primary/5 ring-1 ring-inset ring-primary/20",
            isToday && "bg-primary/[0.02]"
          )}
        >
          <span className={cn(
            "text-xs font-black transition-colors",
            isToday ? "bg-primary text-white w-6 h-6 flex items-center justify-center rounded-lg" : "text-muted-foreground group-hover:text-primary",
            isSelected && !isToday && "text-primary"
          )}>
            {i}
          </span>
          
          <div className="mt-2 space-y-1">
             {dayTasks.slice(0, 2).map(t => (
               <div key={t.id} className="text-[8px] font-bold bg-indigo-500/10 text-indigo-600 p-1 rounded border border-indigo-500/10 truncate">
                  {t.title}
               </div>
             ))}
             {dayGoals.map(g => (
               <div key={g.id} className="text-[8px] font-black uppercase bg-primary text-white p-1 rounded truncate">
                  Goal: {g.title}
               </div>
             ))}
             {dayTasks.length > 2 && <div className="text-[8px] font-bold text-muted-foreground pl-1">+{dayTasks.length - 2} more</div>}
          </div>
        </div>
      );
    }
    return grid;
  };

  const renderAgenda = () => {
    if (!selectedDate) return null;
    const dateStr = selectedDate.toISOString().split("T")[0];
    const dayTasks = tasks.filter(t => t.due_date === dateStr);
    
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-black uppercase tracking-widest text-[10px] text-muted-foreground">Agenda · {selectedDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</h3>
          <button className="p-2 hover:bg-accent rounded-xl text-primary"><Plus size={16} /></button>
        </div>
        
        <AnimatePresence mode="popLayout">
          {dayTasks.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-12 flex flex-col items-center justify-center text-center opacity-30">
               <CalendarIcon size={32} className="mb-4" />
               <p className="text-[10px] font-black uppercase tracking-widest">No Buffer Blocks</p>
            </motion.div>
          ) : (
            <div className="space-y-3">
              {dayTasks.map(t => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  key={t.id} 
                  className="bg-card border rounded-2xl p-4 flex items-center justify-between group shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex gap-3 items-center">
                    <div className={cn(
                      "w-1.5 h-8 rounded-full",
                      t.priority === "High" ? "bg-rose-500" : t.priority === "Medium" ? "bg-amber-500" : "bg-emerald-500"
                    )} />
                    <div>
                      <h4 className="text-xs font-bold leading-tight">{t.title}</h4>
                      <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mt-0.5">{t.status}</p>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => rescheduleTask(t.id, new Date(selectedDate.getTime() + 86400000))}
                      className="p-1.5 hover:bg-accent rounded-lg text-muted-foreground hover:text-primary transition-all"
                      title="Shift to Tomorrow"
                    >
                      <ChevronRight size={14} />
                    </button>
                    <button className="p-1.5 hover:bg-accent rounded-lg text-muted-foreground">
                      <MoreHorizontal size={14} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto space-y-10 pb-20">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-primary text-white rounded-xl"><CalendarIcon size={20} /></div>
             <h1 className="text-4xl font-black tracking-tighter uppercase italic leading-none">Temporal Hub</h1>
          </div>
          <p className="text-muted-foreground font-medium pl-1">Strategic allocation of mission-critical windows.</p>
        </div>

        <div className="flex flex-wrap items-center gap-4 bg-card border p-2 rounded-[32px] shadow-sm">
           <div className="flex items-center gap-1 bg-accent/50 rounded-2xl p-1">
             {(["Month", "Week", "Day"] as ViewType[]).map((v) => (
               <button 
                key={v}
                onClick={() => setView(v)}
                className={cn(
                  "px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                  view === v ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:text-foreground"
                )}
               >
                 {v}
               </button>
             ))}
           </div>
           <div className="h-4 w-px bg-border mx-2" />
           <div className="flex items-center gap-4 px-2">
              <button onClick={prev} className="p-2 hover:bg-accent rounded-xl"><ChevronLeft size={18} /></button>
              <span className="font-black uppercase tracking-[0.2em] text-[11px] min-w-[140px] text-center">
                {view === "Month" ? `${months[currentDate.getMonth()]} ${currentDate.getFullYear()}` : 
                 view === "Week" ? "Timeline Segment" : selectedDate?.toLocaleDateString()}
              </span>
              <button onClick={next} className="p-2 hover:bg-accent rounded-xl"><ChevronRight size={18} /></button>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* Main Interface */}
        <div className="xl:col-span-9 space-y-8">
          {/* AI Scheduling Insight */}
          <AnimatePresence>
            {aiAnalysis && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-indigo-600 text-white rounded-[32px] p-8 shadow-2xl shadow-indigo-600/20 relative overflow-hidden"
              >
                 <div className="absolute top-0 right-0 p-8 opacity-10"><Sparkles size={120} /></div>
                 <div className="relative z-10 flex flex-col md:flex-row items-center gap-6">
                    <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0">
                       <Sparkles size={24} className="text-amber-300" />
                    </div>
                    <div className="flex-1">
                       <h3 className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80 mb-1">AI Strategic Advisor</h3>
                       <p className="text-sm font-bold leading-relaxed">{aiAnalysis}</p>
                    </div>
                    <button className="bg-white text-indigo-600 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-transform">
                       Apply Shift
                    </button>
                 </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="bg-card border rounded-[48px] overflow-hidden shadow-2xl shadow-black/5">
            {view === "Month" && (
              <>
                <div className="grid grid-cols-7 border-b bg-accent/30">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                    <div key={day} className="py-4 text-center text-[10px] font-black uppercase text-muted-foreground tracking-[0.2em]">
                      {day}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7 min-h-[600px]">
                  {loading ? (
                    <div className="col-span-7 flex items-center justify-center space-y-4 flex-col opacity-50 h-full py-20">
                       <Loader2 className="animate-spin text-primary" size={40} />
                       <span className="text-[10px] font-black uppercase tracking-widest">Hydrating Timeline...</span>
                    </div>
                  ) : renderMonthGrid()}
                </div>
              </>
            )}

            {view !== "Month" && (
              <div className="flex items-center justify-center h-[600px] text-center p-20 space-y-4 flex-col">
                 <div className="w-16 h-16 rounded-3xl bg-accent flex items-center justify-center text-muted-foreground">
                   <LayoutGrid size={32} />
                 </div>
                 <div>
                   <h3 className="text-lg font-black uppercase tracking-tight">Expanded Grid View</h3>
                   <p className="text-sm text-muted-foreground font-medium mt-1">Detailed {view} resolution module is being optimized for your peak performance.</p>
                 </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Controls */}
        <div className="xl:col-span-3 space-y-8">
           <div className="bg-card border rounded-[40px] p-8 shadow-sm">
             {renderAgenda()}
           </div>

           <div className="bg-card border rounded-[40px] p-8 space-y-6 shadow-sm border-dashed">
              <div className="flex items-center gap-2">
                <Target size={18} className="text-primary" />
                <h3 className="font-bold uppercase tracking-tight text-sm">Strategic Milestones</h3>
              </div>
              <div className="space-y-4">
                 {goals.filter(g => g.target_date).slice(0, 3).map(g => (
                   <div key={g.id} className="p-4 bg-accent/20 rounded-2xl space-y-2">
                     <span className="text-[10px] font-black uppercase text-muted-foreground">{new Date(g.target_date).toLocaleDateString()}</span>
                     <h4 className="text-xs font-bold leading-tight">{g.title}</h4>
                   </div>
                 ))}
                 {goals.filter(g => g.target_date).length === 0 && (
                   <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-40 text-center py-4">No horizons locked</p>
                 )}
              </div>
           </div>

           <div className="bg-rose-500/5 border border-rose-500/10 rounded-[40px] p-8 space-y-4">
              <div className="flex items-center gap-2 text-rose-600">
                <AlertCircle size={18} />
                <h3 className="font-bold uppercase tracking-tight text-sm">Conflict Alert</h3>
              </div>
              <p className="text-[11px] font-bold text-rose-600/80 leading-relaxed">
                You have 2 overlapping technical sprints on Friday. This exceeds your defined cognitive load limits.
              </p>
           </div>
        </div>
      </div>
    </div>
  );
}
