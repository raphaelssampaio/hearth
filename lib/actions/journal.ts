"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";
import type { JournalEntry } from "@/types";

export type JournalFormState = { error: string | null; success: boolean };

export async function getJournalEntries(childId: string): Promise<JournalEntry[]> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { data, error } = await supabase
    .from("journal_entries")
    .select("*")
    .eq("child_id", childId)
    .order("date", { ascending: false });
  if (error) throw error;
  return (data ?? []) as JournalEntry[];
}

export async function getJournalEntry(id: string): Promise<JournalEntry | null> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { data, error } = await supabase
    .from("journal_entries")
    .select("*")
    .eq("id", id)
    .single();
  if (error) return null;
  return data as JournalEntry;
}

export async function createJournalEntry(
  _prevState: JournalFormState,
  formData: FormData,
): Promise<JournalFormState> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const child_id = formData.get("child_id") as string;
  const date = formData.get("date") as string;
  const content = (formData.get("content") as string)?.trim();

  if (!child_id || !date || !content) {
    return { error: "Data e conteúdo são obrigatórios", success: false };
  }

  const { error } = await supabase
    .from("journal_entries")
    .insert({ child_id, date, content });

  if (error) return { error: error.message, success: false };

  revalidatePath("/journal");
  return { error: null, success: true };
}

export async function updateJournalEntry(
  id: string,
  _prevState: JournalFormState,
  formData: FormData,
): Promise<JournalFormState> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const date = formData.get("date") as string;
  const content = (formData.get("content") as string)?.trim();

  if (!date || !content) {
    return { error: "Data e conteúdo são obrigatórios", success: false };
  }

  const { error } = await supabase
    .from("journal_entries")
    .update({ date, content })
    .eq("id", id);

  if (error) return { error: error.message, success: false };

  revalidatePath("/journal");
  return { error: null, success: true };
}

export async function deleteJournalEntry(id: string): Promise<void> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { error } = await supabase
    .from("journal_entries")
    .delete()
    .eq("id", id);
  if (error) throw error;
  revalidatePath("/journal");
}
