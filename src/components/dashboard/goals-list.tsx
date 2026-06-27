"use client";

import React, { useState, useTransition } from "react";
import {
  deleteGoal,
  setPrimaryGoal,
  toggleArchiveGoal,
  updateGoalProgress,
} from "@/app/(dashboard)/goals/actions";
import {
  Plus,
  Star,
  Archive,
  Trash2,
  Edit3,
  Search,
  LayoutGrid,
  List,
  Loader2,
  Target,
  AlertCircle,
  ArchiveRestore,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { GoalForm } from "./goal-form";
import { motion, AnimatePresence } from "framer-motion";

const CATEGORY_COLORS: Record<string, string> = {
  Career: "bg-blue-500 text-white",
  Health: "bg-emerald-500 text-white",
  Finance: "bg-amber-500 text-black",
  Learning: "bg-purple-500 text-white",
  Personal: "bg-rose-500 text-white",
  Business: "bg-indigo-500 text-white",
  Other: "bg-zinc-500 text-white",
};

function formatDate(dateStr: string | null) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function daysUntil(dateStr: string | null) {
  if (!dateStr) return null;
  const diff = new Date(dateStr).getTime() - Date.now();
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  if (days < 0) return "Overdue";
  if (days === 0) return "Due today";
  if (days === 1) return "1 day left";
  return `${days} days left`;
}

export function GoalsList({ initialGoals }: { initialGoals: any[] }) {
  const [goals, setGoals] = useState<any[]>(initialGoals);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<any>(null);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [filter, setFilter] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const activeGoals = goals.filter(
    (g) => !g.is_archived && g.title.toLowerCase().includes(filter.toLowerCase())
  );
  const archivedGoals = goals.filter((g) => g.is_archived);

  function showError(msg: string) {
    setError(msg);
    setTimeout(() => setError(null), 4000);
  }

  function handleGoalSaved(updatedGoal: any, isEdit: boolean) {
    setGoals((prev) => {
      if (isEdit) {
        return prev.map((g) => (g.id === updatedGoal.id ? updatedGoal : g));
      }
      // If new goal is primary, unset others
      let next = prev.map((g) =>
        updatedGoal.is_primary ? { ...g, is_primary: false } : g
      );
      return [updatedGoal, ...next];
    });
    setIsFormOpen(false);
    setEditingGoal(null);
  }

  function handleSetPrimary(goalId: string) {
    // Optimistic update
    setGoals((prev) =>
      prev.map((g) => ({ ...g, is_primary: g.id === goalId }))
    );
    startTransition(async () => {
      try {
        await setPrimaryGoal(goalId);
      } catch {
        // Revert
        setGoals(initialGoals);
        showError("Failed to set primary goal. Please try again.");
      }
    });
  }

  function handleArchive(goal: any) {
    // Optimistic update
    setGoals((prev) =>
      prev.map((g) =>
        g.id === goal.id ? { ...g, is_archived: !goal.is_archived } : g
      )
    );
    startTransition(async () => {
      try {
        await toggleArchiveGoal(goal.id, goal.is_archived);
      } catch {
        setGoals(initialGoals);
        showError("Failed to update goal. Please try again.");
      }
    });
  }

  function handleDelete(goalId: string) {
    if (!confirm("Permanently delete this goal? This cannot be undone.")) return;
    // Optimistic update
    setGoals((prev) => prev.filter((g) => g.id !== goalId));
    startTransition(async () => {
      try {
        await deleteGoal(goalId);
      } catch {
        setGoals(initialGoals);
        showError("Failed to delete goal. Please try again.");
      }
    });
  }

  function handleProgressChange(goalId: string, progress: number) {
    setGoals((prev) =>
      prev.map((g) => (g.id === goalId ? { ...g, progress } : g))
    );
    startTransition(async () => {
      try {
        await updateGoalProgress(goalId, progress);
      } catch {
        setGoals(initialGoals);
        showError("Failed to update progress.");
      }
    });
  }

  return (
    <div className="space-y-8">
      {/* Error Toast */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-center gap-3 bg-destructive/10 text-destructive border border-destructive/20 px-4 py-3 rounded-2xl text-sm font-medium"
          >
            <AlertCircle size={16} />
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
            size={18}
          />
          <input
            placeholder="Search objectives..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full bg-card border pl-12 pr-4 py-3 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all"
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-card border rounded-xl p-1 flex items-center">
            <button
              onClick={() => setView("grid")}
              className={cn(
                "p-2 rounded-lg transition-colors",
                view === "grid"
                  ? "bg-accent text-foreground"
                  : "text-muted-foreground"
              )}
              aria-label="Grid view"
            >
              <LayoutGrid size={18} />
            </button>
            <button
              onClick={() => setView("list")}
              className={cn(
                "p-2 rounded-lg transition-colors",
                view === "list"
                  ? "bg-accent text-foreground"
                  : "text-muted-foreground"
              )}
              aria-label="List view"
            >
              <List size={18} />
            </button>
          </div>

          <button
            onClick={() => {
              setEditingGoal(null);
              setIsFormOpen(true);
            }}
            className="bg-primary text-primary-foreground px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:opacity-90 transition-opacity shadow-lg shadow-primary/20"
          >
            <Plus size={20} />
            <span>New Goal</span>
          </button>
        </div>
      </div>

      {/* Goals Grid/List */}
      <div
        className={cn(
          "grid gap-6",
          view === "grid"
            ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
            : "grid-cols-1"
        )}
      >
        <AnimatePresence mode="popLayout">
          {activeGoals.map((goal) => {
            const categoryStyle =
              CATEGORY_COLORS[goal.category] || CATEGORY_COLORS.Other;
            const deadline = formatDate(goal.target_date);
            const timeLeft = daysUntil(goal.target_date);
            const isOverdue =
              goal.target_date && new Date(goal.target_date) < new Date();
            const progress = goal.progress ?? 0;

            return (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                key={goal.id}
                className={cn(
                  "group relative bg-card border rounded-[32px] p-8 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/10 hover:-translate-y-0.5",
                  goal.is_primary &&
                    "border-primary/50 ring-4 ring-primary/5 shadow-2xl"
                )}
              >
                {goal.is_primary && (
                  <div className="absolute -top-4 right-8 bg-black dark:bg-white text-white dark:text-black px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-xl z-10">
                    Primary Goal
                  </div>
                )}

                <div className="space-y-5">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-2 min-w-0">
                      <span
                        className={cn(
                          "inline-block text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-md",
                          categoryStyle
                        )}
                      >
                        {goal.category || "Personal"}
                      </span>
                      <h3 className="font-black text-xl tracking-tight leading-tight group-hover:text-primary transition-colors line-clamp-2">
                        {goal.title}
                      </h3>
                    </div>
                    <button
                      onClick={() => handleSetPrimary(goal.id)}
                      title={goal.is_primary ? "Primary goal" : "Set as primary"}
                      className={cn(
                        "p-2.5 rounded-2xl transition-all border shrink-0",
                        goal.is_primary
                          ? "text-amber-500 bg-amber-500/10 border-amber-500/20"
                          : "text-muted-foreground hover:bg-accent border-transparent"
                      )}
                    >
                      <Star
                        size={18}
                        fill={goal.is_primary ? "currentColor" : "none"}
                      />
                    </button>
                  </div>

                  {/* Description */}
                  {goal.description && (
                    <p className="text-sm text-muted-foreground font-medium leading-relaxed line-clamp-3">
                      {goal.description}
                    </p>
                  )}

                  {/* Progress */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                      <span>Progress</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="h-2 w-full bg-accent rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className={cn(
                          "h-full rounded-full",
                          progress >= 100
                            ? "bg-emerald-500"
                            : progress >= 50
                            ? "bg-primary"
                            : "bg-primary/70"
                        )}
                      />
                    </div>
                    {/* Progress Slider */}
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={progress}
                      onChange={(e) =>
                        handleProgressChange(goal.id, parseInt(e.target.value))
                      }
                      className="w-full h-1 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      title="Drag to update progress"
                    />
                  </div>

                  {/* Meta */}
                  {deadline && (
                    <div className="flex items-center justify-between pt-1 border-t border-dashed">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[10px] font-black uppercase text-muted-foreground/60 tracking-widest">
                          Target
                        </span>
                        <span className="text-xs font-bold">{deadline}</span>
                      </div>
                      {timeLeft && (
                        <span
                          className={cn(
                            "text-[10px] font-bold px-2 py-1 rounded-full",
                            isOverdue
                              ? "bg-destructive/10 text-destructive"
                              : "bg-accent text-muted-foreground"
                          )}
                        >
                          {timeLeft}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      onClick={() => {
                        setEditingGoal(goal);
                        setIsFormOpen(true);
                      }}
                      title="Edit goal"
                      className="p-2.5 text-muted-foreground hover:text-foreground hover:bg-accent rounded-xl transition-all"
                    >
                      <Edit3 size={16} />
                    </button>
                    <button
                      onClick={() => handleArchive(goal)}
                      title="Archive goal"
                      className="p-2.5 text-muted-foreground hover:text-amber-500 hover:bg-amber-500/10 rounded-xl transition-all"
                    >
                      <Archive size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(goal.id)}
                      title="Delete goal"
                      className="p-2.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Empty State */}
      {activeGoals.length === 0 && (
        <div className="py-24 text-center border border-dashed rounded-3xl">
          <div className="flex justify-center mb-4">
            <Target size={48} className="text-muted-foreground/30" />
          </div>
          <h3 className="text-lg font-bold text-muted-foreground">
            {filter ? "No matching goals" : "No active goals yet"}
          </h3>
          <p className="text-sm text-muted-foreground/70 mt-1">
            {filter
              ? `No goals match "${filter}"`
              : "Click 'New Goal' to set your first objective."}
          </p>
          {!filter && (
            <button
              onClick={() => {
                setEditingGoal(null);
                setIsFormOpen(true);
              }}
              className="mt-6 bg-primary text-primary-foreground px-6 py-3 rounded-2xl font-bold inline-flex items-center gap-2 hover:opacity-90 transition-opacity"
            >
              <Plus size={18} />
              Create First Goal
            </button>
          )}
        </div>
      )}

      {/* Archived Goals */}
      {archivedGoals.length > 0 && (
        <div className="pt-10 border-t">
          <h2 className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-6">
            Archive Vault · {archivedGoals.length} goal
            {archivedGoals.length !== 1 ? "s" : ""}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {archivedGoals.map((goal) => (
              <div
                key={goal.id}
                className="bg-accent/20 border border-dashed rounded-2xl p-5 flex items-center justify-between gap-3 opacity-60 hover:opacity-80 transition-opacity"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{goal.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {goal.category || "Personal"}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => handleArchive(goal)}
                    title="Restore goal"
                    className="p-2 hover:bg-accent rounded-lg transition-colors text-muted-foreground hover:text-foreground"
                  >
                    <ArchiveRestore size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(goal.id)}
                    title="Delete permanently"
                    className="p-2 hover:bg-destructive/10 rounded-lg transition-colors text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Loading overlay when server action is pending */}
      {isPending && (
        <div className="fixed bottom-8 right-8 bg-card border rounded-2xl px-4 py-3 shadow-xl flex items-center gap-3 text-sm font-medium z-50">
          <Loader2 size={16} className="animate-spin text-primary" />
          Saving changes…
        </div>
      )}

      {/* Goal Form Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <GoalForm
            goal={editingGoal}
            onClose={() => {
              setIsFormOpen(false);
              setEditingGoal(null);
            }}
            onSaved={handleGoalSaved}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
