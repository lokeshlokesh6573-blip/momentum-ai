"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { createNotification } from "../notifications/actions";

async function getUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return { supabase, user };
}

export async function createGoal(formData: FormData) {
  const { supabase, user } = await getUser();
  if (!user) throw new Error("Not authenticated");

  const title = formData.get("title") as string;
  const description = (formData.get("description") as string) || "";
  const category = (formData.get("category") as string) || "Personal";
  const targetDate = formData.get("targetDate") as string | null;
  const isPrimary = formData.get("isPrimary") === "true";

  // If setting as primary, unset all other primary goals first
  if (isPrimary) {
    await supabase
      .from("goals")
      .update({ is_primary: false })
      .eq("user_id", user.id);
  }

  const { error } = await supabase.from("goals").insert({
    user_id: user.id,
    title,
    description,
    category,
    target_date: targetDate || null,
    is_primary: isPrimary,
    is_archived: false,
    progress: 0,
  });

  if (error) throw new Error(error.message);

  await createNotification({
    title: "Strategic Objective Ingested",
    message: `Mission directive: ${title}`,
    type: "success",
    link: "/goals"
  });

  revalidatePath("/goals");
}

export async function updateGoal(id: string, formData: FormData) {
  const { supabase, user } = await getUser();
  if (!user) throw new Error("Not authenticated");

  const title = formData.get("title") as string;
  const description = (formData.get("description") as string) || "";
  const category = (formData.get("category") as string) || "Personal";
  const targetDate = formData.get("targetDate") as string | null;
  const progress = parseInt((formData.get("progress") as string) || "0", 10);

  const { error } = await supabase
    .from("goals")
    .update({
      title,
      description,
      category,
      target_date: targetDate || null,
      progress: Math.min(100, Math.max(0, progress)),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/goals");
}

export async function setPrimaryGoal(id: string) {
  const { supabase, user } = await getUser();
  if (!user) throw new Error("Not authenticated");

  // Unset all primary goals for this user
  await supabase
    .from("goals")
    .update({ is_primary: false })
    .eq("user_id", user.id);

  // Set this goal as primary
  const { error } = await supabase
    .from("goals")
    .update({ is_primary: true })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/goals");
}

export async function updateGoalProgress(id: string, progress: number) {
  const { supabase, user } = await getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("goals")
    .update({ progress: Math.min(100, Math.max(0, progress)) })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/goals");
}

export async function toggleArchiveGoal(id: string, isArchived: boolean) {
  const { supabase, user } = await getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("goals")
    .update({ is_archived: !isArchived })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/goals");
}

export async function deleteGoal(id: string) {
  const { supabase, user } = await getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("goals")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/goals");
}
