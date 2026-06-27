"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  MessageSquare, 
  Users, 
  Settings, 
  Layers, 
  Zap,
  Target,
  Calendar,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { motion } from "framer-motion";

const sidebarItems = [
  { name: "Home", href: "/dashboard", icon: LayoutDashboard },
  { name: "Goals", href: "/goals", icon: Target },
  { name: "Tasks", href: "/tasks", icon: Layers },
  { name: "Calendar", href: "/calendar", icon: Calendar },
  { name: "AI Coach", href: "/ai-coach", icon: MessageSquare },
  { name: "Analytics", href: "/analytics", icon: Zap },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = React.useState(false);

  return (
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed ? "80px" : "260px" }}
      className={cn(
        "hidden md:flex flex-col h-screen sticky top-0 border-r bg-card/50 backdrop-blur-xl transition-all duration-300 ease-in-out",
        isCollapsed ? "px-2" : "px-4"
      )}
    >
      <div className="flex items-center justify-between h-20 mb-4 px-2">
        {!isCollapsed && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 font-bold text-xl tracking-tight"
          >
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground">
              M
            </div>
            <span>Momentum</span>
          </motion.div>
        )}
        {isCollapsed && (
          <div className="w-10 h-10 rounded-lg bg-primary mx-auto flex items-center justify-center text-primary-foreground font-bold">
            M
          </div>
        )}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={cn(
            "absolute -right-3 top-20 bg-background border rounded-full p-1 hover:bg-accent text-muted-foreground z-50 transition-transform",
            isCollapsed && "rotate-180"
          )}
        >
          <ChevronLeft size={14} />
        </button>
      </div>

      <nav className="flex-1 space-y-1">
        {sidebarItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.name}
              href={item.href}
              aria-label={`Navigate to ${item.name}`}
              className={cn(
                "flex items-center gap-4 px-6 py-4 rounded-[28px] transition-all duration-300 group relative border-2",
                isActive 
                  ? "bg-primary text-primary-foreground border-primary shadow-2xl shadow-primary/20 scale-105" 
                  : "text-muted-foreground hover:text-foreground border-transparent hover:bg-card/50"
              )}
            >
              <item.icon className={cn("shrink-0 z-10", isCollapsed ? "mx-auto" : "size-5")} />
              {!isCollapsed && (
                <span className="font-medium text-sm tracking-wide z-10">{item.name}</span>
              )}
              {isActive && (
                <motion.div
                  layoutId="active-pill"
                  className="absolute inset-0 bg-primary rounded-xl"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto py-6 border-t border-border/50">
        <div className={cn(
          "flex items-center gap-3 overflow-hidden",
          isCollapsed ? "justify-center" : "px-2"
        )}>
           <div className="w-9 h-9 rounded-full bg-linear-to-tr from-primary to-primary/40 shrink-0" />
           {!isCollapsed && (
             <div className="flex flex-col">
               <span className="text-sm font-semibold truncate">Lokesh Dev</span>
               <span className="text-[11px] text-muted-foreground truncate">Pro Member</span>
             </div>
           )}
        </div>
      </div>
    </motion.aside>
  );
}
