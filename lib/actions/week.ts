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
