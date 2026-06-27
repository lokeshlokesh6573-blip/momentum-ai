import React from "react";
import Link from "next/link";
import { forgotPassword } from "@/app/auth/actions";

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string; error?: string }>;
}) {
  const params = await searchParams;
  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-bold tracking-tight">Reset Password</h1>
        <p className="text-sm text-muted-foreground">
          We'll send a recovery link to your inbox.
        </p>
      </div>

      <form action={forgotPassword} className="space-y-4">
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
          Send Recovery Link
        </button>
      </form>

      <p className="text-center text-sm text-muted-foreground pt-4">
        Remember your password?{" "}
        <Link href="/login" className="text-black dark:text-white font-bold hover:underline">
          Back to login
        </Link>
      </p>
    </div>
  );
}
