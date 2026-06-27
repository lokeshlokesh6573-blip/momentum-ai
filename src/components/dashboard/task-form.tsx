"use client";

import React, { useState } from "react";
import { X, Loader2, Target, Calendar, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { createTask, updateTask } from "@/app/(dashboard)/tasks/actions";

interface TaskFormProps {
  task?: any;
  goals: any[];
  onClose: () => void;
}

export default function TaskForm({ task, goals, onClose }: TaskFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function action(formData: FormData) {
    setLoading(true);
    setError(null);
    try {
      if (task) {
        await updateTask(task.id, formData);
      } else {
        await createTask(formData);
      }
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-background/80 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="w-full max-w-xl bg-card border rounded-[40px] shadow-2xl p-10 relative overflow-hidden">
        <button onClick={onClose} className="absolute top-8 right-8 p-3 hover:bg-accent rounded-2xl transition-colors">
          <X size={20} />
        </button>

        <div className="space-y-8">
          <div className="space-y-1">
            <h2 className="text-3xl font-black tracking-tighter uppercase italic">
              {task ? "Refine Objective" : "New Directive"}
            </h2>
            <p className="text-sm font-medium text-muted-foreground">Defining the tactical parameters of execution.</p>
          </div>

          <form action={action} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1">Task Title</label>
              <input 
                name="title"
                defaultValue={task?.title}
                required
                placeholder="High-velocity endpoint refactor..."
                className="w-full bg-accent/30 border-2 border-transparent focus:border-primary/20 px-8 py-5 rounded-3xl outline-none transition-all font-bold"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div className="space-y-2">
                 <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1">Priority</label>
                 <select 
                   name="priority"
                   defaultValue={task?.priority || "Medium"}
                   className="w-full bg-accent/30 border-2 border-transparent focus:border-primary/20 px-6 py-5 rounded-3xl outline-none transition-all font-bold appearance-none cursor-pointer"
                 >
                   <option>High</option>
                   <option>Medium</option>
                   <option>Low</option>
                 </select>
               </div>
               <div className="space-y-2">
                 <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1">Due Horizon</label>
                 <div className="relative">
                   <Calendar size={18} className="absolute left-6 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                   <input 
                     name="dueDate"
                     type="date"
                     defaultValue={task?.due_date}
                     className="w-full bg-accent/30 border-2 border-transparent focus:border-primary/20 pl-14 pr-6 py-5 rounded-3xl outline-none transition-all font-bold"
                   />
                 </div>
               </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1">Strategic Goal Link</label>
              <div className="relative">
                <Target size={18} className="absolute left-6 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                <select 
                  name="goalId"
                  defaultValue={task?.goal_id || ""}
                  className="w-full bg-accent/30 border-2 border-transparent focus:border-primary/20 pl-14 pr-6 py-5 rounded-3xl outline-none transition-all font-bold appearance-none cursor-pointer"
                >
                  <option value="">No Strategic Link</option>
                  {goals.map(g => (
                    <option key={g.id} value={g.id}>{g.title}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1">Directive Details</label>
              <textarea 
                name="description"
                defaultValue={task?.description}
                rows={3}
                placeholder="Include technical specs or roadblocks..."
                className="w-full bg-accent/30 border-2 border-transparent focus:border-primary/20 px-8 py-5 rounded-3xl outline-none transition-all font-medium resize-none"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 p-4 bg-destructive/10 text-destructive text-xs font-bold rounded-2xl animate-in shake-in-from-left duration-300">
                <AlertCircle size={16} />
                {error}
              </div>
            )}

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-primary-foreground py-6 rounded-[32px] font-black uppercase tracking-widest text-xs shadow-2xl shadow-primary/20 active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-3"
            >
              {loading ? <Loader2 className="animate-spin" /> : task ? "Update Protocol" : "Initialize Task"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
