"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";
import type { Child } from "@/types";

export type ChildFormState = { error: string | null; success: boolean };

export async function getChildren(): Promise<Child[]> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { data, error } = await supabase
    .from("children")
    .select("*")
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function createChild(
  _prevState: ChildFormState,
  formData: FormData,
): Promise<ChildFormState> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const name = (formData.get("name") as string)?.trim();
  const birth_date = formData.get("birth_date") as string;

  if (!name || !birth_date) {
    return { error: "Nome e data de nascimento são obrigatórios", success: false };
  }

  const { error } = await supabase.from("children").insert({ name, birth_date });
  if (error) return { error: error.message, success: false };

  revalidatePath("/");
  return { error: null, success: true };
}

export async function deleteChild(id: string): Promise<void> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { error } = await supabase.from("children").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/");
}
