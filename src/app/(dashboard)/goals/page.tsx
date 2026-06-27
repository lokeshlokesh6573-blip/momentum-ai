import React from "react";
import { createClient } from "@/lib/supabase/server";
import { GoalsList } from "@/components/dashboard/goals-list";
import { redirect } from "next/navigation";

export default async function GoalsPage() {
  const supabase = await createClient();
  
  // Mock User Session for Development
  const user = { id: "00000000-0000-0000-0000-000000000000" };

  const { data: goals, error } = await supabase
    .from("goals")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching goals:", error);
  }

  return (
    <div className="max-w-6xl mx-auto space-y-10">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-black tracking-tight leading-none uppercase italic text-zinc-900 dark:text-zinc-100">
          Strategic Objectives
        </h1>
        <p className="text-muted-foreground font-medium text-lg">
          Track and manage your primary growth vectors.
        </p>
      </div>

      <GoalsList initialGoals={goals || []} />
    </div>
  );
}
