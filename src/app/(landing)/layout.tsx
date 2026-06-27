import React from "react";
import Link from "next/link";

export default function LandingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-white dark:bg-black text-foreground selection:bg-primary/20">
      <nav className="fixed top-0 left-0 right-0 z-50 h-20 flex items-center justify-between px-8 md:px-20 bg-white/50 dark:bg-black/50 backdrop-blur-xl border-b border-zinc-200/50 dark:border-zinc-800/50">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tighter">
          <div className="w-8 h-8 rounded-lg bg-black dark:bg-white flex items-center justify-center text-white dark:text-black">
            M
          </div>
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-black to-zinc-500 dark:from-white dark:to-zinc-500">
            Momentum
          </span>
        </Link>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-500 hover:text-zinc-900 transition-colors">
          <Link href="#features" className="hover:text-black dark:hover:text-white">Features</Link>
          <Link href="#enterprise" className="hover:text-black dark:hover:text-white">Enterprise</Link>
          <Link href="#pricing" className="hover:text-black dark:hover:text-white">Resources</Link>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/login" className="text-sm font-medium hover:underline px-4">Log in</Link>
          <Link 
            href="/signup" 
            className="bg-black dark:bg-white text-white dark:text-black px-5 py-2.5 rounded-full text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            Get Started
          </Link>
        </div>
      </nav>
      {children}
      <footer className="py-20 px-8 border-t border-zinc-200 dark:border-zinc-800 text-center">
        <p className="text-sm text-muted-foreground">© 2026 Momentum AI. Engineering Tomorrow.</p>
      </footer>
    </div>
  );
}
