"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";
import type { Competition } from "@/types";

export type CompetitionFormState = { error: string | null; success: boolean };

export async function getCompetitions(childId: string): Promise<Competition[]> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { data, error } = await supabase
    .from("competitions")
    .select("*")
    .eq("child_id", childId)
    .order("date", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Competition[];
}

export async function createCompetition(
  _prevState: CompetitionFormState,
  formData: FormData,
): Promise<CompetitionFormState> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const child_id = formData.get("child_id") as string;
  const name = (formData.get("name") as string)?.trim();
  const date = (formData.get("date") as string) || null;
  const result = (formData.get("result") as string)?.trim() || null;
  const notes = (formData.get("notes") as string)?.trim() || null;

  if (!child_id || !name) {
    return { error: "Nome da competição é obrigatório", success: false };
  }
  if (!date) {
    return { error: "Data é obrigatória", success: false };
  }

  const { error } = await supabase
    .from("competitions")
    .insert({ child_id, name, date, result, notes });

  if (error) return { error: error.message, success: false };

  revalidatePath("/competitions");
  return { error: null, success: true };
}

export async function updateCompetition(
  id: string,
  _prevState: CompetitionFormState,
  formData: FormData,
): Promise<CompetitionFormState> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const name = (formData.get("name") as string)?.trim();
  const date = (formData.get("date") as string) || null;
  const result = (formData.get("result") as string)?.trim() || null;
  const notes = (formData.get("notes") as string)?.trim() || null;

  if (!name) return { error: "Nome da competição é obrigatório", success: false };
  if (!date) return { error: "Data é obrigatória", success: false };

  const { error } = await supabase
    .from("competitions")
    .update({ name, date, result, notes })
    .eq("id", id);

  if (error) return { error: error.message, success: false };

  revalidatePath("/competitions");
  return { error: null, success: true };
}

export async function deleteCompetition(id: string): Promise<void> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { error } = await supabase
    .from("competitions")
    .delete()
    .eq("id", id);
  if (error) throw error;
  revalidatePath("/competitions");
}
