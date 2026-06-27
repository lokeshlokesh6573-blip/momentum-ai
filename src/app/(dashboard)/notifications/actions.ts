"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

async function getUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return { supabase, user };
}

export async function createNotification(data: {
  title: string;
  message: string;
  type?: "info" | "success" | "warning" | "system";
  link?: string;
  userId?: string;
}) {
  const { supabase, user } = await getUser();
  const targetUserId = data.userId || user?.id;
  
  if (!targetUserId) return;

  const { error } = await supabase.from("notifications").insert({
    user_id: targetUserId,
    title: data.title,
    message: data.message,
    type: data.type || "info",
    link: data.link,
    is_read: false,
  });

  if (error) console.error("NOTIFICATION_CREATE_ERROR", error);
  revalidatePath("/notifications");
}

export async function markAsRead(id: string) {
  const { supabase, user } = await getUser();
  if (!user) return;

  await supabase.from("notifications").update({ is_read: true }).eq("id", id).eq("user_id", user.id);
  revalidatePath("/notifications");
}

export async function markAllAsRead() {
  const { supabase, user } = await getUser();
  if (!user) return;

  await supabase.from("notifications").update({ is_read: true }).eq("user_id", user.id).eq("is_read", false);
  revalidatePath("/notifications");
}

export async function deleteNotification(id: string) {
  const { supabase, user } = await getUser();
  if (!user) return;

  await supabase.from("notifications").delete().eq("id", id).eq("user_id", user.id);
  revalidatePath("/notifications");
}

export async function clearAllNotifications() {
  const { supabase, user } = await getUser();
  if (!user) return;

  await supabase.from("notifications").delete().eq("user_id", user.id);
  revalidatePath("/notifications");
}
