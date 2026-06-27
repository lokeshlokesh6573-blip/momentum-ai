"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

async function getUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return { supabase, user };
}

export async function updateProfile(formData: FormData) {
  const { supabase, user } = await getUser();
  if (!user) throw new Error("Not authenticated");

  const displayName = formData.get("displayName") as string;
  const bio = formData.get("bio") as string;
  
  const { error } = await supabase
    .from("profiles")
    .update({ 
      display_name: displayName, 
      bio: bio,
      updated_at: new Date().toISOString()
    })
    .eq("id", user.id);

  if (error) throw error;
  revalidatePath("/settings");
}

export async function updateSettings(settings: any) {
  const { supabase, user } = await getUser();
  if (!user) throw new Error("Not authenticated");

  // Fetch current profile to get current settings
  const { data: profile } = await supabase.from("profiles").select("settings").eq("id", user.id).single();
  
  const newSettings = { ...profile?.settings, ...settings };

  const { error } = await supabase
    .from("profiles")
    .update({ settings: newSettings })
    .eq("id", user.id);

  if (error) throw error;
  revalidatePath("/settings");
}

export async function exportData() {
  const { supabase, user } = await getUser();
  if (!user) throw new Error("Not authenticated");

  const { data: goals } = await supabase.from("goals").select("*").eq("user_id", user.id);
  const { data: tasks } = await supabase.from("tasks").select("*").eq("user_id", user.id);
  const { data: chat } = await supabase.from("chat_messages").select("*").eq("user_id", user.id);
  
  return { goals, tasks, chat };
}

export async function deleteAccount() {
  const { supabase, user } = await getUser();
  if (!user) throw new Error("Not authenticated");

  // Supabase RLS and cascade should handle data, but we can be explicit
  const { error } = await supabase.auth.admin.deleteUser(user.id);
  if (error) throw error;
}
