import React from "react";
import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black flex flex-col items-center justify-center p-6">
      <Link href="/" className="mb-12 flex items-center gap-2 font-bold text-2xl tracking-tighter">
        <div className="w-10 h-10 rounded-xl bg-black dark:bg-white flex items-center justify-center text-white dark:text-black shadow-2xl">
          M
        </div>
        <span>Momentum</span>
      </Link>
      <div className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 shadow-xl shadow-black/5">
        {children}
      </div>
      <p className="mt-12 text-sm text-muted-foreground font-medium">
        Trusted by 5,000+ engineering teams worldwide.
      </p>
    </div>
  );
}
