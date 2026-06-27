"use client";

import React, { useState, useEffect } from "react";
import { Bell, ChevronRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { markAsRead } from "@/app/(dashboard)/notifications/actions";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

export default function NotificationBell() {
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const supabase = createClient();

  useEffect(() => {
    fetchUnread();
    
    // Set up real-time subscription
    const channel = supabase
      .channel('notifications_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications' }, () => {
        fetchUnread();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  async function fetchUnread() {
    const { data, count } = await supabase
      .from("notifications")
      .select("*", { count: "exact" })
      .eq("is_read", false)
      .order("created_at", { ascending: false })
      .limit(5);
    
    if (data) setNotifications(data);
    if (count !== null) setUnreadCount(count);
  }

  async function handleMarkRead(id: string) {
    setNotifications(prev => prev.filter(n => n.id !== id));
    setUnreadCount(prev => Math.max(0, prev - 1));
    await markAsRead(id);
  }

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="p-2.5 rounded-xl hover:bg-accent transition-all relative group"
      >
        <Bell size={18} className={cn("transition-transform group-hover:rotate-12", unreadCount > 0 && "text-primary animate-pulse")} />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-rose-500 text-white text-[9px] font-black flex items-center justify-center rounded-full border-2 border-background scale-110">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
            <motion.div 
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute right-0 mt-4 w-80 bg-card border rounded-3xl shadow-2xl z-50 p-4 space-y-4"
            >
              <div className="flex items-center justify-between px-2">
                 <h3 className="text-xs font-black uppercase tracking-widest">Pulse Feed</h3>
                 <Link 
                   href="/notifications" 
                   onClick={() => setIsOpen(false)}
                   className="text-[10px] font-bold text-primary hover:underline"
                 >
                   View All
                 </Link>
              </div>

              <div className="space-y-2">
                {notifications.length === 0 ? (
                  <div className="py-8 text-center text-[10px] font-bold text-muted-foreground opacity-50">
                    No active alerts.
                  </div>
                ) : (
                  notifications.map(n => (
                    <div 
                      key={n.id} 
                      className="p-3 bg-accent/30 rounded-2xl hover:bg-accent transition-colors cursor-pointer group"
                      onClick={() => handleMarkRead(n.id)}
                    >
                      <div className="flex flex-col gap-1">
                        <h4 className="text-[11px] font-bold">{n.title}</h4>
                        <p className="text-[10px] text-muted-foreground font-medium line-clamp-1">{n.message}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <Link 
                href="/notifications"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center gap-2 py-3 bg-accent/50 hover:bg-accent rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all"
              >
                Enter Notifications Hub <ChevronRight size={14} />
              </Link>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
