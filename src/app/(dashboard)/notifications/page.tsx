"use client";

import React, { useState, useEffect } from "react";
import { 
  Bell, 
  CheckCheck, 
  Trash2, 
  Search, 
  Filter, 
  Info, 
  CheckCircle2, 
  AlertTriangle, 
  Settings,
  ChevronRight,
  Loader2,
  X
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { markAsRead, markAllAsRead, deleteNotification, clearAllNotifications } from "./actions";
import Link from "next/link";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  const supabase = createClient();

  useEffect(() => {
    fetchNotifications();
  }, []);

  async function fetchNotifications() {
    setLoading(true);
    const { data } = await supabase
      .from("notifications")
      .select("*")
      .order("created_at", { ascending: false });
    
    if (data) setNotifications(data);
    setLoading(false);
  }

  const filtered = notifications.filter(n => {
    const matchesSearch = n.title.toLowerCase().includes(search.toLowerCase()) || n.message.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = activeFilter === "All" || (activeFilter === "Unread" && !n.is_read) || (activeFilter === n.type);
    return matchesSearch && matchesFilter;
  });

  async function handleMarkRead(id: string) {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    await markAsRead(id);
  }

  async function handleMarkAllRead() {
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    await markAllAsRead();
  }

  async function handleDelete(id: string) {
    setNotifications(prev => prev.filter(n => n.id !== id));
    await deleteNotification(id);
  }

  async function handleClearAll() {
    if (!confirm("Wipe all notification telemetry?")) return;
    setNotifications([]);
    await clearAllNotifications();
  }

  const getTypeStyles = (type: string) => {
    switch (type) {
      case "success": return { icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-500/10" };
      case "warning": return { icon: AlertTriangle, color: "text-amber-500", bg: "bg-amber-500/10" };
      case "system": return { icon: Settings, color: "text-indigo-500", bg: "bg-indigo-500/10" };
      default: return { icon: Info, color: "text-primary", bg: "bg-accent" };
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-4xl font-black tracking-tighter uppercase italic">Neutral Pulse</h1>
          <p className="text-muted-foreground font-medium">Real-time tactical alerts and system telemetry.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleMarkAllRead}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-accent hover:bg-zinc-200 transition-colors text-[10px] font-black uppercase tracking-widest"
          >
            <CheckCheck size={16} /> Mark All Read
          </button>
          <button 
            onClick={handleClearAll}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors text-[10px] font-black uppercase tracking-widest"
          >
            <Trash2 size={16} /> Clear Feed
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <div className="space-y-2">
           {["All", "Unread", "success", "warning", "system"].map((f) => (
             <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={cn(
                "w-full flex items-center justify-between p-4 rounded-2xl text-left text-xs font-bold transition-all",
                activeFilter === f ? "bg-primary text-primary-foreground shadow-lg" : "hover:bg-accent"
              )}
             >
               <span className="capitalize">{f}</span>
               {f === "Unread" && notifications.filter(n => !n.is_read).length > 0 && (
                 <span className="bg-rose-500 text-white text-[10px] px-2 py-0.5 rounded-full">{notifications.filter(n => !n.is_read).length}</span>
               )}
             </button>
           ))}
        </div>

        {/* List Hub */}
        <div className="md:col-span-3 space-y-6">
           <div className="relative group">
             <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
             <input 
              placeholder="Query alerts..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-card border px-12 py-4 rounded-[32px] outline-none transition-all focus:border-primary/20"
             />
           </div>

           <div className="space-y-4">
              <AnimatePresence mode="popLayout">
                {loading && (
                   <div className="py-20 flex flex-col items-center justify-center space-y-4 opacity-50">
                      <Loader2 size={32} className="animate-spin" />
                      <p className="text-[10px] font-black uppercase tracking-widest">Hydrating Pulse...</p>
                   </div>
                )}

                {!loading && filtered.length === 0 && (
                  <div className="py-20 flex flex-col items-center justify-center space-y-4 opacity-30 text-center">
                    <Bell size={48} />
                    <div className="space-y-1">
                      <h3 className="font-bold uppercase tracking-tight">Static Signal</h3>
                      <p className="text-xs">No notifications matching your current filters.</p>
                    </div>
                  </div>
                )}

                {filtered.map((n) => {
                  const styles = getTypeStyles(n.type);
                  return (
                    <motion.div
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      key={n.id}
                      className={cn(
                        "group bg-card border rounded-[32px] p-6 flex gap-6 items-start transition-all hover:shadow-xl hover:shadow-black/5 relative overflow-hidden",
                        !n.is_read && "border-primary/20 shadow-lg shadow-primary/5"
                      )}
                    >
                      {!n.is_read && <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-primary" />}
                      <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center shrink-0", styles.bg)}>
                         <styles.icon className={styles.color} size={24} />
                      </div>

                      <div className="flex-1 space-y-1 pt-1">
                         <div className="flex items-center justify-between">
                            <h3 className={cn("font-bold text-sm", !n.is_read && "text-primary")}>{n.title}</h3>
                            <span className="text-[10px] font-black text-muted-foreground uppercase">{new Date(n.created_at).toLocaleDateString()}</span>
                         </div>
                         <p className="text-xs text-muted-foreground font-medium leading-relaxed pr-8">{n.message}</p>
                         
                         {n.link && (
                           <Link 
                             href={n.link} 
                             onClick={() => handleMarkRead(n.id)}
                             className="inline-flex items-center gap-1 text-[10px] font-black uppercase text-primary hover:underline underline-offset-4 mt-2"
                           >
                             Investigate <ChevronRight size={12} />
                           </Link>
                         )}
                      </div>

                      <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                         {!n.is_read && (
                           <button 
                            onClick={() => handleMarkRead(n.id)}
                            className="p-2 hover:bg-accent rounded-xl text-primary"
                           >
                             <CheckCheck size={14} />
                           </button>
                         )}
                         <button 
                          onClick={() => handleDelete(n.id)}
                          className="p-2 hover:bg-destructive/10 rounded-xl text-destructive"
                         >
                           <X size={14} />
                         </button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
           </div>
        </div>
      </div>
    </div>
  );
}
