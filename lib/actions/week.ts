"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";
import type { CurriculumPlanWithSubjects, DailyLog } from "@/types";

export async function getCurrentPlan(
  childId: string,
): Promise<CurriculumPlanWithSubjects | null> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const currentYear = new Date().getFullYear();

  // Try exact year match
  const { data: exact } = await supabase
    .from("curriculum_plans")
    .select("*, subjects(*, weekly_sessions(*))")
    .eq("child_id", childId)
    .eq("school_year", currentYear)
    .maybeSingle();

  if (exact) return exact as CurriculumPlanWithSubjects;

  // Nearest upcoming year
  const { data: future } = await supabase
    .from("curriculum_plans")
    .select("*, subjects(*, weekly_sessions(*))")
    .eq("child_id", childId)
    .gte("school_year", currentYear)
    .order("school_year", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (future) return future as CurriculumPlanWithSubjects;

  // Most recent past year as fallback
  const { data: past } = await supabase
    .from("curriculum_plans")
    .select("*, subjects(*, weekly_sessions(*))")
    .eq("child_id", childId)
    .order("school_year", { ascending: false })
    .limit(1)
    .maybeSingle();

  return (past as CurriculumPlanWithSubjects) ?? null;
}

export async function getWeekLogs(
  childId: string,
  weekStart: string,
): Promise<DailyLog[]> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const start = new Date(weekStart + "T00:00:00");
  const end = new Date(start);
  end.setDate(end.getDate() + 4);
  const weekEnd = end.toISOString().split("T")[0];

  const { data, error } = await supabase
    .from("daily_logs")
    .select("*")
    .eq("child_id", childId)
    .gte("date", weekStart)
    .lte("date", weekEnd);

  if (error) throw error;
  return data ?? [];
}

export async function toggleSessionLog(
  childId: string,
  sessionId: string,
  date: string,
  currentStatus: string | null,
): Promise<string | null> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  if (currentStatus === null) {
    await supabase.from("daily_logs").insert({
      child_id: childId,
      session_id: sessionId,
      date,
      status: "done",
    });
    revalidatePath("/week");
    return "done";
  }

  if (currentStatus === "done") {
    await supabase
      .from("daily_logs")
      .update({ status: "skipped" })
      .eq("child_id", childId)
      .eq("session_id", sessionId)
      .eq("date", date);
    revalidatePath("/week");
    return "skipped";
  }

  // skipped → delete (back to unlogged)
  await supabase
    .from("daily_logs")
    .delete()
    .eq("child_id", childId)
    .eq("session_id", sessionId)
    .eq("date", date);
  revalidatePath("/week");
  return null;
}

// ─── Session mutations ────────────────────────────────────────────────────────

export type SessionFormState = { error: string | null; success: boolean };

export async function createWeeklySession(
  prevState: SessionFormState,
  formData: FormData,
): Promise<SessionFormState> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const plan_id = formData.get("plan_id") as string;
  const subject_id = formData.get("subject_id") as string;
  const day_of_week = parseInt(formData.get("day_of_week") as string, 10);
  const time_slot = (formData.get("time_slot") as string)?.trim();
  const duration_min = parseInt(formData.get("duration_min") as string, 10);

  if (!plan_id || !subject_id || isNaN(day_of_week) || !time_slot || isNaN(duration_min)) {
    return { error: "Preencha todos os campos obrigatórios", success: false };
  }

  const { error } = await supabase.from("weekly_sessions").insert({
    plan_id,
    subject_id,
    day_of_week,
    time_slot,
    duration_min,
  });

  if (error) return { error: error.message, success: false };
  revalidatePath("/week");
  return { error: null, success: true };
}

export async function updateWeeklySession(
  id: string,
  prevState: SessionFormState,
  formData: FormData,
): Promise<SessionFormState> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const day_of_week = parseInt(formData.get("day_of_week") as string, 10);
  const time_slot = (formData.get("time_slot") as string)?.trim();
  const duration_min = parseInt(formData.get("duration_min") as string, 10);

  if (isNaN(day_of_week) || !time_slot || isNaN(duration_min)) {
    return { error: "Preencha todos os campos obrigatórios", success: false };
  }

  const { error } = await supabase
    .from("weekly_sessions")
    .update({ day_of_week, time_slot, duration_min })
    .eq("id", id);

  if (error) return { error: error.message, success: false };
  revalidatePath("/week");
  return { error: null, success: true };
}

export async function deleteWeeklySession(id: string): Promise<void> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { error } = await supabase.from("weekly_sessions").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/week");
}
