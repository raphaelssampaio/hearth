"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";
import type { BookRead } from "@/types";

export type BookFormState = { error: string | null; success: boolean };

export async function getBooks(childId: string): Promise<BookRead[]> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { data, error } = await supabase
    .from("books_read")
    .select("*")
    .eq("child_id", childId)
    .order("date_finished", { ascending: false });
  if (error) throw error;
  return (data ?? []) as BookRead[];
}

export async function createBook(
  _prevState: BookFormState,
  formData: FormData,
): Promise<BookFormState> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const child_id = formData.get("child_id") as string;
  const title = (formData.get("title") as string)?.trim();
  const author = (formData.get("author") as string)?.trim() || null;
  const date_finished = (formData.get("date_finished") as string) || null;
  const ratingRaw = formData.get("rating") as string;
  const rating = ratingRaw && ratingRaw !== "0" ? parseInt(ratingRaw) : null;
  const notes = (formData.get("notes") as string)?.trim() || null;

  if (!child_id || !title) {
    return { error: "Título é obrigatório", success: false };
  }

  const { error } = await supabase.from("books_read").insert({
    child_id,
    title,
    author,
    date_finished,
    rating,
    notes,
  });

  if (error) return { error: error.message, success: false };

  revalidatePath("/books");
  return { error: null, success: true };
}

export async function updateBook(
  id: string,
  _prevState: BookFormState,
  formData: FormData,
): Promise<BookFormState> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const title = (formData.get("title") as string)?.trim();
  const author = (formData.get("author") as string)?.trim() || null;
  const date_finished = (formData.get("date_finished") as string) || null;
  const ratingRaw = formData.get("rating") as string;
  const rating = ratingRaw && ratingRaw !== "0" ? parseInt(ratingRaw) : null;
  const notes = (formData.get("notes") as string)?.trim() || null;

  if (!title) return { error: "Título é obrigatório", success: false };

  const { error } = await supabase
    .from("books_read")
    .update({ title, author, date_finished, rating, notes })
    .eq("id", id);

  if (error) return { error: error.message, success: false };

  revalidatePath("/books");
  return { error: null, success: true };
}

export async function deleteBook(id: string): Promise<void> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { error } = await supabase.from("books_read").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/books");
}
