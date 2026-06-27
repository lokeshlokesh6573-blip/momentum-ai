"use client";

import React, { useState } from "react";
import { createGoal, updateGoal } from "@/app/(dashboard)/goals/actions";
import { X, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  "Career",
  "Health",
  "Finance",
  "Learning",
  "Personal",
  "Business",
  "Other",
];

export function GoalForm({
  goal,
  onClose,
  onSaved,
}: {
  goal?: any;
  onClose: () => void;
  onSaved?: (goal: any, isEdit: boolean) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const isEdit = !!goal;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);

    try {
      if (isEdit) {
        await updateGoal(goal.id, formData);
        const updated = {
          ...goal,
          title: formData.get("title") as string,
          description: formData.get("description") as string,
          category: formData.get("category") as string,
          target_date: (formData.get("targetDate") as string) || null,
          progress: parseInt((formData.get("progress") as string) || String(goal.progress ?? 0), 10),
        };
        onSaved?.(updated, true);
      } else {
        await createGoal(formData);
        const newGoal = {
          id: crypto.randomUUID(),
          title: formData.get("title") as string,
          description: formData.get("description") as string,
          category: formData.get("category") as string,
          target_date: (formData.get("targetDate") as string) || null,
          is_primary: formData.get("isPrimary") === "true",
          is_archived: false,
          progress: 0,
          created_at: new Date().toISOString(),
        };
        onSaved?.(newGoal, false);
      }
      setSuccess(true);
      setTimeout(() => onClose(), 500);
    } catch (err: any) {
      setError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-card border w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-bold">
            {isEdit ? "Edit Goal" : "New Goal"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-accent rounded-full transition-colors text-muted-foreground"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Title */}
          <div className="space-y-2">
            <label className="text-sm font-semibold" htmlFor="goal-title">
              Title <span className="text-destructive">*</span>
            </label>
            <input
              id="goal-title"
              name="title"
              defaultValue={goal?.title}
              required
              minLength={2}
              maxLength={100}
              placeholder="e.g. Master TypeScript in 3 months"
              className="w-full bg-accent/30 border border-transparent focus:border-primary px-4 py-3 rounded-2xl outline-none transition-all font-medium text-sm"
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label
              className="text-sm font-semibold"
              htmlFor="goal-description"
            >
              Description
            </label>
            <textarea
              id="goal-description"
              name="description"
              defaultValue={goal?.description}
              placeholder="What specifically do you want to achieve and why?"
              rows={3}
              maxLength={500}
              className="w-full bg-accent/30 border border-transparent focus:border-primary px-4 py-3 rounded-2xl outline-none transition-all resize-none font-medium text-sm"
            />
          </div>

          {/* Category + Target Date */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold" htmlFor="goal-category">
                Category
              </label>
              <select
                id="goal-category"
                name="category"
                defaultValue={goal?.category || "Personal"}
                className="w-full bg-accent/30 border border-transparent focus:border-primary px-4 py-3 rounded-2xl outline-none transition-all font-medium text-sm appearance-none cursor-pointer"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label
                className="text-sm font-semibold"
                htmlFor="goal-targetDate"
              >
                Target Date
              </label>
              <input
                id="goal-targetDate"
                name="targetDate"
                type="date"
                defaultValue={goal?.target_date?.split("T")[0] || ""}
                min={new Date().toISOString().split("T")[0]}
                className="w-full bg-accent/30 border border-transparent focus:border-primary px-4 py-3 rounded-2xl outline-none transition-all font-medium text-sm"
              />
            </div>
          </div>

          {/* Progress (edit only) */}
          {isEdit && (
            <div className="space-y-2">
              <label className="text-sm font-semibold" htmlFor="goal-progress">
                Progress: {goal?.progress ?? 0}%
              </label>
              <input
                id="goal-progress"
                name="progress"
                type="range"
                min={0}
                max={100}
                step={5}
                defaultValue={goal?.progress ?? 0}
                className="w-full cursor-pointer"
              />
            </div>
          )}

          {/* Set as Primary (new only) */}
          {!isEdit && (
            <div className="flex items-center gap-3 bg-primary/5 p-4 rounded-2xl border border-primary/10">
              <input
                type="checkbox"
                id="isPrimary"
                name="isPrimary"
                value="true"
                className="w-4 h-4 rounded accent-primary cursor-pointer"
              />
              <label htmlFor="isPrimary" className="text-sm font-medium cursor-pointer">
                Set as my primary goal
              </label>
            </div>
          )}

          {/* Error Banner */}
          {error && (
            <div className="flex items-center gap-2 bg-destructive/10 text-destructive border border-destructive/20 px-4 py-3 rounded-xl text-sm font-medium">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 py-3 px-4 rounded-2xl font-bold border hover:bg-accent transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || success}
              className={cn(
                "flex-1 py-3 px-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2",
                success
                  ? "bg-emerald-500 text-white"
                  : "bg-primary text-primary-foreground hover:opacity-90",
                (loading || success) && "opacity-80"
              )}
            >
              {success ? (
                <>
                  <CheckCircle2 size={18} />
                  Saved!
                </>
              ) : loading ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  Saving…
                </>
              ) : isEdit ? (
                "Save Changes"
              ) : (
                "Create Goal"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
