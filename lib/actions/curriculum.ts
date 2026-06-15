"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";
import type { CurriculumPlanWithSubjects, ParsedPlan } from "@/types";

export type ImportFormState = { error: string | null; success: boolean };

export async function getCurriculumPlans(
  childId: string,
): Promise<CurriculumPlanWithSubjects[]> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { data, error } = await supabase
    .from("curriculum_plans")
    .select("*, subjects(*, weekly_sessions(*))")
    .eq("child_id", childId)
    .order("grade", { ascending: true });
  if (error) throw error;
  return (data ?? []) as CurriculumPlanWithSubjects[];
}

export async function getCurriculumPlan(planId: string) {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { data, error } = await supabase
    .from("curriculum_plans")
    .select("*, subjects(*, weekly_sessions(*))")
    .eq("id", planId)
    .single();
  if (error) throw error;
  return data;
}

export async function createCurriculumFromExcel(
  childId: string,
  prevState: ImportFormState,
  formData: FormData,
): Promise<ImportFormState> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const plansJson = formData.get("plans") as string;
  if (!plansJson) return { error: "Nenhum dado para importar", success: false };

  let plans: ParsedPlan[];
  try {
    plans = JSON.parse(plansJson);
  } catch {
    return { error: "Dados inválidos", success: false };
  }

  // Full replace: delete existing plans (subjects/sessions cascade)
  const { error: deleteError } = await supabase
    .from("curriculum_plans")
    .delete()
    .eq("child_id", childId);
  if (deleteError) return { error: deleteError.message, success: false };

  // Insert each plan sequentially (subjects depend on plan id)
  for (const plan of plans) {
    const { data: planData, error: planError } = await supabase
      .from("curriculum_plans")
      .insert({
        child_id: childId,
        grade: plan.grade,
        school_year: plan.school_year,
        phase: plan.phase,
      })
      .select()
      .single();
    if (planError) return { error: planError.message, success: false };

    // Insert all subjects for this plan in parallel
    const subjectResults = await Promise.all(
      plan.subjects.map((s) =>
        supabase
          .from("subjects")
          .insert({
            plan_id: planData.id,
            name: s.name,
            color: s.color,
            materials: s.materials,
          })
          .select()
          .single(),
      ),
    );

    for (const result of subjectResults) {
      if (result.error) return { error: result.error.message, success: false };
    }

    // Build all session rows and batch insert
    const sessionRows = subjectResults.flatMap((result, i) => {
      if (!result.data) return [];
      return plan.subjects[i].sessions.map((session) => ({
        plan_id: planData.id,
        subject_id: result.data!.id,
        day_of_week: session.day_of_week,
        time_slot: session.time_slot,
        duration_min: session.duration_min,
      }));
    });

    if (sessionRows.length > 0) {
      const { error: sessError } = await supabase
        .from("weekly_sessions")
        .insert(sessionRows);
      if (sessError) return { error: sessError.message, success: false };
    }
  }

  revalidatePath("/curriculum");
  revalidatePath("/import");
  return { error: null, success: true };
}

// ─── Subject mutations ────────────────────────────────────────────────────────

export type SubjectFormState = { error: string | null; success: boolean };

export async function createSubject(
  prevState: SubjectFormState,
  formData: FormData,
): Promise<SubjectFormState> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const plan_id = formData.get("plan_id") as string;
  const name = (formData.get("name") as string)?.trim();
  const color = (formData.get("color") as string) || "#7EC87E";
  const materials = (formData.get("materials") as string) || null;
  const notes = (formData.get("notes") as string) || null;

  if (!plan_id || !name) {
    return { error: "Nome é obrigatório", success: false };
  }

  const { error } = await supabase
    .from("subjects")
    .insert({ plan_id, name, color, materials, notes });

  if (error) return { error: error.message, success: false };
  revalidatePath("/curriculum");
  return { error: null, success: true };
}

export async function updateSubject(
  id: string,
  prevState: SubjectFormState,
  formData: FormData,
): Promise<SubjectFormState> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const name = (formData.get("name") as string)?.trim();
  const color = (formData.get("color") as string) || "#7EC87E";
  const materials = (formData.get("materials") as string) || null;
  const notes = (formData.get("notes") as string) || null;

  if (!name) return { error: "Nome é obrigatório", success: false };

  const { error } = await supabase
    .from("subjects")
    .update({ name, color, materials, notes })
    .eq("id", id);

  if (error) return { error: error.message, success: false };
  revalidatePath("/curriculum");
  return { error: null, success: true };
}

export async function deleteSubject(id: string): Promise<void> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { error } = await supabase.from("subjects").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/curriculum");
}

// ─── Plan mutations ───────────────────────────────────────────────────────────

export async function updateCurriculumPlan(
  id: string,
  formData: FormData,
): Promise<void> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const school_year = parseInt(formData.get("school_year") as string, 10);
  const phase = formData.get("phase") as string;

  if (!school_year || !phase) return;

  const { error } = await supabase
    .from("curriculum_plans")
    .update({ school_year, phase })
    .eq("id", id);

  if (error) throw error;
  revalidatePath("/curriculum");
}

export async function deleteCurriculumPlan(id: string): Promise<void> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { error } = await supabase
    .from("curriculum_plans")
    .delete()
    .eq("id", id);
  if (error) throw error;
  revalidatePath("/curriculum");
}
