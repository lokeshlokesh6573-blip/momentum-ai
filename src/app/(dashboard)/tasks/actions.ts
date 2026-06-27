"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { createNotification } from "../notifications/actions";

async function getUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return { supabase, user };
}

async function updateGoalProgress(supabase: any, goalId: string) {
  if (!goalId) return;

  // Fetch all tasks for this goal
  const { data: tasks } = await supabase
    .from("tasks")
    .select("status")
    .eq("goal_id", goalId);

  if (!tasks || tasks.length === 0) {
    await supabase.from("goals").update({ progress: 0 }).eq("id", goalId);
    return;
  }

  const completed = tasks.filter((t: any) => t.status === "Completed").length;
  const progress = Math.round((completed / tasks.length) * 100);

  await supabase.from("goals").update({ progress }).eq("id", goalId);
}

export async function createTask(formData: FormData) {
  const { supabase, user } = await getUser();
  if (!user) throw new Error("Not authenticated");

  const title = formData.get("title") as string;
  const description = (formData.get("description") as string) || "";
  const goalId = formData.get("goalId") as string | null;
  const priority = formData.get("priority") as string || "Medium";
  const dueDate = formData.get("dueDate") as string | null;
  const status = formData.get("status") as string || "To Do";

  const { data: newTask, error } = await supabase.from("tasks").insert({
    user_id: user.id,
    goal_id: goalId || null,
    title,
    description,
    priority,
    due_date: dueDate || null,
    status,
  }).select().single();

  if (error) throw new Error(error.message);

  await createNotification({
    title: "New Tactical Directive",
    message: `A new task "${title}" has been assigned.`,
    type: "info",
    link: "/tasks"
  });

  if (goalId) {
    await updateGoalProgress(supabase, goalId);
  }

  revalidatePath("/tasks");
  revalidatePath("/goals");
  revalidatePath("/dashboard");
}

export async function updateTask(id: string, formData: FormData) {
  const { supabase, user } = await getUser();
  if (!user) throw new Error("Not authenticated");

  const title = formData.get("title") as string;
  const description = (formData.get("description") as string) || "";
  const goalId = formData.get("goalId") as string | null;
  const priority = formData.get("priority") as string;
  const dueDate = formData.get("dueDate") as string | null;
  const status = formData.get("status") as string;

  // Get current task to check for goal change
  const { data: currentTask } = await supabase.from("tasks").select("goal_id").eq("id", id).single();

  const { error } = await supabase
    .from("tasks")
    .update({
      title,
      description,
      goal_id: goalId || null,
      priority,
      due_date: dueDate || null,
      status,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);

  // Update progress for old goal if it changed
  if (currentTask?.goal_id && currentTask.goal_id !== goalId) {
    await updateGoalProgress(supabase, currentTask.goal_id);
  }
  
  // Update progress for new goal
  if (goalId) {
    await updateGoalProgress(supabase, goalId);
  }

  revalidatePath("/tasks");
  revalidatePath("/goals");
  revalidatePath("/dashboard");
}

export async function updateTaskStatus(id: string, status: string) {
  const { supabase, user } = await getUser();
  if (!user) throw new Error("Not authenticated");

  const { data: task, error: fetchError } = await supabase
    .from("tasks")
    .select("goal_id")
    .eq("id", id)
    .single();

  if (fetchError) throw fetchError;

  const { error } = await supabase
    .from("tasks")
    .update({ status })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);

  if (status === "Completed") {
    await createNotification({
      title: "Objective Secured",
      message: "A tactical directive has been successfully executed.",
      type: "success",
      link: "/tasks"
    });
  }

  if (task?.goal_id) {
    await updateGoalProgress(supabase, task.goal_id);
  }

  revalidatePath("/tasks");
  revalidatePath("/goals");
  revalidatePath("/dashboard");
}

export async function deleteTask(id: string) {
  const { supabase, user } = await getUser();
  if (!user) throw new Error("Not authenticated");

  const { data: task } = await supabase.from("tasks").select("goal_id").eq("id", id).single();

  const { error } = await supabase
    .from("tasks")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);

  if (task?.goal_id) {
    await updateGoalProgress(supabase, task.goal_id);
  }

  revalidatePath("/tasks");
  revalidatePath("/goals");
  revalidatePath("/dashboard");
}
