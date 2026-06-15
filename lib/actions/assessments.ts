"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";
import type { Assessment, Subject } from "@/types";

export type AssessmentFormState = { error: string | null; success: boolean };

export async function getAssessments(childId: string): Promise<Assessment[]> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { data, error } = await supabase
    .from("assessments")
    .select("*, subject:subjects(*)")
    .eq("child_id", childId)
    .order("date", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Assessment[];
}

export async function getAssessmentsBySubject(
  childId: string,
  subjectId: string,
): Promise<Assessment[]> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { data, error } = await supabase
    .from("assessments")
    .select("*, subject:subjects(*)")
    .eq("child_id", childId)
    .eq("subject_id", subjectId)
    .order("date", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Assessment[];
}

export async function createAssessment(
  _prevState: AssessmentFormState,
  formData: FormData,
): Promise<AssessmentFormState> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const child_id = formData.get("child_id") as string;
  const subject_id = formData.get("subject_id") as string;
  const type = formData.get("type") as string;
  const date = formData.get("date") as string;
  const gradeRaw = formData.get("grade") as string;
  const notes = (formData.get("notes") as string) || null;

  if (!child_id || !subject_id || !type || !date) {
    return { error: "Preencha todos os campos obrigatórios", success: false };
  }

  const grade = gradeRaw !== "" ? parseFloat(gradeRaw) : null;

  const { error } = await supabase.from("assessments").insert({
    child_id,
    subject_id,
    type,
    date,
    grade,
    notes,
  });

  if (error) return { error: error.message, success: false };

  revalidatePath("/grades");
  return { error: null, success: true };
}

export async function deleteAssessment(id: string): Promise<void> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { error } = await supabase.from("assessments").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/grades");
}

export async function getSubjectsForChild(childId: string): Promise<Subject[]> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data: plans } = await supabase
    .from("curriculum_plans")
    .select("id")
    .eq("child_id", childId);

  const planIds = (plans ?? []).map((p: { id: string }) => p.id);
  if (planIds.length === 0) return [];

  const { data, error } = await supabase
    .from("subjects")
    .select("*")
    .in("plan_id", planIds)
    .order("name", { ascending: true });

  if (error) throw error;
  return (data ?? []) as Subject[];
}
