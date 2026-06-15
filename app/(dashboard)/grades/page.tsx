import { Suspense } from "react";
import { IconChartBar } from "@tabler/icons-react";
import { requireActiveChild } from "@/lib/get-active-child";
import {
  getAssessments,
  getSubjectsForChild,
  createAssessment,
  deleteAssessment,
} from "@/lib/actions/assessments";
import { AddAssessmentDialog } from "@/components/add-assessment-dialog";
import { AssessmentList } from "@/components/assessment-list";
import { GradeEvolutionChart } from "@/components/grade-evolution-chart";
import { SubjectGradeCard } from "@/components/subject-grade-card";
import type { Assessment } from "@/types";

function calcAverage(assessments: Assessment[]): number | null {
  const graded = assessments.filter((a) => a.grade != null);
  if (!graded.length) return null;
  return graded.reduce((sum, a) => sum + (a.grade ?? 0), 0) / graded.length;
}

function calcBestSubject(assessments: Assessment[]): string | null {
  const map: Record<string, { sum: number; count: number; name: string }> = {};
  for (const a of assessments) {
    if (a.grade == null || !a.subject) continue;
    if (!map[a.subject_id])
      map[a.subject_id] = { sum: 0, count: 0, name: a.subject.name };
    map[a.subject_id].sum += a.grade;
    map[a.subject_id].count++;
  }
  const entries = Object.values(map);
  if (!entries.length) return null;
  return entries.sort((a, b) => b.sum / b.count - a.sum / a.count)[0].name;
}

function groupByYear(assessments: Assessment[]): Record<string, Assessment[]> {
  return assessments.reduce(
    (acc, a) => {
      const year = a.date.slice(0, 4);
      (acc[year] ??= []).push(a);
      return acc;
    },
    {} as Record<string, Assessment[]>,
  );
}

async function GradesContent({ childId }: { childId: string }) {
  const [assessments, subjects] = await Promise.all([
    getAssessments(childId),
    getSubjectsForChild(childId),
  ]);

  const avg = calcAverage(assessments);
  const best = calcBestSubject(assessments);
  const lastDate = assessments[0]?.date ?? null;
  const grouped = groupByYear(assessments);

  const summaryCards = [
    { label: "Total de avaliações", value: String(assessments.length) },
    { label: "Nota média", value: avg != null ? avg.toFixed(1) : "—" },
    { label: "Melhor matéria", value: best ?? "—" },
    {
      label: "Última avaliação",
      value: lastDate
        ? new Date(lastDate + "T12:00:00").toLocaleDateString("pt-BR")
        : "—",
    },
  ];

  const subjectsWithAssessments = subjects.filter((s) =>
    assessments.some((a) => a.subject_id === s.id),
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-stone-800 dark:text-stone-100">
            Boletim
          </h1>
          <p className="text-sm text-stone-400 mt-0.5">
            Acompanhe o desempenho acadêmico
          </p>
        </div>
        <AddAssessmentDialog
          childId={childId}
          subjects={subjects}
          createAssessment={createAssessment}
        />
      </div>

      {assessments.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950 flex items-center justify-center mb-4">
            <IconChartBar size={24} className="text-purple-600 dark:text-purple-400" />
          </div>
          <h2 className="text-sm font-medium text-stone-600 dark:text-stone-300 mb-1">
            Nenhuma avaliação registrada
          </h2>
          <p className="text-xs text-stone-400 mb-6">
            Registre a primeira avaliação para começar a acompanhar o desempenho
          </p>
          <AddAssessmentDialog
            childId={childId}
            subjects={subjects}
            createAssessment={createAssessment}
          />
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {summaryCards.map((card) => (
              <div
                key={card.label}
                className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-4 shadow-sm"
              >
                <p className="text-xs text-stone-400 mb-1">{card.label}</p>
                <p className="text-xl font-semibold text-stone-800 dark:text-stone-100 truncate">
                  {card.value}
                </p>
              </div>
            ))}
          </div>

          {subjectsWithAssessments.length > 0 && (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {subjectsWithAssessments.map((subject) => (
                <SubjectGradeCard
                  key={subject.id}
                  subject={subject}
                  assessments={assessments.filter(
                    (a) => a.subject_id === subject.id,
                  )}
                />
              ))}
            </div>
          )}

          <GradeEvolutionChart assessments={assessments} />

          <AssessmentList grouped={grouped} deleteAssessment={deleteAssessment} />
        </div>
      )}
    </div>
  );
}

function GradesSkeleton() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex flex-col gap-1.5">
          <div className="h-7 w-24 rounded-lg bg-stone-200 dark:bg-stone-800 animate-pulse" />
          <div className="h-4 w-48 rounded bg-stone-100 dark:bg-stone-800 animate-pulse" />
        </div>
        <div className="h-9 w-36 rounded-lg bg-stone-100 dark:bg-stone-800 animate-pulse" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-4 h-20 animate-pulse"
          />
        ))}
      </div>
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl h-72 animate-pulse" />
    </div>
  );
}

export default async function GradesPage() {
  const child = await requireActiveChild();

  return (
    <Suspense fallback={<GradesSkeleton />}>
      <GradesContent childId={child.id} />
    </Suspense>
  );
}
