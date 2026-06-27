import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div className={cn("animate-pulse rounded-md bg-zinc-200 dark:bg-zinc-800", className)} />
  );
}

export function GoalSkeleton() {
  return (
    <div className="bg-card border rounded-[40px] p-10 space-y-6">
      <Skeleton className="h-6 w-1/4" />
      <div className="space-y-4">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </div>
      <div className="pt-6 border-t border-dashed">
        <Skeleton className="h-4 w-1/3" />
      </div>
    </div>
  );
}

export function TaskSkeleton() {
  return (
    <div className="bg-card border rounded-[28px] p-6 space-y-4">
      <div className="flex justify-between">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-4 w-4" />
      </div>
      <Skeleton className="h-6 w-full" />
      <div className="pt-4 border-t border-dashed flex justify-between">
        <Skeleton className="h-4 w-1/4" />
        <Skeleton className="h-6 w-6 rounded-full" />
      </div>
    </div>
  );
}
