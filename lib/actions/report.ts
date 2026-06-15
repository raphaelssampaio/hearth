"use server";

import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import type {
  Child,
  CurriculumPlanWithSubjects,
  Assessment,
  BookRead,
  Competition,
  JournalEntry,
} from "@/types";

export type SubjectStat = {
  subjectId: string;
  subjectName: string;
  color: string;
  planned: number;
  completed: number;
};

export type ReportData = {
  child: Child;
  plan: CurriculumPlanWithSubjects | null;
  quarter: 1 | 2 | 3 | 4;
  year: number;
  dateRange: { start: string; end: string };
  assessments: Assessment[];
  books: BookRead[];
  competitions: Competition[];
  journalHighlights: JournalEntry[];
  sessionStats: {
    total: number;
    completed: number;
    skipped: number;
    completionRate: number;
  };
  subjectStats: SubjectStat[];
};

function getQuarterDateRange(
  year: number,
  quarter: number,
): { start: string; end: string } {
  const ranges: Record<number, { start: string; end: string }> = {
    1: { start: `${year}-01-01`, end: `${year}-03-31` },
    2: { start: `${year}-04-01`, end: `${year}-06-30` },
    3: { start: `${year}-07-01`, end: `${year}-09-30` },
    4: { start: `${year}-10-01`, end: `${year}-12-31` },
  };
  return ranges[quarter];
}

const WEEKS_PER_QUARTER = 13;

export async function getReportData(
  childId: string,
  year: number,
  quarter: 1 | 2 | 3 | 4,
): Promise<ReportData> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const dateRange = getQuarterDateRange(year, quarter);

  const [
    childRes,
    planRes,
    assessmentsRes,
    booksRes,
    competitionsRes,
    journalRes,
    logsRes,
  ] = await Promise.all([
    supabase.from("children").select("*").eq("id", childId).single(),
    supabase
      .from("curriculum_plans")
      .select("*, subjects(*, weekly_sessions(*))")
      .eq("child_id", childId)
      .order("grade", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("assessments")
      .select("*, subject:subjects(*)")
      .eq("child_id", childId)
      .gte("date", dateRange.start)
      .lte("date", dateRange.end)
      .order("date", { ascending: true }),
    supabase
      .from("books_read")
      .select("*")
      .eq("child_id", childId)
      .gte("date_finished", dateRange.start)
      .lte("date_finished", dateRange.end)
      .order("date_finished", { ascending: true }),
    supabase
      .from("competitions")
      .select("*")
      .eq("child_id", childId)
      .gte("date", dateRange.start)
      .lte("date", dateRange.end)
      .order("date", { ascending: true }),
    supabase
      .from("journal_entries")
      .select("*")
      .eq("child_id", childId)
      .gte("date", dateRange.start)
      .lte("date", dateRange.end)
      .order("date", { ascending: true })
      .limit(3),
    supabase
      .from("daily_logs")
      .select("*, session:weekly_sessions(subject_id)")
      .eq("child_id", childId)
      .gte("date", dateRange.start)
      .lte("date", dateRange.end),
  ]);

  const child = childRes.data as Child;
  const plan = (planRes.data ?? null) as CurriculumPlanWithSubjects | null;
  const assessments = (assessmentsRes.data ?? []) as Assessment[];
  const books = (booksRes.data ?? []) as BookRead[];
  const competitions = (competitionsRes.data ?? []) as Competition[];
  const journalHighlights = (journalRes.data ?? []) as JournalEntry[];
  const logs = logsRes.data ?? [];

  // Session stats
  const completed = logs.filter((l) => l.status === "done").length;
  const skipped = logs.filter((l) => l.status === "skipped").length;
  const totalWeeklySessions = (plan?.subjects ?? []).reduce(
    (sum, s) => sum + (s.weekly_sessions?.length ?? 0),
    0,
  );
  const total = totalWeeklySessions * WEEKS_PER_QUARTER;
  const completionRate =
    total > 0 ? Math.round((completed / total) * 100) : 0;

  // Per-subject stats
  const subjectStats: SubjectStat[] = (plan?.subjects ?? []).map((subject) => {
    const weeklyCount = subject.weekly_sessions?.length ?? 0;
    const planned = weeklyCount * WEEKS_PER_QUARTER;
    const subjectCompleted = logs.filter(
      (l) =>
        (l.session as { subject_id?: string } | null)?.subject_id ===
          subject.id && l.status === "done",
    ).length;
    return {
      subjectId: subject.id,
      subjectName: subject.name,
      color: subject.color,
      planned,
      completed: subjectCompleted,
    };
  });

  return {
    child,
    plan,
    quarter,
    year,
    dateRange,
    assessments,
    books,
    competitions,
    journalHighlights,
    sessionStats: { total, completed, skipped, completionRate },
    subjectStats,
  };
}
