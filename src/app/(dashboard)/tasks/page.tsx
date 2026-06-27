"use client";

import React, { useState, useEffect } from "react";
import { Plus, Filter, Search, MoreVertical, Clock, MoreHorizontal, CheckCircle2, Trash2, Edit2, Target } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { updateTaskStatus, deleteTask } from "@/app/(dashboard)/tasks/actions";
import TaskForm from "@/components/dashboard/task-form";
import { Skeleton, TaskSkeleton } from "@/components/common/skeleton";

export default function TasksPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [goals, setGoals] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<any>(null);

  const supabase = createClient();

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setIsLoading(true);
    const { data: tasksData } = await supabase.from("tasks").select("*").order("created_at", { ascending: false });
    const { data: goalsData } = await supabase.from("goals").select("id, title");
    
    if (tasksData) setTasks(tasksData);
    if (goalsData) setGoals(goalsData);
    setIsLoading(false);
  }

  const columns = ["To Do", "In Progress", "Review", "Completed"];
  
  const filteredTasks = tasks.filter(t => t.title.toLowerCase().includes(search.toLowerCase()));

  async function handleStatusChange(id: string, newStatus: string) {
    // Optimistic update
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status: newStatus } : t));
    await updateTaskStatus(id, newStatus);
    fetchData(); // Sync with real progress (goal update)
  }

  async function handleDelete(id: string) {
    if (!confirm("Confirm directive termination?")) return;
    setTasks(prev => prev.filter(t => t.id !== id));
    await deleteTask(id);
    fetchData();
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-4xl font-black tracking-tighter uppercase italic">Task Matrix</h1>
          <p className="text-muted-foreground font-medium">Granular control over your daily execution pipeline.</p>
        </div>
        <button 
          onClick={() => { setEditingTask(null); setIsFormOpen(true); }}
          className="bg-primary text-primary-foreground px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-2 shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all"
        >
          <Plus size={18} />
          Append Task
        </button>
      </div>

      <div className="flex gap-4">
        <div className="relative flex-1 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={18} />
          <input 
            placeholder="Query task database..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-card border-2 border-transparent focus:border-primary/20 pl-12 pr-4 py-4 rounded-2xl text-sm outline-none shadow-sm transition-all font-medium"
          />
        </div>
        <button className="bg-card border p-4 rounded-2xl hover:bg-accent transition-colors shadow-sm">
          <Filter size={20} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {columns.map((column) => (
          <div key={column} className="space-y-6">
            <div className="flex items-center justify-between px-4">
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">
                {column}
              </h3>
              <span className="text-[10px] font-black bg-accent px-2 py-0.5 rounded-md">
                {filteredTasks.filter(t => t.status === column).length}
              </span>
            </div>
            
            <div className={cn(
              "space-y-4 min-h-[600px] rounded-[40px] p-4 transition-colors",
              column === "In Progress" ? "bg-primary/2 border-2 border-dashed border-primary/10" : "bg-accent/20"
            )}>
              <AnimatePresence mode="popLayout">
                {filteredTasks
                  .filter((t) => t.status === column)
                  .map((task) => (
                    <motion.div
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      key={task.id}
                      className="bg-card border rounded-[28px] p-6 shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all group relative border-transparent hover:border-primary/20"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div className={cn(
                          "px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest",
                          task.priority === "High" ? "bg-rose-500/10 text-rose-600" :
                          task.priority === "Medium" ? "bg-amber-500/10 text-amber-600" :
                          "bg-emerald-500/10 text-emerald-600"
                        )}>
                          {task.priority || "Medium"} Priority
                        </div>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => { setEditingTask(task); setIsFormOpen(true); }}
                            className="p-1.5 hover:bg-zinc-100 rounded-lg text-muted-foreground hover:text-primary transition-colors"
                          >
                            <Edit2 size={12} />
                          </button>
                          <button 
                            onClick={() => handleDelete(task.id)}
                            className="p-1.5 hover:bg-rose-50 rounded-lg text-muted-foreground hover:text-rose-600 transition-colors"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                      
                      <h4 className="font-bold text-sm leading-tight mb-4 group-hover:text-primary transition-colors">
                        {task.title}
                      </h4>

                      {task.goal_id && (
                        <div className="flex items-center gap-1.5 text-[9px] font-black text-indigo-500 uppercase tracking-widest mb-4 bg-indigo-500/5 w-fit px-2 py-1 rounded-md">
                           <Target size={10} /> Linked Goal
                        </div>
                      )}
                      
                      <div className="pt-4 border-t border-dashed flex items-center justify-between">
                         <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground">
                           <Clock size={12} />
                           <span>{task.due_date ? new Date(task.due_date).toLocaleDateString() : "No Date"}</span>
                         </div>
                         <button 
                           onClick={() => {
                             const nextStatus = column === "Completed" ? "To Do" : "Completed";
                             handleStatusChange(task.id, nextStatus);
                           }}
                           className={cn(
                             "w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all",
                             column === "Completed" ? "bg-emerald-500 border-emerald-500 text-white" : "border-slate-200 hover:border-emerald-500 text-transparent"
                           )}
                         >
                           <CheckCircle2 size={14} />
                         </button>
                      </div>
                    </motion.div>
                  ))}
              </AnimatePresence>
              
              <button 
                onClick={() => { setEditingTask(null); setIsFormOpen(true); }}
                className="w-full py-4 rounded-3xl border-2 border-dashed border-muted-foreground/10 hover:border-primary/20 hover:bg-white transition-all text-muted-foreground/40 hover:text-primary/60 flex items-center justify-center gap-2 group"
              >
                 <Plus size={16} className="group-hover:scale-110 transition-transform" />
                 <span className="text-[10px] font-black uppercase tracking-widest">New Entry</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {isFormOpen && (
        <TaskForm 
          task={editingTask} 
          goals={goals} 
          onClose={() => { setIsFormOpen(false); fetchData(); }} 
        />
      )}

      {isLoading && (
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-6">
                <div className="flex justify-between px-4">
                  <Skeleton className="h-4 w-12" />
                  <Skeleton className="h-4 w-4" />
                </div>
                <div className="space-y-4">
                  <TaskSkeleton />
                  <TaskSkeleton />
                </div>
              </div>
            ))}
         </div>
      )}
    </div>
  );
}
