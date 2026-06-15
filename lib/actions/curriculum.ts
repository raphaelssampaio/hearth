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
