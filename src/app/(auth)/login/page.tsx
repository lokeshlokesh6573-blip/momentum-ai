import React from "react";
import Link from "next/link";
import { login, signInWithGoogle } from "@/app/auth/actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string; error?: string }>;
}) {
  const params = await searchParams;
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-center">Welcome Back</h1>
        <p className="text-sm text-muted-foreground text-center">
          Enter your terminal credentials to continue.
        </p>
      </div>

      <form action={signInWithGoogle}>
        <button 
          type="submit"
          className="w-full flex items-center justify-center gap-3 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors py-3 rounded-2xl text-sm font-semibold"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="currentColor"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-1.01.67-2.3 1.07-3.71 1.07-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="currentColor"
              d="M5.84 14.11c-.22-.66-.35-1.36-.35-2.11s.13-1.45.35-2.11V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.83z"
            />
            <path
              fill="currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.83c.87-2.6 3.3-4.51 6.16-4.51z"
            />
          </svg>
          Continue with Google
        </button>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-zinc-200 dark:border-zinc-800" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-white dark:bg-zinc-900 px-2 text-muted-foreground">Or connect via email</span>
        </div>
      </div>

      <form action={login} className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="email">Email Address</label>
          <input
            id="email"
            name="email"
            type="email"
            required
            placeholder="name@company.com"
            className="w-full bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 px-4 py-3 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-black dark:focus:ring-white transition-all"
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium" htmlFor="password">Password</label>
            <Link href="/forgot-password" className="text-xs text-muted-foreground hover:text-black dark:hover:text-white underline">
              Forgot password?
            </Link>
          </div>
          <input
            id="password"
            name="password"
            type="password"
            required
            placeholder="••••••••"
            className="w-full bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 px-4 py-3 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-black dark:focus:ring-white transition-all"
          />
        </div>

        {params?.error && (
          <div className="bg-destructive/10 text-destructive text-xs p-3 rounded-xl font-medium">
            {params.error}
          </div>
        )}

        {params?.message && (
          <div className="bg-emerald-500/10 text-emerald-500 text-xs p-3 rounded-xl font-medium">
            {params.message}
          </div>
        )}

        <button 
          type="submit"
          className="w-full bg-black dark:bg-white text-white dark:text-black py-4 rounded-2xl text-sm font-bold hover:opacity-90 transition-opacity mt-4"
        >
          Sign In to Momentum
        </button>
      </form>

      <p className="text-center text-sm text-muted-foreground pt-4">
        Don't have an account?{" "}
        <Link href="/signup" className="text-black dark:text-white font-bold hover:underline">
          Create one now
        </Link>
      </p>
    </div>
  );
}
