import { createClient } from "@/utils/supabase/client";
import type { Child } from "@/types";

export async function getChildren(): Promise<Child[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("children")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function createChild(
  child: Omit<Child, "id" | "created_at">,
): Promise<Child> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("children")
    .insert(child)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteChild(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("children").delete().eq("id", id);

  if (error) throw error;
}
