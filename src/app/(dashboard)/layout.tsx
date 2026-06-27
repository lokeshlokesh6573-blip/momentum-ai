import React from "react";
import { Sidebar } from "@/components/common/sidebar";
import { BottomNav } from "@/components/common/bottom-nav";
import NotificationBell from "@/components/dashboard/notification-bell";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0 bg-zinc-50/50 dark:bg-black/50">
        <header className="h-16 border-b bg-card/10 backdrop-blur-md flex items-center justify-between px-4 md:px-8 sticky top-0 z-40">
           <div className="flex items-center gap-2 md:gap-4">
             <h2 className="hidden md:block text-sm font-medium text-muted-foreground">Workspace</h2>
             <span className="hidden md:block text-border">/</span>
             <h1 className="text-sm font-bold tracking-wide">Main Terminal</h1>
           </div>
           <div className="flex items-center gap-2 md:gap-4">
             <div className="flex items-center gap-2">
               <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
               <span className="hidden sm:inline text-[11px] font-mono uppercase tracking-widest text-muted-foreground">Connected</span>
             </div>
             <div className="h-4 w-px bg-border mx-1" />
             <NotificationBell />
           </div>
        </header>
        <div className="p-4 md:p-8 flex-1 overflow-auto">
          {children}
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
