"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";
import type { Material } from "@/types";

export type MaterialFormState = { error: string | null; success: boolean };

const STATUS_ORDER: Record<string, number> = { active: 0, planned: 1, completed: 2 };

export async function getMaterials(childId: string): Promise<Material[]> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { data, error } = await supabase
    .from("materials")
    .select("*")
    .eq("child_id", childId);
  if (error) throw error;
  return (data ?? []).sort((a, b) => {
    const sa = STATUS_ORDER[a.status] ?? 3;
    const sb = STATUS_ORDER[b.status] ?? 3;
    if (sa !== sb) return sa - sb;
    return a.name.localeCompare(b.name);
  }) as Material[];
}

export async function createMaterial(
  _prevState: MaterialFormState,
  formData: FormData,
): Promise<MaterialFormState> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const child_id = formData.get("child_id") as string;
  const name = (formData.get("name") as string)?.trim();
  const provider = (formData.get("provider") as string)?.trim() || null;
  const type = (formData.get("type") as string) || null;
  const cost_raw = formData.get("cost_usd") as string;
  const cost_usd = cost_raw !== "" ? parseFloat(cost_raw) : null;
  const renewal_date = (formData.get("renewal_date") as string) || null;
  const status = (formData.get("status") as string) || "planned";
  const url = (formData.get("url") as string)?.trim() || null;
  const notes = (formData.get("notes") as string)?.trim() || null;

  if (!child_id || !name) {
    return { error: "O nome do material é obrigatório", success: false };
  }

  const { error } = await supabase.from("materials").insert({
    child_id,
    name,
    provider,
    type,
    cost_usd,
    renewal_date,
    status,
    url,
    notes,
  });

  if (error) return { error: error.message, success: false };

  revalidatePath("/materials");
  return { error: null, success: true };
}

export async function updateMaterialStatus(id: string, status: string): Promise<void> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { error } = await supabase
    .from("materials")
    .update({ status })
    .eq("id", id);
  if (error) throw error;
  revalidatePath("/materials");
}

export async function deleteMaterial(id: string): Promise<void> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { error } = await supabase.from("materials").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/materials");
}
